// commands/play.js — Play song by name (Sila Provider)
const { downloadAudio, searchYouTube } = require('../sila/silaprovider');

async function playCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const searchQuery = text.split(' ').slice(1).join(' ').trim();
        if (!searchQuery) {
            return await sock.sendMessage(chatId, {
                text: "*PLAY COMMAND*\nStatus: ERROR\nMessage: Please enter song name\n\nUsage: .play [song name]\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }

        // Cover art: tafuta wimbo kwanza, tumia thumbnail kama cover ya wait message
        let top = null;
        try { top = (await searchYouTube(searchQuery, 1))[0]; } catch (e) {}
        const waitCap = `*SILA SONG*\nTitle: ${top?.title || searchQuery}\nChannel: ${top?.channelTitle || '-'}\n\nDownloading song, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`;
        if (top?.thumbnail) {
            await sock.sendMessage(chatId, { image: { url: top.thumbnail }, caption: waitCap }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, { text: 'Downloading song, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        }

        const r = await downloadAudio(top?.url || searchQuery);
        if (!r?.buffer) throw new Error('No download link found');
        const m = r.meta || {};
        await sock.sendMessage(chatId, { audio: r.buffer, mimetype: 'audio/mpeg' }, { quoted: message });
        await sock.sendMessage(chatId, {
            text: `*SILA SONG*\nTitle: ${m.title || searchQuery}\nChannel: ${m.channel || '-'}\nDuration: ${m.duration || '-'}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
        }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Song download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = playCommand;
