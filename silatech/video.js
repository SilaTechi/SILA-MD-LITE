// commands/video.js — YouTube video (Sila Provider)
const { downloadVideo, searchYouTube, isUrl } = require('../sila/silaprovider');

async function videoCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const query = text.split(' ').slice(1).join(' ').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: "*VIDEO COMMAND*\nStatus: ERROR\nMessage: Please enter video url or name\n\nUsage: .video [url or song name]\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }

        // Cover art ya wait message
        let top = null;
        try { top = isUrl(query) ? null : (await searchYouTube(query, 1))[0]; } catch (e) {}
        const waitCap = `*SILA VIDEO*\nTitle: ${top?.title || query}\nChannel: ${top?.channelTitle || '-'}\n\nDownloading video, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`;
        if (top?.thumbnail) {
            await sock.sendMessage(chatId, { image: { url: top.thumbnail }, caption: waitCap }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, { text: 'Downloading video, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        }

        const r = await downloadVideo(top?.url || query);
        if (!r?.buffer) throw new Error('No download link found');
        const m = r.meta || {};
        await sock.sendMessage(chatId, {
            video: r.buffer,
            mimetype: 'video/mp4',
            caption: `*SILA VIDEO*\nTitle: ${m.title || query}\nDuration: ${m.duration || '-'}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
        }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Video download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = videoCommand;
