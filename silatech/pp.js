const ppCommand = async (sock, chatId, senderId, message) => {
  try {
    const ctx = message.message?.extendedTextMessage?.contextInfo;
    let target = null;
    if (ctx?.participant) target = ctx.participant;
    else if (ctx?.mentionedJid && ctx.mentionedJid.length) target = ctx.mentionedJid[0];
    if (!target) {
      await sock.sendMessage(chatId, { text: "من فضلك، قم بالرد على رسالة شخص أو اذكره بالعلامة @ حتى أستطيع جلب صورته الشخصية\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
      return;
    }
    try {
      const url = await sock.profilePictureUrl(target, "image");
      const num = target.split("@")[0];
      const caption = "الصورة الشخصية للرقم +" + num + "\nتم جلبها بواسطة بوت سيلة\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*";
      await sock.sendMessage(chatId, { image: { url }, caption: caption }, { quoted: message });
    } catch {
      await sock.sendMessage(chatId, { text: "عذراً، هذا الشخص لا يملك صورة شخصية أو لا يمكن الوصول إليها\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*" }, { quoted: message });
    }
  } catch (e) {
    console.error("pp error:", e.message);
  }
};
module.exports = ppCommand;
