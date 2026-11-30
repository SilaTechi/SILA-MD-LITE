// commands/apk.js — APK search by name (Sila Tech downloader API)
const axios = require('axios');

async function apkCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const query = text.split(' ').slice(1).join(' ').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: "*APK COMMAND*\nStatus: ERROR\nMessage: Please enter app name\n\nUsage: .apk [app name]\nExample: .apk Whatsapp\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Searching APK, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const res = await axios.get('https://api.silatech.site/downloader/apk', { params: { q: query }, timeout: 60000 });
        const d = res.data || {};
        const r = d.result || d.data || d;
        const link = r?.download || r?.download_url || r?.url || r?.link || null;
        const name = r?.name || r?.title || query;
        let out = `*SILA APK*\nApp: ${name}\n`;
        if (link) out += `Download: ${link}\n`;
        if (r?.size) out += `Size: ${r.size}\n`;
        if (r?.developer) out += `Developer: ${r.developer}\n`;
        if (!link && !r) {
            // Unknown shape: send raw JSON text
            out += `\n${JSON.stringify(d).slice(0, 2000)}\n`;
        }
        out += `\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`;
        await sock.sendMessage(chatId, { text: out }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `APK search failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = apkCommand;
