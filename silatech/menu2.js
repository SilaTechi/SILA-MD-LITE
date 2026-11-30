// menu2.js — SILA-MD-LITE menu ya AUTO-LOAD (A→Z, owner kwenye category yake pekee)
const fs = require('fs');
const path = require('path');
const settings = require('../settings');
const general = require('./general');

// files za OWNER pekee (hazichanganyiki na categories nyingine)
const OWNER_FILES = ['owner', 'sudo', 'setpp', 'update', 'pair', 'pmblocker', 'autoread', 'autostatus', 'autotyping', 'cleartmp', 'clearsession', 'clear', 'ban', 'unban', 'mode', 'misc', 'bot', 'getcase', 'listcase', 'repo', 'script', 'restart', 'shutdown', 'pingx'];

// keyword → category za file commands
const CATS = [
    ['AI', ['ai', 'gpt', 'gemini', 'deepseek', 'blackbox', 'glm', 'talkai', 'notegot', 'aiw3', 'chatbot', 'imagine', 'sora', 'silaimg', 'simage']],
    ['DOWNLOAD', ['play', 'song', 'video', 'tiktok', 'instagram', 'igs', 'facebook', 'spotify', 'apk', 'webzip', 'gif', 'ytmp', 'media', 'fb', 'twitter', 'pinterest', 'gdrive', 'terabox']],
    ['IMAGES', ['sticker', 'attp', 'wasted', 'meme', 'remini', 'removebg', 'blur', 'crop', 'telegram', 'take', 'textmaker', 'emojimix']],
    ['TOOLS', ['tts', 'translate', 'url', 'ss', 'vv', 'viewonce', 'weather', 'news', 'font', 'setlang', 'delete', 'del', 'lyrics', 'character', 'anime', 'github', 'github2']],
    ['FUN', ['joke', 'quote', 'fact', 'compliment', 'insult', 'simp', 'stupid', 'flirt', 'shayari', 'roseday', 'goodnight', 'eightball', 'dare', 'truth', 'trivia', 'hangman', 'pies', 'ship']],
    ['GROUP', ['groupinfo', 'groupmanage', 'kick', 'promote', 'demote', 'mute', 'unmute', 'welcome', 'goodbye', 'antilink', 'antibadword', 'antitag', 'antisticker', 'antimedia', 'anticall', 'warn', 'warnings', 'tagall', 'tagnotadmin', 'hidetag', 'tag', 'staff', 'resetlink', 'topmembers', 'mention', 'antidelete']],
    ['GENERAL', ['menu', 'menu2', 'help', 'ping', 'alive', 'owner', 'pp', 'getimg', 'reshare', 'jid']],
];

function buildMenu() {
    const dir = path.join(__dirname);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'menu2.js' && f !== 'aihelpers.js' && f !== 'general.js');
    const result = {};
    const seen = new Set();

    const add = (cat, name) => {
        if (seen.has(name)) return;
        seen.add(name);
        (result[cat] = result[cat] || []).push(name);
    };

    // extra commands kutoka general.js registry (categories zake)
    for (const c of general.COMMANDS) add(c.cat, c.name);

    // file commands
    for (const f of files) {
        const name = f.replace('.js', '').toLowerCase();
        if (OWNER_FILES.includes(name)) { add('OWNER', name); continue; }
        let placed = false;
        for (const [cat, keys] of CATS) {
            if (keys.some(k => name === k || name.includes(k) || k.includes(name))) { add(cat, name); placed = true; break; }
        }
        if (!placed) add('EXTRA', name);
    }

    // OWNER commands za main.js (zinazoitwa ndani ya switch) — hakikisha zote zipo OWNER
    for (const o of ['mode', 'autostatus', 'antidelete', 'cleartmp', 'setpp', 'clearsession', 'areact', 'autoreact', 'autotyping', 'autoread', 'pmblocker', 'sudo', 'ban', 'unban', 'block', 'unblock', 'broadcast', 'bc', 'join', 'leave', 'restart', 'shutdown', 'getpp', 'fullpp', 'setprefix', 'setname', 'setstatus', 'blockcmd', 'unblockcmd', 'listblocked']) add('OWNER', o);

    // panga: categories A→Z, commands A→Z ndani ya kila category
    const sorted = {};
    for (const cat of Object.keys(result).sort()) sorted[cat] = result[cat].sort();

    // .menu/.help n.k. ni GENERAL — hakikisha zipo
    for (const g of ['menu', 'help', 'ping', 'alive']) if (!seen.has(g)) { (sorted.GENERAL = sorted.GENERAL || []).push(g); sorted.GENERAL.sort(); }

    const total = [...seen].length;
    return { sorted, total };
}

async function menu2Command(sock, chatId, message, pushname, config) {
    try {
        const prefix = config && config.PREFIX ? config.PREFIX : '.';
        const { sorted, total } = buildMenu();
        const mode = (settings.mode || 'public').toUpperCase();

        let out = '';
        out += '┌─「 ✦ SILA-MD-LITE — ALL COMMANDS ✦ 」─┐\n';
        out += '│\n';
        out += `│  👤 USER.......: ${pushname || 'User'}\n`;
        out += `│  🧮 TOTAL CMDS.: *${total}* (auto-loaded)\n`;
        out += `│  🗂️ CATEGORIES.: *${Object.keys(sorted).length}*\n`;
        out += `│  🔑 PREFIX.....: ${prefix}\n`;
        out += `│  🌐 MODE.......: ${mode}\n`;
        out += `│  📅 DATE.......: ${new Date().toLocaleDateString('en-GB')}\n`;
        out += '│\n';

        for (const cat of Object.keys(sorted)) {
            const names = sorted[cat];
            out += `├─「 📦 *${cat}* — ${names.length} 」\n`;
            for (let i = 0; i < names.length; i++) {
                out += `│  ${String(i + 1).padStart(2, '0')}. ${prefix}${names[i]}\n`;
            }
            out += '│\n';
        }
        out += '└─「 > *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ* 」─┘';

        await sock.sendMessage(chatId, {
            image: { url: 'https://i.ibb.co/vx7cVyxf/SILA-MD-LITE.jpg' },
            caption: out
        }, { quoted: message });
    } catch (e) {
        console.error('menu2 error:', e.message);
        await sock.sendMessage(chatId, { text: '❌ Menu2 error: ' + e.message });
    }
}

module.exports = menu2Command;
