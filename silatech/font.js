// commands/font.js — badilisha fonts za majibu yote ya bot (engine: sila/font.js)
const { getFont, setFont, FONT_LIST } = require('../sila/font');

const fontCommand = async (sock, chatId, senderId, message) => {
    try {
        const text = (message.message?.conversation || message.message?.extendedTextMessage?.text || '').trim();
        const arg = text.split(/\s+/).slice(1)[0] ? text.split(/\s+/).slice(1)[0].toLowerCase() : '';
        if (!arg) {
            const cur = getFont();
            const list = Object.keys(FONT_LIST).map(k => {
                const mark = k === cur ? '  <- current' : '';
                return `.${"font"} ${k} — ${FONT_LIST[k]}${mark}`;
            }).join('\n');
            await sock.sendMessage(chatId, {
                text: `*FONT SETTINGS*\n\nCurrent: ${cur.toUpperCase()}\n\n${list}\n\nFont hii ina-applied kwenye MAJIBU YOTE ya bot.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
            }, { quoted: message });
            return;
        }
        if (!FONT_LIST[arg]) {
            await sock.sendMessage(chatId, { text: `❌ Font haijulikani: ${arg}\nTumia .font kuona list.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
            return;
        }
        setFont(arg);
        await sock.sendMessage(chatId, {
            text: `✅ Font ya bot: ${arg.toUpperCase()}\nSample: ${FONT_LIST[arg]}\n\nMajibu yote sasa yatakuwa kwa font hii.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
        }, { quoted: message });
    } catch (e) {
        console.error('font error:', e.message);
    }
};
module.exports = fontCommand;
