// help.js — SILA-MD-LITE help/menu (A→Z, owner kwenye OWNER pekee)
const fs = require('fs');
const path = require('path');
const settings = require('../settings');
const general = require('./general');

const OWNER_FILES = ['owner', 'sudo', 'setpp', 'update', 'pair', 'pmblocker', 'autoread', 'autostatus', 'autotyping', 'cleartmp', 'clearsession', 'clear', 'ban', 'unban', 'mode', 'misc', 'bot'];
const CATS = [
    ['AI', ['ai', 'gpt', 'gemini', 'deepseek', 'blackbox', 'glm', 'talkai', 'notegot', 'aiw3', 'chatbot', 'imagine', 'sora', 'silaimg', 'simage']],
    ['DOWNLOAD', ['play', 'song', 'video', 'tiktok', 'instagram', 'igs', 'facebook', 'spotify', 'apk', 'webzip', 'gif', 'ytmp', 'fb', 'twitter']],
    ['IMAGES', ['sticker', 'attp', 'wasted', 'meme', 'remini', 'removebg', 'blur', 'crop', 'telegram', 'take', 'textmaker', 'emojimix']],
    ['TOOLS', ['tts', 'translate', 'url', 'ss', 'vv', 'viewonce', 'weather', 'news', 'font', 'setlang', 'delete', 'lyrics', 'character', 'anime', 'github']],
    ['FUN', ['joke', 'quote', 'fact', 'compliment', 'insult', 'simp', 'stupid', 'flirt', 'shayari', 'roseday', 'goodnight', 'eightball', 'dare', 'truth', 'trivia', 'hangman', 'pies', 'ship']],
    ['GROUP', ['groupinfo', 'groupmanage', 'kick', 'promote', 'demote', 'mute', 'unmute', 'welcome', 'goodbye', 'antilink', 'antibadword', 'antitag', 'antisticker', 'antimedia', 'anticall', 'warn', 'warnings', 'tagall', 'tagnotadmin', 'hidetag', 'tag', 'staff', 'resetlink', 'topmembers', 'mention', 'antidelete']],
    ['GENERAL', ['menu', 'menu2', 'help', 'ping', 'alive', 'pp', 'getimg', 'reshare', 'jid']],
];

function buildMenu() {
    const files = fs.readdirSync(path.join(__dirname)).filter(f => f.endsWith('.js') && !['help.js', 'aihelpers.js', 'general.js'].includes(f));
    const result = {}; const seen = new Set();
    const add = (cat, name) => { if (seen.has(name)) return; seen.add(name); (result[cat] = result[cat] || []).push(name); };
    for (const c of general.COMMANDS) add(c.cat, c.name);
    for (const f of files) {
        const name = f.replace('.js', '').toLowerCase();
        if (OWNER_FILES.includes(name)) { add('OWNER', name); continue; }
        let placed = false;
        for (const [cat, keys] of CATS) if (keys.some(k => name === k || name.includes(k) || k.includes(name))) { add(cat, name); placed = true; break; }
        if (!placed) add('EXTRA', name);
    }
    for (const o of ['mode', 'autostatus', 'antidelete', 'cleartmp', 'setpp', 'clearsession', 'areact', 'autoreact', 'autotyping', 'autoread', 'pmblocker', 'sudo', 'ban', 'unban', 'broadcast', 'bc', 'block', 'unblock', 'join', 'leave']) add('OWNER', o);
    const sorted = {};
    for (const cat of Object.keys(result).sort()) sorted[cat] = result[cat].sort();
    return { sorted, total: seen.size };
}

async function helpCommand(sock, chatId, message, pushname, config) {
    const prefix = config && config.PREFIX ? config.PREFIX : '.';
    const mode = settings.mode || 'PUBLIC';
    const version = settings.version || '3.0.0';
    const { sorted, total } = buildMenu();

    let out = '';
    out += '*╭━━━〔 🐢 SILA-MD-LITE 🐢 〕━━━┈⊷*\n';
    out += '*┃🐢╭──────────────────*\n';
    out += `*┃🐢│ USER :❯ ${pushname || 'User'}*\n`;
    out += `*┃🐢│ MODE :❯ ${mode}*\n`;
    out += `*┃🐢│ PREFIX :❯ ${prefix}*\n`;
    out += `*┃🐢│ VERSION :❯ ${version}*\n`;
    out += `*┃🐢│ ALL CMD :❯ ${total}*\n`;
    out += '*┃🐢╰──────────────────*\n';
    out += '*╰━━━━━━━━━━━━━━━┈⊷*\n\n';

    for (const cat of Object.keys(sorted)) {
        const names = sorted[cat];
        out += `*╭━━〔 🐢 ${cat} COMMANDS 🐢 〕━━┈⊷*\n`;
        for (let i = 0; i < names.length; i++) {
            out += `*┃🐢│ • ${names[i].toUpperCase()}*\n`;
        }
        out += '*╰━━━━━━━━━━━━━━━┈⊷*\n\n';
    }
    out += '> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*';

    await sock.sendMessage(chatId, {
        image: { url: 'https://i.ibb.co/vx7cVyxf/SILA-MD-LITE.jpg' },
        caption: out
    }, { quoted: message });
}

module.exports = helpCommand;
