// commands/tiktok.js — TikTok no watermark (Sila Provider)
const { downloadMedia, isUrl } = require('../sila/silaprovider');

async function tiktokCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const url = text.split(' ').slice(1).join(' ').trim();
        if (!url || !isUrl(url)) {
            return await sock.sendMessage(chatId, {
                text: "*TIKTOK COMMAND*\nStatus: ERROR\nMessage: Please provide a TikTok url\n\nUsage: .tiktok [url]\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Downloading TikTok, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const r = await downloadMedia('tiktok', url, { limit: 1, timeout: 90000 });
        const first = r?.accepted?.[0];
        if (!first?.buffer) throw new Error('No media found');
        const m = r.meta || {};
        const cap = `*SILA TIKTOK*\nTitle: ${m.title || '-'}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`;
        if (typeof first.url === 'string' && /\.(jpg|jpeg|png|webp)/i.test(first.url)) {
            await sock.sendMessage(chatId, { image: first.buffer, caption: cap }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, { video: first.buffer, caption: cap, mimetype: 'video/mp4' }, { quoted: message });
        }
    } catch (e) {
        await sock.sendMessage(chatId, { text: `TikTok download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = tiktokCommand;
