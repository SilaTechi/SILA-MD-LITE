const isAdmin = require('../sila/isAdmin');

async function tagAllCommand(sock, chatId, senderId, message) {
    try {
        // Step 1: Send reaction first
        await sock.sendMessage(chatId, {
            react: {
                text: '📢', // Emoji ya kutangaza/mikophone inayofaa kwa tagall
                key: message.key
            }
        });

        const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId);
        

        if (!isBotAdmin) {
            await sock.sendMessage(chatId, { 
                text: '*╭━━━〔 🐢 TAGALL COMMAND 🐢 〕━━━┈⊷*\n' +
                      '*┃🐢│ STATUS :❯ ERROR*\n' +
                      '*┃🐢│ MESSAGE :❯ MAKE BOT ADMIN FIRST*\n' +
                      '*╰━━━━━━━━━━━━━━━┈⊷*'
            }, { quoted: message });
            return;
        }

        if (!isSenderAdmin) {
            await sock.sendMessage(chatId, { 
                text: '*╭━━━〔 🐢 TAGALL COMMAND 🐢 〕━━━┈⊷*\n' +
                      '*┃🐢│ STATUS :❯ ERROR*\n' +
                      '*┃🐢│ MESSAGE :❯ ONLY ADMINS CAN USE THIS*\n' +
                      '*╰━━━━━━━━━━━━━━━┈⊷*'
            }, { quoted: message });
            return;
        }

        // Get group metadata
        const groupMetadata = await sock.groupMetadata(chatId);
        const participants = groupMetadata.participants;

        if (!participants || participants.length === 0) {
            await sock.sendMessage(chatId, { 
                text: '*╭━━━〔 🐢 TAGALL COMMAND 🐢 〕━━━┈⊷*\n' +
                      '*┃🐢│ STATUS :❯ ERROR*\n' +
                      '*┃🐢│ MESSAGE :❯ NO PARTICIPANTS FOUND*\n' +
                      '*╰━━━━━━━━━━━━━━━┈⊷*'
            });
            return;
        }

        // Create message with each member on a new line inside box design
        let messageText = '*╭━━━〔 🐢 TAGALL COMMAND 🐢 〕━━━┈⊷*\n';
        messageText += '*┃🐢│ STATUS :❯ SUCCESS*\n';
        messageText += '*┃🐢│ MEMBERS :❯ ' + participants.length + '*\n';
        messageText += '*┃🐢╰──────────────────*\n\n';
        messageText += '🔊 *HELLO EVERYONE!* 🔊\n\n';
        
        participants.forEach((participant, index) => {
            const number = participant.id.split('@')[0];
            messageText += `👤 @${number}\n`;
        });

        messageText += '\n*╰━━━━━━━━━━━━━━━┈⊷*';

        // Send message with mentions
        await sock.sendMessage(chatId, {
            text: messageText,
            mentions: participants.map(p => p.id)
        });

    } catch (error) {
        console.error('Error in tagall command:', error);
        await sock.sendMessage(chatId, { 
            text: '*╭━━━〔 🐢 TAGALL COMMAND 🐢 〕━━━┈⊷*\n' +
                  '*┃🐢│ STATUS :❯ ERROR*\n' +
                  '*┃🐢│ MESSAGE :❯ FAILED TO TAG MEMBERS*\n' +
                  '*╰━━━━━━━━━━━━━━━┈⊷*'
        });
    }
}

module.exports = tagAllCommand;