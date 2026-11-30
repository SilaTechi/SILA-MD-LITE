// lib/antimedia.js — anti-media suite (sticker/image/video/audio/document per group)
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../silamd/antimedia.json');
const TYPES = ['sticker', 'image', 'video', 'audio', 'document'];

function loadConfig() {
    try { return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')); } catch (e) { return {}; }
}
function saveConfig(c) {
    fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(c, null, 2));
}

async function handleAntiMediaCommand(sock, chatId, message, type, userMessage) {
    try {
        if (!chatId.endsWith('@g.us')) {
            return await sock.sendMessage(chatId, { text: 'Anti-media works in groups only.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        }
        const arg = (userMessage || '').trim().toLowerCase().split(/\s+/).slice(1)[0] || '';
        const config = loadConfig();
        const conf = config[chatId] = config[chatId] || {};

        if (!arg) {
            const list = TYPES.map(t => `${t}: ${conf[t] ? 'ON' : 'OFF'}`).join('\n');
            return await sock.sendMessage(chatId, {
                text: `*ANTI-MEDIA SETTINGS*\n\n${list}\n\nUsage:\n.antimedia <type> on/off\n.antimedia all on / all off\n\nExample: .antimedia sticker on\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
            }, { quoted: message });
        }
        if (['on', 'off'].includes(arg) === false) {
            return await sock.sendMessage(chatId, { text: 'Usage: .antimedia <type> on/off\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        }
        // admin check
        try {
            const meta = await sock.groupMetadata(chatId);
            const sender = message.key.participant || message.key.remoteJid;
            const isAdmin = meta.participants.some(p => (p.id === sender || p.jid === sender) && (p.admin === 'admin' || p.admin === 'superadmin'));
            if (!isAdmin && String(sender).split('@')[0] !== String(settings.ownerNumber || '')) {
                return await sock.sendMessage(chatId, { text: '❌ Admins only.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
            }
        } catch (e) {}

        const targets = arg === 'all' ? TYPES : [type];
        for (const t of targets) conf[t] = (arg === 'on');
        saveConfig(config);
        const on = arg === 'on' ? 'enabled' : 'disabled';
        await sock.sendMessage(chatId, { text: `✅ Anti-${targets.join(', ')} ${on} for this group.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    } catch (e) {
        console.error('antimedia cmd error:', e.message);
    }
}

async function handleAntiMediaDetection(sock, chatId, message, senderId) {
    try {
        if (!chatId.endsWith('@g.us')) return;
        const m = message.message || {};
        const t =
            m.stickerMessage ? 'sticker' :
            m.imageMessage ? 'image' :
            m.videoMessage ? 'video' :
            m.audioMessage || m.pttMessage ? 'audio' :
            m.documentMessage ? 'document' : null;
        if (!t) return;
        const conf = loadConfig()[chatId];
        if (!conf || !conf[t]) return;
        // skip admins and owner and bot itself
        try {
            const meta = await sock.groupMetadata(chatId);
            const sender = message.key.participant || message.key.remoteJid;
            const isAdmin = meta.participants.some(p => (p.id === sender || p.jid === sender) && (p.admin === 'admin' || p.admin === 'superadmin'));
            const isBot = message.key.fromMe;
            const isOwner = String(sender).split('@')[0] === String(settings.ownerNumber || '');
            if (isAdmin || isBot || isOwner) return;
        } catch (e) {}
        await sock.sendMessage(chatId, { delete: message.key });
        await sock.sendMessage(chatId, { text: `🚫 @${String(senderId).split('@')[0]} ${t} was removed (anti-${t} enabled)\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`, mentions: [senderId] });
    } catch (e) {
        console.error('antimedia detect error:', e.message);
    }
}

module.exports = { handleAntiMediaCommand, handleAntiMediaDetection, TYPES };
