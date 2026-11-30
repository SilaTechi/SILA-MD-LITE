require('./settings')
const { Boom } = require('@hapi/boom')
const fs = require('fs')
const chalk = require('chalk')
const FileType = require('file-type')
const path = require('path')
const axios = require('axios')
const { handleMessages, handleGroupParticipantUpdate, handleStatus } = require('./main');
const { rememberWAMessage, getStoredWAMessage } = (() => { const m = require('./silatech/vv2'); return { rememberWAMessage: m.rememberWAMessage, getStoredWAMessage: m.getStoredWAMessage }; })();
const PhoneNumber = require('awesome-phonenumber')
const { imageToWebp, videoToWebp, writeExifImg, writeExifVid } = require('./sila/exif')
const { smsg, isUrl, generateMessageTag, getBuffer, getSizeMedia, fetch, await, sleep, reSize } = require('./sila/myfunc')
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    generateForwardMessageContent,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    generateMessageID,
    downloadContentFromMessage,
    jidDecode,
    proto,
    jidNormalizedUser,
    makeCacheableSignalKeyStore,
    delay
} = require("@whiskeysockets/baileys")
let BrowsersImpl = null;
try { BrowsersImpl = require("@whiskeysockets/baileys").Browsers; } catch (e) { BrowsersImpl = null; }
const NodeCache = require("node-cache")
// Using a lightweight persisted store instead of makeInMemoryStore (compat across versions)
const pino = require("pino")
const readline = require("readline")
const { parsePhoneNumber } = require("libphonenumber-js")
const { PHONENUMBER_MCC } = require('@whiskeysockets/baileys/lib/Utils/generics')
const { rmSync, existsSync } = require('fs')
const zlib = require('zlib')
const { join } = require('path')
try { require('fs').mkdirSync('./silamd', { recursive: true }); } catch (e) {}


// Import lightweight store
const store = require('./sila/lightweight_store')

// Initialize store
store.readFromFile()
const settings = require('./settings')
setInterval(() => store.writeToFile(), settings.storeWriteInterval || 10000)

// Memory optimization - Force garbage collection if available
setInterval(() => {
    if (global.gc) {
        global.gc()
        console.log('🧹 Garbage collection completed')
    }
}, 60_000) // every 1 minute

// Memory monitoring - Restart if RAM gets too high
setInterval(() => {
    const used = process.memoryUsage().rss / 1024 / 1024
    if (used > 400) {
        console.log('⚠️ RAM too high (>400MB), restarting bot...')
        process.exit(1) // Panel will auto-restart
    }
}, 30_000) // check every 30 seconds

let phoneNumber = ""
let owner = JSON.parse(fs.readFileSync('./silamd/owner.json'))

global.botname = "SILA-MD-LITE"
global.themeemoji = "•"
const pairingCode = true
const useMobile = process.argv.includes("--mobile")

// Only create readline interface if we're in an interactive environment
const rl = process.stdin.isTTY ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null
const question = (text) => {
    if (rl) {
        return new Promise((resolve) => rl.question(text, resolve))
    } else {
        // In non-interactive environment, use ownerNumber from settings
        return Promise.resolve(settings.ownerNumber || phoneNumber)
    }
}


async function startXeonBotInc() {
    // ==================== SESSION AUTH ====================
    try {
        let SESSION_ID = process.env.SESSION_ID || null;
        if (!SESSION_ID && existsSync('./.env')) {
            const m = fs.readFileSync('./.env', 'utf8').match(/^SESSION_ID\s*=\s*["']?(.+?)["']?\s*$/m);
            if (m) SESSION_ID = m[1].trim();
        }
        if (SESSION_ID && SESSION_ID.trim() !== '' && !existsSync('./session/creds.json')) {
            try {
                let sessdata = SESSION_ID.trim();
                const prefixes = ['SILA-MD:', 'SILA', 'CIPHER-MD~', 'SILA-MD~'];
                for (const prefix of prefixes) {
                    if (sessdata.startsWith(prefix)) {
                        sessdata = sessdata.substring(prefix.length).trim();
                        break;
                    }
                }
                const compressedBuffer = Buffer.from(sessdata, 'base64');
                let sessionBuffer;
                try {
                    sessionBuffer = zlib.gunzipSync(compressedBuffer);
                } catch {
                    sessionBuffer = compressedBuffer;
                }
                JSON.parse(sessionBuffer.toString('utf8'));
                fs.mkdirSync('./session', { recursive: true });
                fs.writeFileSync('./session/creds.json', sessionBuffer);
                console.log('✔ Session extracted successfully (SESSION_ID auto-connect, no pairing)');
            } catch (err) {
                console.log('✖ Failed to extract session:', err.message, '→ falling back to pairing');
            }
        } else if (!SESSION_ID || SESSION_ID.trim() === '') {
            console.log('➜ No SESSION_ID found → normal pairing (enter your phone number)');
        }
    } catch (e) { console.log('⚠️ SESSION AUTH error:', e.message); }
    // ==================== /SESSION AUTH ====================

    let { version, isLatest } = await fetchLatestBaileysVersion()
    const { state, saveCreds } = await useMultiFileAuthState(`./session`)
    const msgRetryCounterCache = new NodeCache()

    const XeonBotInc = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: !pairingCode,
        browser: (BrowsersImpl && state.creds.registered) ? BrowsersImpl.android("13") : ["Ubuntu", "Chrome", "20.0.04"],
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        syncFullHistory: true,
        getMessage: async (key) => {
            try { const s2 = getStoredWAMessage(key); if (s2) return s2; } catch (e) {}
            let jid = jidNormalizedUser(key.remoteJid)
            let msg = await store.loadMessage(jid, key.id)
            return msg?.message || ""
        },
        msgRetryCounterCache,
        defaultQueryTimeoutMs: undefined,
    })

    // ==================== WHOLE_BOT_TRANSLATION ====================
    const { getLang, translate } = require("./sila/lang");
    const { applyFont } = require("./sila/font");
    const __origSendMessage = XeonBotInc.sendMessage.bind(XeonBotInc);
    XeonBotInc.sendMessage = async (jid, content, opts) => {
        try {
            const lang = getLang();
            const { getFont } = require("./sila/font");
            const curFont = getFont();
            if (content && (curFont && curFont !== "normal" || (lang && lang !== "en"))) {
                if (typeof content.text === "string" && content.text.length > 2) {
                    let t = content.text;
                    if (lang && lang !== "en") t = await translate(t, lang);
                    if (curFont && curFont !== "normal") t = applyFont(t);
                    if (t !== content.text) content = Object.assign({}, content, { text: t });
                } else if (typeof content.caption === "string" && content.caption.length > 2) {
                    let t = content.caption;
                    if (lang && lang !== "en") t = await translate(t, lang);
                    if (curFont && curFont !== "normal") t = applyFont(t);
                    if (t !== content.caption) content = Object.assign({}, content, { caption: t });
                }
            }
        } catch (e) { /* never break sending */ }
        return __origSendMessage(jid, content, opts);
    };
    // ==================== /WHOLE_BOT_TRANSLATION ====================

    store.bind(XeonBotInc.ev)
    global.WA_STORE = store

    // Message handling
    XeonBotInc.ev.on('messages.upsert', async chatUpdate => {
        try {
            for (const _m of (chatUpdate.messages || [])) { try { rememberWAMessage(_m); } catch (e) {} }
            const mek = chatUpdate.messages[0]
            if (!mek.message) return
            mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message
            if (mek.key && mek.key.remoteJid === 'status@broadcast') {
                await handleStatus(XeonBotInc, chatUpdate);
                return;
            }
            if (!XeonBotInc.public && !mek.key.fromMe && chatUpdate.type === 'notify') return
            if (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) return

            // Clear message retry cache to prevent memory bloat
            if (XeonBotInc?.msgRetryCounterCache) {
                XeonBotInc.msgRetryCounterCache.clear()
            }

            try {
                await handleMessages(XeonBotInc, chatUpdate, true)
            } catch (err) {
                console.error("Error in handleMessages:", err)
                // Only try to send error message if we have a valid chatId
                if (mek.key && mek.key.remoteJid) {
                    await XeonBotInc.sendMessage(mek.key.remoteJid, {
                        text: '❌ An error occurred while processing your message.',
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: '120363402325089913@newsletter',
                                newsletterName: 'SILA-MD-LITE',
                                serverMessageId: -1
                            }
                        }
                    }).catch(console.error);
                }
            }
        } catch (err) {
            console.error("Error in messages.upsert:", err)
        }
    })

    // Add these event handlers for better functionality
    XeonBotInc.decodeJid = (jid) => {
        if (!jid) return jid
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {}
            return decode.user && decode.server && decode.user + '@' + decode.server || jid
        } else return jid
    }

    XeonBotInc.ev.on('contacts.update', update => {
        for (let contact of update) {
            let id = XeonBotInc.decodeJid(contact.id)
            if (store && store.contacts) store.contacts[id] = { id, name: contact.notify }
        }
    })

    XeonBotInc.getName = (jid, withoutContact = false) => {
        id = XeonBotInc.decodeJid(jid)
        withoutContact = XeonBotInc.withoutContact || withoutContact
        let v
        if (id.endsWith("@g.us")) return new Promise(async (resolve) => {
            v = store.contacts[id] || {}
            if (!(v.name || v.subject)) v = XeonBotInc.groupMetadata(id) || {}
            resolve(v.name || v.subject || PhoneNumber('+' + id.replace('@s.whatsapp.net', '')).getNumber('international'))
        })
        else v = id === '0@s.whatsapp.net' ? {
            id,
            name: 'WhatsApp'
        } : id === XeonBotInc.decodeJid(XeonBotInc.user.id) ?
            XeonBotInc.user :
            (store.contacts[id] || {})
        return (withoutContact ? '' : v.name) || v.subject || v.verifiedName || PhoneNumber('+' + jid.replace('@s.whatsapp.net', '')).getNumber('international')
    }

    XeonBotInc.public = true

    XeonBotInc.serializeM = (m) => smsg(XeonBotInc, m, store)

    // Handle pairing code (request only after socket is live, with retries)
    if (pairingCode && !XeonBotInc.authState.creds.registered) {
        if (useMobile) throw new Error('Cannot use pairing code with mobile api')

        let phoneNumber = global.phoneNumber || await question(chalk.bgBlack(chalk.greenBright('Please type your WhatsApp number\nFormat: 2557xxxxxxx (without + or spaces) : ')))
        phoneNumber = String(phoneNumber).replace(/[^0-9]/g, '')

        const pn = require('awesome-phonenumber');
        if (!pn('+' + phoneNumber).isValid()) {
            console.log(chalk.red('Invalid phone number. Use full international number without + or spaces.'));
            process.exit(1);
        }

        let pairingDone = false
        XeonBotInc.ev.on('connection.update', async (u) => {
            if (pairingDone || XeonBotInc.authState.creds.registered) return
            if (!u.qr && u.connection !== 'connecting') return
            pairingDone = true
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    await delay(4000)
                    let code = await XeonBotInc.requestPairingCode(phoneNumber)
                    code = code?.match(/.{1,4}/g)?.join("-") || code
                    console.log(chalk.black(chalk.bgGreen('Your Pairing Code : ')), chalk.black(chalk.white(code)))
                    console.log(chalk.yellow('\nEnter this code in WhatsApp > Settings > Linked Devices > Link a Device'))
                    return
                } catch (error) {
                    console.error(`Pairing attempt ${attempt} failed:`, error.message)
                    await delay(5000)
                }
            }
            console.log(chalk.red('Failed to get pairing code after retries. Restarting bot...'))
            process.exit(1)
        })
    }

    // Connection handling
    XeonBotInc.ev.on('connection.update', async (s) => {
        const { connection, lastDisconnect } = s
        if (connection == "open") {
            console.log(chalk.magenta(` `))
            console.log(chalk.yellow(`🌿Connected to => ` + JSON.stringify(XeonBotInc.user, null, 2)))

            const botNumber = XeonBotInc.user.id.split(':')[0] + '@s.whatsapp.net';
            await XeonBotInc.sendMessage(botNumber, {
                text: `*━━━━━━━━━━━━━━━━━━━*
*  SILA-MD-LITE IS ONLINE*
*━━━━━━━━━━━━━━━━━━━*

🤖 Bot: SILA-MD-LITE
🕐 Time: ${new Date().toLocaleString()}
✅ Status: Connected and ready
⚡ All systems operational

📂 Use .menu for all commands
🔧 Use .help for detailed guide

*ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363402325089913@newsletter',
                        newsletterName: 'SILA-MD-LITE',
                        serverMessageId: -1
                    }
                }
            });

            await delay(1999)
            console.log(chalk.yellow(`\n\n                  ${chalk.bold.blue(`[ ${global.botname || 'SILA-MD-LITE'} ]`)}\n\n`))
            console.log(chalk.cyan(`< ================================================== >`))
            console.log(chalk.magenta(`\n${global.themeemoji || '•'} YT CHANNEL: SILATRIX22`))
            console.log(chalk.magenta(`${global.themeemoji || '•'} GITHUB: Sila-Md`))
            console.log(chalk.magenta(`${global.themeemoji || '•'} WA NUMBER: ${owner}`))
            console.log(chalk.magenta(`${global.themeemoji || '•'} CREDIT: Sir SILA`))
            console.log(chalk.green(`${global.themeemoji || '•'} 🤖 Bot Connected Successfully! ✅`))
        }
        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode
            if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
                try {
                    rmSync('./session', { recursive: true, force: true })
                } catch { }
                console.log(chalk.red('Session logged out. Cleared for fresh pairing.'))
            }
            // Always exit so the panel restarts a SINGLE clean socket
            // (in-process restarts create concurrent sockets -> Connection Closed on pairing)
            process.exit(1)
        }
    })

    XeonBotInc.ev.on('creds.update', saveCreds)

    XeonBotInc.ev.on('group-participants.update', async (update) => {
        await handleGroupParticipantUpdate(XeonBotInc, update);
    });

    XeonBotInc.ev.on('messages.upsert', async (m) => {
        if (m.messages[0].key && m.messages[0].key.remoteJid === 'status@broadcast') {
            await handleStatus(XeonBotInc, m);
        }
    });

    XeonBotInc.ev.on('status.update', async (status) => {
        await handleStatus(XeonBotInc, status);
    });

    XeonBotInc.ev.on('messages.reaction', async (status) => {
        await handleStatus(XeonBotInc, status);
    });

    return XeonBotInc
}


// Start the bot with error handling
startXeonBotInc().catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
})
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err)
})

let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(chalk.redBright(`Update ${__filename}`))
    delete require.cache[file]
    require(file)
})
