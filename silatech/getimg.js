const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const getimgCommand = async (sock, chatId, senderId, message) => {
  try {
    const ctx = message.message?.extendedTextMessage?.contextInfo;
    const quoted = ctx?.quotedMessage;
    let img = null;
    if (quoted?.imageMessage) img = quoted.imageMessage;
    else if (message.message?.imageMessage) img = message.message.imageMessage;
    if (!img) {
      await sock.sendMessage(chatId, { text: "من فضلك، قم بالرد على الصورة التي تريد إعادة إرسالها كصورة عادية\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
      return;
    }
    const stream = await downloadContentFromMessage(img, "image");
    let data = Buffer.from([]);
    for await (const chunk of stream) data = Buffer.concat([data, chunk]);
    const caption = "إليك الصورة مرة أخرى، بإذن الله تكون قد وصلتك بوضوح\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*";
    await sock.sendMessage(chatId, { image: data, caption: caption }, { quoted: message });
  } catch (e) {
    console.error("getimg error:", e.message);
    await sock.sendMessage(chatId, { text: "عذراً، لم أتمكن من إعادة إرسال الصورة، حاول مرة أخرى لاحقاً\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
  }
};
module.exports = getimgCommand;
