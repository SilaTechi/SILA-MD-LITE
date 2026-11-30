// commands/webzip.js — Zip a whole website (Sila Tech API)
const axios = require('axios');
const { fetchBuffer } = require('../sila/silaprovider');

async function webzipCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const url = text.split(' ').slice(1).join(' ').trim();
        if (!url || !/^https?:\/\//i.test(url)) {
            return await sock.sendMessage(chatId, {
                text: "*WEBZIP COMMAND*\nStatus: ERROR\nMessage: Please provide a website url\n\nUsage: .webzip https://silatech.site\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Zipping website, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const res = await axios.get('https://api.silatech.site/downloader/webzip', { params: { url }, timeout: 120000 });
        const d = res.data || {};
        const r = d.result || d.data || d;
        const link = r?.download || r?.download_url || r?.url || r?.link || null;
        if (link && /^https?:\/\//.test(link)) {
            // Try to send as document; fall back to link
            const buf = await fetchBuffer(link, { timeout: 150000, maxBytes: 200 * 1024 * 1024 }).catch(() => null);
            if (buf) {
                const name = url.replace(/^https?:\/\//, '').replace(/[^\w.-]/g, '_') + '.zip';
                return await sock.sendMessage(chatId, {
                    document: buf, mimetype: 'application/zip', fileName: name,
                    caption: `*SILA WEBZIP*\nSite: ${url}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
                }, { quoted: message });
            }
            return await sock.sendMessage(chatId, { text: `*SILA WEBZIP*\nSite: ${url}\nDownload: ${link}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
        }
        throw new Error('API did not return a download link');
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Webzip failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = webzipCommand;
