const settings = {
  // Bot Basic Info
  packname: 'SILA-MD-LITE',
  author: 'Sir.Sila',
  botName: "SILA-MD-LITE",
  botOwner: 'SILA',
  ownerNumber: '255780251031',
  
  // Bot Version & Mode
  version: "1.0.0",
  commandMode: "public",
  mode: "PUBLIC",
  
  // API Keys
  giphyApiKey: 'qnl7ssQChTdPjsKta2Ax2LMaGXz303tq',
  
  // Storage Settings
  maxStoreMessages: 20, 
  storeWriteInterval: 10000,
  
  // Bot Description
  description: "This is a bot for managing group commands and automating tasks.",
  
  // Update Settings
  updateZipUrl: "https://github.com/SilaTechi/SILA-MD-LITE/archive/refs/heads/main.zip",
  repoUrl: "https://github.com/SilaTechi/SILA-MD-LITE",
  
  // Channel & Group Settings
  newsletterJid: "120363402325089913@newsletter",
  channels: [
    "https://whatsapp.com/channel/0029Vb6DeKwCHDygxt0RXh0L",
    "https://whatsapp.com/channel/0029VbBYzjl7j6g4KCL2F01A",
    "https://whatsapp.com/channel/0029VbDF0pZCxoB4rvUmnN1e",
    "https://whatsapp.com/channel/0029VbBG4gfISTkCpKxyMH02",
  ],
  mainChannel: "https://whatsapp.com/channel/0029VbBG4gfISTkCpKxyMH02",
  stbChannel: "https://whatsapp.com/channel/0029Vb6DeKwCHDygxt0RXh0L",
  logoChannel: "https://whatsapp.com/channel/0029VbDF0pZCxoB4rvUmnN1e",
  
  // Group Links
  botUserGroup: "https://chat.whatsapp.com/Gcm8zx08oN6JYzvFe1x3Ex",
  silaTechGroup: "https://chat.whatsapp.com/LexNEPHRmU96sOmZCIOK8G",
  
  // Auto Reactions
  autoReactions: {
    adminReaction: "🐢",
    channelReaction: ["❤️", "🔥", "😍", "👍", "🎉", "🚀", "💯", "👑", "⭐", "💫"],
    userReaction: ["👍", "❤️", "😊", "😂", "🎈", "👏", "💝", "🤝", "🙌", "💖"]
  },
  
  // Auto Bio - 10 fupi fupi random
  autoBio: [
    '🐢 sɪʟᴀ ᴍᴅ ʙᴏᴛ | ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ',
    '🤖 ᴀᴜᴛᴏᴍᴀᴛᴇᴅ ᴀssɪsᴛᴀɴᴛ | sɪʟᴀ ᴍᴅ ᴠ3',
    '🚀 ʙᴏᴛ ᴀᴄᴛɪᴠᴇ | sɪʟᴀ ᴛᴇᴄʜ sᴇʀᴠɪᴄᴇs',
    '💫 sɪʟᴀ ᴍᴅ ᴍɪɴɪ | ɢʀᴏᴜᴘ ᴍᴀɴᴀɢᴇᴍᴇɴᴛ',
    '🎯 ᴀɪ ᴘᴏᴡᴇʀᴇᴅ ʙᴏᴛ | sɪʟᴀ ᴛᴇᴄʜ',
    '⚡ ғᴀsᴛ & ᴇғғɪᴄɪᴇɴᴛ | sɪʟᴀ ᴍᴅ ʙᴏᴛ',
    '🔧 24/7 ᴀᴄᴛɪᴠᴇ | sɪʟᴀ ᴛᴇᴄʜ sᴜᴘᴘᴏʀᴛ',
    '🌟 ᴘʀᴇᴍɪᴜᴍ ʙᴏᴛ | sɪʟᴀ ᴍᴅ sᴇʀᴠɪᴄᴇs',
    '📱 ᴡʜᴀᴛsᴀᴘᴘ ʙᴏᴛ | sɪʟᴀ ᴛᴇᴄʜ ᴠ3',
    '🎮 ᴍᴜʟᴛɪ-ғᴜɴᴄᴛɪᴏɴ | sɪʟᴀ ᴍᴅ ʙᴏᴛ'
  ],
  
  // Auto Replies
  autoReplies: {
    'hi': 'Hello! 👋 How can I help you today?',
    'mambo': 'Poa sana! 👋 Nikusaidie Kuhusu?',
    'hey': 'Hey there! 😊 Use .menu to see all available commands.',
    'vip': 'Hello VIP! 👑 How can I assist you?',
    'mkuu': 'Hey mkuu! 👋 Nikusaidie Kuhusu?',
    'boss': 'Yes boss! 👑 How can I help you?',
    'habari': 'Nzuri sana! 👋 Habari yako?',
    'hello': 'Hi there! 😊 Use .menu to see all available commands.',
    'bot': 'Yes, I am SILA-MD-LITE MINI! 🤖 How can I assist you?',
    'menu': 'Type .menu to see all commands! 📜',
    'owner': 'Contact owner using .owner command 👑',
    'thanks': 'You\'re welcome! 😊',
    'thank you': 'Anytime! Let me know if you need help 🤖'
  },
  
  // Command Prefix
  PREFIX: "."
};

module.exports = settings;