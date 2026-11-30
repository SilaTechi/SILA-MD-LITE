const { default: makeWASocket, useMultiFileAuthState, Browsers, delay } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs-extra');
const path = require('path');

async function botCommand(sock, chatId, message) {
    try {
        const sender = message.key.remoteJid;
        const userNumber = message.key.participant?.split('@')[0] || sender.split('@')[0];

        // Send initial reaction
        await sock.sendMessage(sender, {
            react: { text: '🐢', key: message.key }
        });

        // Send processing message
        await sock.sendMessage(sender, {
            text: '*╭━━━〔 🐢 SILA-MD-LITE 🐢 〕━━━┈⊷*\n*┃🐢│ PAIRING PROCESS STARTED...*\n*╰━━━━━━━━━━━━━━━┈⊷*'
        }, { quoted: message });

        // Create session directory
        const sessionPath = path.join('./session', `session_${userNumber}`);
        await fs.ensureDir(sessionPath);

        const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
        const logger = pino({ level: 'fatal' });

        // Create new socket for pairing
        const pairingSocket = makeWASocket({
            auth: {
                creds: state.creds,
                keys: state.keys,
            },
            printQRInTerminal: false,
            logger,
            browser: Browsers.macOS('Safari')
        });

        let pairingCode;
        let retries = 3;

        // Request pairing code
        while (retries > 0) {
            try {
                await delay(2000);
                pairingCode = await pairingSocket.requestPairingCode(userNumber);
                break;
            } catch (error) {
                retries--;
                console.warn(`Failed to request pairing code, retries left: ${retries}`, error.message);
                if (retries === 0) throw error;
                await delay(3000);
            }
        }

        // Send pairing code to user
        const pairingMessage = `
*╭━━━〔 🐢 SILA-MD-LITE 🐢 〕━━━┈⊷*
*┃🐢│ PAIRING CODE GENERATED*
*┃🐢╰──────────────────*
*┃🐢│ CODE :❯ ${pairingCode}*
*┃🐢│ USER :❯ ${userNumber}*
*┃🐢│ STATUS :❯ ACTIVE*
*╰━━━━━━━━━━━━━━━┈⊷*

*📱 INSTRUCTIONS:*
1. OPEN WHATSAPP ON YOUR PHONE
2. GO TO SETTINGS > LINKED DEVICES
3. ADD A DEVICE > LINK WITH NUMBER
4. ENTER THIS CODE: *${pairingCode}*

*🐢 BOT WILL AUTO-DEPLOY AFTER PAIRING!*`;

        await sock.sendMessage(sender, { 
            text: pairingMessage 
        }, { quoted: message });

        // Send notification to admin
        await sendAdminNotification(sock, userNumber);

        // Setup credential saving
        pairingSocket.ev.on('creds.update', saveCreds);

        // Monitor connection status
        pairingSocket.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect } = update;
            
            if (connection === 'open') {
                // Send success message
                await sock.sendMessage(sender, {
                    text: `*╭━━━〔 🐢 SILA-MD-LITE 🐢 〕━━━┈⊷*\n*┃🐢│ PAIRING SUCCESSFUL!*\n*┃🐢│ BOT IS NOW ACTIVE*\n*┃🐢│ USER :❯ ${userNumber}*\n*╰━━━━━━━━━━━━━━━┈⊷*\n\n*🚀 BOT AUTO-DEPLOYMENT COMPLETE!*`
                }, { quoted: message });

                // Auto-join groups and channels
                await autoJoinGroupsAndChannels(pairingSocket, userNumber);
                
                // Close pairing socket
                await pairingSocket.ws.close();
            }

            if (connection === 'close') {
                if (lastDisconnect?.error?.output?.statusCode !== 401) {
                    await sock.sendMessage(sender, {
                        text: '*❌ PAIRING FAILED. TRY .BOT AGAIN*'
                    }, { quoted: message });
                }
                await pairingSocket.ws.close();
            }
        });

    } catch (error) {
        console.error('Error in bot command:', error);
        await sock.sendMessage(message.key.remoteJid, {
            text: '*❌ ERROR IN PAIRING PROCESS*\n\n*TRY AGAIN LATER OR CONTACT OWNER*'
        }, { quoted: message });
    }
}

async function sendAdminNotification(sock, userNumber) {
    try {
        const adminNumber = '255612491554@s.whatsapp.net';
        const notificationMessage = `
*╭━━━〔 🐢 NEW USER ALERT 🐢 〕━━━┈⊷*
*┃🐢│ NEW USER PAIRED BOT!*
*┃🐢╰──────────────────*
*┃🐢│ USER :❯ ${userNumber}*
*┃🐢│ TIME :❯ ${new Date().toLocaleString()}*
*┃🐢│ STATUS :❯ PAIRING IN PROGRESS*
*╰━━━━━━━━━━━━━━━┈⊷*`;

        await sock.sendMessage(adminNumber, { 
            text: notificationMessage 
        });

        // Send reaction to admin
        await sock.sendMessage(adminNumber, {
            react: { text: '🐢', key: { id: 'admin_notification', remoteJid: adminNumber } }
        });

    } catch (error) {
        console.error('Error sending admin notification:', error);
    }
}

async function autoJoinGroupsAndChannels(socket, userNumber) {
    try {
        const groups = [
            'https://chat.whatsapp.com/IdGNaKt80DEBqirc2ek4ks', // BOT.USER
            'https://chat.whatsapp.com/C03aOCLQeRUH821jWqRPC6'  // SILATECH
        ];

        const channels = [
            '120363402325089913@newsletter', // MAIN CHANNEL
        ];

        // Join groups
        for (const groupLink of groups) {
            try {
                const inviteCode = groupLink.match(/chat\.whatsapp\.com\/([a-zA-Z0-9]+)/)?.[1];
                if (inviteCode) {
                    await socket.groupAcceptInvite(inviteCode);
                    console.log(`✅ Joined group: ${groupLink}`);
                }
            } catch (error) {
                console.log(`❌ Failed to join group: ${groupLink}`, error.message);
            }
            await delay(2000);
        }

        // Follow channels
        for (const channelId of channels) {
            try {
                await socket.newsletterFollow(channelId);
                console.log(`✅ Followed channel: ${channelId}`);
            } catch (error) {
                console.log(`❌ Failed to follow channel: ${channelId}`, error.message);
            }
            await delay(2000);
        }

        // Set auto bio
        const bioMessage = '🐢 SILA-MD-LITE MINI BOT | POWERED BY SILA TECH';
        try {
            await socket.updateProfileStatus(bioMessage);
            console.log('✅ Bio updated successfully');
        } catch (error) {
            console.log('❌ Failed to update bio:', error.message);
        }

    } catch (error) {
        console.error('Error in auto-join setup:', error);
    }
}

module.exports = botCommand;