// commands/facebook.js — Facebook video (Sila Provider)
const { downloadFacebookBuffer, isUrl } = require('../sila/silaprovider');

async function facebookCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const url = text.split(' ').slice(1).join(' ').trim();
        if (!url || !isUrl(url)) {
            return await sock.sendMessage(chatId, {
                text: "*FACEBOOK COMMAND*\nStatus: ERROR\nMessage: Please provide a Facebook video url\n\nUsage: .fb [url]\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Downloading Facebook video, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const buffer = await downloadFacebookBuffer(url);
        if (!buffer) throw new Error('No download link found');
        await sock.sendMessage(chatId, {
            video: buffer, mimetype: 'video/mp4',
            caption: '*SILA FACEBOOK*\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*'
        }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Facebook download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = facebookCommand;
