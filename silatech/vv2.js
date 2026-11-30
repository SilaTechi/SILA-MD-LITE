// commands/vv2.js — VIEW-ONCE SAVER v2 (Android identity + own message store)
const settings = require('../settings');
const {
    downloadMediaMessage,
    downloadContentFromMessage,
    proto
} = require('@whiskeysockets/baileys');
const pino = require('pino').default || require('pino');
const silentLogger = pino({ level: 'silent' });

const MESSAGE_STORE_LIMIT = 1500;
// per-chat Map: msgId -> { message, jids }
if (!global.VV2_STORE) global.VV2_STORE = new Map();

function messageJidAliases(jids) {
    const set = new Set();
    for (const jid of jids || []) {
        if (!jid) continue;
        set.add(jid);
        const bare = String(jid).split('@')[0].split(':')[0];
        set.add(bare + '@s.whatsapp.net');
        set.add(bare + '@lid');
    }
    return set;
}

function rememberWAMessage(message) {
    const id = message?.key?.id;
    if (!id || !message.message) return;
    const chat = message.key.remoteJid || 'unknown';
    const store = global.VV2_STORE;
    if (!store.has(chat)) store.set(chat, new Map());
    const cs = store.get(chat);
    cs.delete(id);
    cs.set(id, {
        message: message.message,
        jids: messageJidAliases([message.key.remoteJid, message.key.remoteJidAlt])
    });
    while (cs.size > MESSAGE_STORE_LIMIT) cs.delete(cs.keys().next().value);
}

function getStoredWAMessage(key) {
    const id = key?.id;
    if (!id) return undefined;
    const candidates = [key.remoteJid, key.remoteJidAlt].filter(Boolean);
    const requestedJids = messageJidAliases(candidates);
    let entry = null;
    for (const chat of candidates) {
        const cs = global.VV2_STORE.get(chat);
        if (cs && cs.has(id)) { entry = cs.get(id); break; }
    }
    if (!entry) {
        // scan all chats as fallback
        for (const cs of global.VV2_STORE.values()) {
            if (cs.has(id)) { entry = cs.get(id); break; }
        }
    }
    if (!entry) return undefined;
    if (requestedJids.size && entry.jids.size &&
        ![...requestedJids].some(jid => entry.jids.has(jid))) return undefined;
    return entry.message;
}

function normalizeMessageContent(content) {
    let cur = content;
    for (let i = 0; i < 8 && cur; i++) {
        const inner =
            cur.viewOnceMessage || cur.viewOnceMessageV2 || cur.viewOnceMessageV2Extension ||
            cur.ephemeralMessage || cur.documentWithCaptionMessage ||
            cur.editedMessage || cur.futureProofMessage;
        const innerMsg = inner?.message;
        if (innerMsg) { cur = innerMsg; continue; }
        break;
    }
    return cur;
}

function unwrapVV(message) {
    let cur = message, viewOnce = false;
    for (let i = 0; i < 6 && cur; i++) {
        const vo = cur.viewOnceMessage || cur.viewOnceMessageV2 || cur.viewOnceMessageV2Extension;
        if (vo?.message) { viewOnce = true; cur = vo.message; continue; }
        const wrap = cur.ephemeralMessage || cur.documentWithCaptionMessage;
        if (wrap?.message) { cur = wrap.message; continue; }
        break;
    }
    let type = cur?.imageMessage ? 'image' : cur?.videoMessage ? 'video' : cur?.audioMessage ? 'audio' : cur?.documentMessage ? 'document' : (cur?.conversation || cur?.extendedTextMessage?.text) ? 'text' : null;
    if (!type) {
        // fallback: deep-search text view-once (stub wrappers with empty content)
        const deep = deepTextSearch(message, 0);
        if (deep) { cur = deep; type = 'text'; }
    }
    return { cur, type, media: type && cur[`${type}Message`] ? cur[`${type}Message`] : null, viewOnce };
}

function deepTextSearch(node, depth) {
    if (!node || typeof node !== 'object' || depth > 6) return null;
    if (node.conversation || node.extendedTextMessage?.text) return node;
    for (const k of Object.keys(node)) {
        const v = node[k];
        if (v && typeof v === 'object') {
            const hit = deepTextSearch(v.message || v, depth + 1);
            if (hit) return hit;
        }
    }
    return null;
}

async function vv2Command(sock, chatId, message, opts = {}) {
    const ownerJid = String(settings.ownerNumber || '').replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    const sendTo = opts.dm === false ? chatId : ownerJid;
    const tell = t => sock.sendMessage(ownerJid, { text: t }).catch(() => {});
    const reply = t => sock.sendMessage(chatId, { text: t }, { quoted: message }).catch(() => {});
    const vvNotes = [];
    try {
        // owner only
        const sender = message.key.participant || message.key.remoteJid;
        const senderNum = String(sender).split('@')[0].split(':')[0];
        const ownerNums = [String(settings.ownerNumber || '').replace(/[^0-9]/g, '')];
        console.log('[vv2] sender:', senderNum, '| owner:', ownerNums[0], '| fromMe:', !!message.key.fromMe);
        const isOwner = message.key.fromMe || ownerNums.includes(senderNum);
        if (!isOwner && !opts.public) {
            return await reply('❌ .vv2 is for the bot owner only.');
        }

        const vvOwn = normalizeMessageContent(message.message) || message.message || {};
        const ctx = Object.values(vvOwn).find(v => v && typeof v === 'object' && v.contextInfo?.stanzaId)?.contextInfo;
        if (!ctx?.stanzaId) {
            return await reply('.vv2 — reply to a view-once message with .vv2 (BEFORE opening it on your phone)\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*');
        }

        const vvKey = {
            remoteJid: chatId, id: ctx.stanzaId,
            ...(ctx.participant ? { participant: ctx.participant } : {}),
            ...(message.key.remoteJidAlt ? { remoteJidAlt: message.key.remoteJidAlt } : {})
        };
        let storedOriginal = getStoredWAMessage(vvKey);
        if (!storedOriginal && global.WA_STORE?.loadMessage) {
            try {
                const smsg = await global.WA_STORE.loadMessage(chatId, ctx.stanzaId);
                if (smsg?.message) storedOriginal = smsg.message;
            } catch (e) {}
        }
        if (!storedOriginal) {
            // fallback: search every chat's store for this message id
            for (const cs of (global.VV2_STORE || new Map()).values()) {
                const hit = cs.get(ctx.stanzaId);
                if (hit?.message) { storedOriginal = hit.message; break; }
            }
        }
        if (!storedOriginal && global.WA_STORE?.loadMessage) {
            try {
                const smsg = await global.WA_STORE.loadMessage(ctx.participant ? `${String(ctx.participant).split(':')[0]}@s.whatsapp.net` : chatId, ctx.stanzaId);
                if (smsg?.message) storedOriginal = smsg.message;
            } catch (e) {}
        }
        if (!storedOriginal) {
            let total = 0; for (const cs of global.VV2_STORE.values()) total += cs.size;
            console.log('[vv2] no original for', ctx.stanzaId, '| stored msgs:', total);
        }
        const vvSources = [['original copy', storedOriginal], ['quoted copy', ctx.quotedMessage]].filter(([, msg]) => msg);
        if (!vvSources.length) vvNotes.push('The bot has no copy of that message (it was probably sent before the bot started).');

        let vvBuffer = null, vvFound = null;
        for (const [label, source] of vvSources) {
            const u = unwrapVV(source);
            if (!u.type) { vvNotes.push(`${label}: no photo/video/voice inside`); continue; }
            vvNotes.push(`${label}: ${u.type}${u.viewOnce ? ' (view-once)' : ''}, mediaKey ${u.media.mediaKey ? 'yes' : 'NO'}, directPath ${u.media.directPath ? 'yes' : 'NO'}`);
            try {
                vvBuffer = await downloadMediaMessage({ key: vvKey, message: u.cur }, 'buffer', {}, {
                    logger: silentLogger,
                    reuploadRequest: msg => sock.updateMediaMessage(msg)
                });
            } catch (e1) {
                vvNotes.push(`${label} download error: ${e1?.message || e1}`);
                try {
                    const stream = await downloadContentFromMessage(u.media, u.type);
                    const chunks = [];
                    for await (const chunk of stream) chunks.push(chunk);
                    vvBuffer = Buffer.concat(chunks);
                } catch (e2) { vvNotes.push(`${label} retry error: ${e2?.message || e2}`); vvBuffer = null; }
            }
            if (Buffer.isBuffer(vvBuffer) && vvBuffer.length) { vvFound = u; break; }
            vvBuffer = null;
        }
        if (!vvFound) throw new Error('Could not download the media');

        if (vvFound.type === 'text') {
            const vvText = vvFound.cur.conversation || vvFound.cur.extendedTextMessage?.text || '';
            const vvCap = `🔓 View-once (text) saved\n💬 Chat: ${String(chatId).split('@')[0]}` +
                (ctx.participant ? `\n👤 Sender: ${String(ctx.participant).split('@')[0].split(':')[0]}` : '') +
                `\n\n${vvText}`;
            await sock.sendMessage(sendTo, { text: vvCap });
            return await opts.react ? sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }) : await (opts.react ? sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }) : reply('✅'));
        }
        if (vvFound.type === 'document' && vvFound.media) {
            try {
                const vvDocStream = await downloadContentFromMessage(vvFound.media, 'document');
                const vvChunks = [];
                for await (const vvChunk of vvDocStream) vvChunks.push(vvChunk);
                const vvDocBuf = Buffer.concat(vvChunks);
                await sock.sendMessage(sendTo, {
                    document: vvDocBuf,
                    mimetype: vvFound.media.mimetype || 'application/octet-stream',
                    fileName: vvFound.media.fileName || 'viewonce-file',
                    caption: `🔓 View-once (document) saved\n💬 Chat: ${String(chatId).split('@')[0]}` +
                        (ctx.participant ? `\n👤 Sender: ${String(ctx.participant).split('@')[0].split(':')[0]}` : '')
                });
                return await opts.react ? sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }) : await (opts.react ? sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }) : reply('✅'));
            } catch (vvDe) {
                vvNotes.push(`document download error: ${vvDe?.message || vvDe}`);
                throw new Error('Could not download the document');
            }
        }

        const vvCaption = `🔓 View-once saved\n💬 Chat: ${String(chatId).split('@')[0]}` +
            (ctx.participant ? `\n👤 Sender: ${String(ctx.participant).split('@')[0].split(':')[0]}` : '') +
            (vvFound.media.caption ? `\n📝 ${vvFound.media.caption}` : '');
        const vvDm = ownerJid;
        if (vvFound.type === 'image') await sock.sendMessage(sendTo, { image: vvBuffer, caption: vvCaption, mimetype: vvFound.media.mimetype || 'image/jpeg' });
        else if (vvFound.type === 'video') await sock.sendMessage(sendTo, { video: vvBuffer, caption: vvCaption, mimetype: vvFound.media.mimetype || 'video/mp4' });
        else {
            await sock.sendMessage(sendTo, { audio: vvBuffer, mimetype: vvFound.media.mimetype || 'audio/ogg; codecs=opus', ptt: !!vvFound.media.ptt });
            await sock.sendMessage(sendTo, { text: vvCaption });
        }
        await (opts.react ? sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }) : reply('✅'));
    } catch (e) {
        await tell(`❌ .vv2 failed\n💬 Chat: ${String(chatId).split('@')[0]}\n⚠️ ${e?.message || e}\n\n🔎 Details:\n${vvNotes.join('\n') || '(none)'}\n\n💡 Reply to the view-once BEFORE opening it on your phone — once opened, WhatsApp may delete the file.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`);
    }
}

// expose store hooks for index.js wiring
vv2Command.rememberWAMessage = rememberWAMessage;
vv2Command.getStoredWAMessage = getStoredWAMessage;
module.exports = vv2Command;
