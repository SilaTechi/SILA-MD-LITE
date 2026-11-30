const settings = require('../settings');
const axios = require('axios');

async function ownerCommand(sock, chatId, message) {
    try {
        // Step 1: Send reaction first
        await sock.sendMessage(chatId, {
            react: {
                text: '🐢', // Emoji ya taji
                key: message.key
            }
        });

        const imageUrl = 'https://i.ibb.co/vx7cVyxf/SILA-MD-LITE.jpg';
        
        // Download the image
        const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        const imageBuffer = Buffer.from(response.data, 'binary');

        // Create vcard
        const vcard = `
BEGIN:VCARD
VERSION:3.0
FN:${settings.botOwner}
TEL;waid=${settings.ownerNumber}:${settings.ownerNumber}
END:VCARD
`.trim();

        // Send image first
        await sock.sendMessage(chatId, {
            image: imageBuffer,
            caption: `*╭━━━〔 🐢 OWNER INFO 🐢 〕━━━┈⊷*\n` +
                   `*┃🐢│ NAME :❯ ${settings.botOwner}*\n` +
                   `*┃🐢│ NUMBER :❯ ${settings.ownerNumber}*\n` +
                   `*┃🐢│ BOT :❯ SILA-MD-LITE*\n` +
                   `*╰━━━━━━━━━━━━━━━┈⊷*\n\n` +
                   `*CONTACT OWNER FOR ANY HELP! 🐢*`
        }, { quoted: message });

        // Send vcard contact
        await sock.sendMessage(chatId, {
            contacts: { 
                displayName: settings.botOwner, 
                contacts: [{ vcard }] 
            }
        });

    } catch (error) {
        console.error('Error in owner command:', error);
        
        // Fallback: Send only vcard if image fails
        const vcard = `
BEGIN:VCARD
VERSION:3.0
FN:${settings.botOwner}
TEL;waid=${settings.ownerNumber}:${settings.ownerNumber}
END:VCARD
`.trim();

        await sock.sendMessage(chatId, {
            contacts: { 
                displayName: settings.botOwner, 
                contacts: [{ vcard }] 
            }
        }, { quoted: message });
    }
}

module.exports = ownerCommand;