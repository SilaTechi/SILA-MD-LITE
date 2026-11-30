// commands/silaimge.js — Text to image (Sila Tech /image/asss)
const axios = require('axios');

async function silaimgCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const query = text.split(' ').slice(1).join(' ').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: "*SILA IMAGE COMMAND*\nStatus: ERROR\nMessage: Please enter image text\n\nUsage: .silaimg [text]\nExample: .silaimg Sila\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        await sock.sendMessage(chatId, { text: 'Generating image, please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*' }, { quoted: message });
        const res = await axios.get('https://api.silatech.site/image/asss', {
            params: { text: query },
            timeout: 90000,
            responseType: 'arraybuffer'
        });
        const ct = String(res.headers['content-type'] || '');
        if (ct.includes('image')) {
            await sock.sendMessage(chatId, { image: Buffer.from(res.data), caption: `*SILA IMAGE*\nText: ${query}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
        } else {
            const d = JSON.parse(Buffer.from(res.data).toString('utf8'));
            const r = d.result || d.data || d;
            const link = r?.url || r?.image || r?.link || (typeof r === 'string' ? r : null);
            if (link) {
                await sock.sendMessage(chatId, { image: { url: link }, caption: `*SILA IMAGE*\nText: ${query}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
            } else {
                throw new Error('API did not return an image');
            }
        }
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Image generation failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = silaimgCommand;
