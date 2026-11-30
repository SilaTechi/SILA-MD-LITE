// helper for dedicated AI commands — kila cmd ina provider yake PEKEE
const { callSilaProvider } = require('../sila/silaprovider');

function makeAICommand(providerName, label) {
    return async function (sock, chatId, message) {
        try {
            const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
            const query = (text || '').split(' ').slice(1).join(' ').trim();
            if (!query) {
                return await sock.sendMessage(chatId, {
                    text: `*${label}*\nStatus: ERROR\nMessage: Please enter your question\n\nExample: ${label.toLowerCase()} hello who are you\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
                }, { quoted: message });
            }
            const out = await callSilaProvider(providerName, query, { timeout: 60000 });
            if (!out) throw new Error(`The ${providerName} API did not respond`);
            await sock.sendMessage(chatId, { text: `*${label}*\n\n${out}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
        } catch (e) {
            await sock.sendMessage(chatId, { text: `${label} failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
        }
    };
}

module.exports = { makeAICommand };
