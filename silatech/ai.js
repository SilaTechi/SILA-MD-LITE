// commands/ai.js — .ai uses the 'chat' provider PEKEE (no chain)
const { callSilaProvider } = require('../sila/silaprovider');

async function aiCommand(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const query = (text || '').split(' ').slice(1).join(' ').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: "*AI COMMAND*\nStatus: ERROR\nMessage: Please enter your question\n\nUsage: .ai [question]\nExample: .ai who are you\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        const out = await callSilaProvider('chat', query, { timeout: 60000 });
        if (!out) throw new Error('The chat API did not respond');
        await sock.sendMessage(chatId, { text: `*SILA AI*\n\n${out}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `AI failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = aiCommand;
