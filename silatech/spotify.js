// commands/spotify.js — Spotify URL to MP3 (Sila Provider)
const { downloadMedia, fetchBuffer, isUrl } = require('../sila/silaprovider');

async function spotifyCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const url = text.split(' ').slice(1).join(' ').trim();
        if (!url || !isUrl(url)) {
            return await sock.sendMessage(chatId, {
                text: "*SPOTIFY COMMAND*\nStatus: ERROR\nMessage: Please provide a Spotify url\n\nUsage: .spotify [url]\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Downloading Spotify MP3, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const r = await downloadMedia('spotify', url, { limit: 1, timeout: 90000 });
        const first = r?.accepted?.[0];
        let buffer = first?.buffer;
        if (!buffer && first?.url) buffer = await fetchBuffer(first.url).catch(() => null);
        if (!buffer) throw new Error('No download link found');
        const m = r.meta || {};
        await sock.sendMessage(chatId, {
            document: buffer,
            mimetype: 'audio/mpeg',
            fileName: `${String(m.title || 'spotify-track').replace(/[^\w\s-]/g, '').trim() || 'spotify-track'}.mp3`,
            caption: `*SILA SPOTIFY*\nTitle: ${m.title || '-'}\nArtist: ${m.channel || '-'}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
        }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Spotify download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = spotifyCommand;
