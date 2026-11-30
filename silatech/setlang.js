const { getLang, setLang } = require("../sila/lang");
const LANGS = { en: "English", ar: "العربية (Arabic)", sw: "Kiswahili", fr: "Français", es: "Español", pt: "Português", hi: "हिन्दी", yo: "Yoruba", zu: "isiZulu", am: "አማርኛ", de: "Deutsch", zh: "中文" };
const setlangCommand = async (sock, chatId, senderId, message) => {
    try {
        const args = (message.message?.conversation || message.message?.extendedTextMessage?.text || "").trim().split(/\s+/).slice(1);
        const code = (args[0] || "").toLowerCase();
        if (!code) {
            const cur = getLang() || "en";
            const list = Object.keys(LANGS).map(k => "." + "setlang " + k + " (" + LANGS[k] + ")" + (k === cur ? " ←" : "")).join("\n");
            await sock.sendMessage(chatId, { text: "🌐 Current language: " + cur.toUpperCase() + "\n\nUsage: .setlang <code>\n\n" + list + "\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
            return;
        }
        if (!LANGS[code]) {
            await sock.sendMessage(chatId, { text: "❌ Unknown language code: " + code + "\nTry .setlang for the list.\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
            return;
        }
        setLang(code);
        const msg = code === "en"
            ? "✅ Language reset to English."
            : "✅ Lugha imebadilishwa. Bot yote sasa itajibu kwa: " + LANGS[code];
        await sock.sendMessage(chatId, { text: msg + "\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
    } catch (e) {
        console.error("setlang error:", e.message);
    }
};
module.exports = setlangCommand;
