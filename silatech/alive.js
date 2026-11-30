const settings = require("../settings");

async function aliveCommand(sock, chatId, message) {
    try {
        // Step 1: Send reaction first
        await sock.sendMessage(chatId, {
            react: {
                text: '😎', // Emoji ya kucheka
                key: message.key
            }
        });

        const aliveMessage = `
*╭━━━〔 🐢 SILA-MD-LITE 🐢 〕━━━┈⊷*
*┃🐢╭──────────────────*
*┃🐢│ STATUS :❯ ONLINE*
*┃🐢│ MODE :❯ PUBLIC*
*┃🐢│ VERSION :❯ ${settings.version || '1.0.0'}*
*┃🐢╰──────────────────*
*╰━━━━━━━━━━━━━━━┈⊷*

*BOT IS ACTIVE AND RUNNING! 🐢*

*╭━━〔 🐢 FEATURES 🐢 〕━━┈⊷*
*┃🐢│ • GROUP MANAGEMENT*
*┃🐢│ • ANTILINK PROTECTION*
*┃🐢│ • FUN COMMANDS*
*┃🐢│ • AI COMMANDS*
*┃🐢│ • DOWNLOADER*
*┃🐢│ • MORE FEATURES*
*╰━━━━━━━━━━━━━━━┈⊷*

*TYPE .MENU FOR FULL COMMAND LIST*`;

        // Alive inakuja na PICHA ya bot (SILA-MD-LITE) + caption
        const ALIVE_IMG = 'https://i.ibb.co/vx7cVyxf/SILA-MD-LITE.jpg';
        await sock.sendMessage(chatId, {
            image: { url: ALIVE_IMG },
            caption: aliveMessage,
            contextInfo: {
                forwardingScore: 999,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: '120363402325089913@newsletter',
                    newsletterName: 'SILA-MD-LITE',
                    serverMessageId: -1
                }
            }
        }, { quoted: message });
    } catch (error) {
        console.error('Error in alive command:', error);
        await sock.sendMessage(chatId, { 
            text: '*BOT IS ALIVE AND RUNNING! 🐢*' 
        }, { quoted: message });
    }
}

module.exports = aliveCommand;