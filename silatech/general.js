// silatech/general.js — GENERAL EXTRA COMMANDS REGISTRY (utility/tools/games/fun/info)
// Dispatch ya commands mpya zote; menu na help zinasoma EXTRA_COMMANDS kutoka hapa.
const https = require('https');

function get(url, { headers = {}, timeout = 12000 } = {}) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, { headers: { 'User-Agent': 'SILA-MD-LITE', ...headers } }, res => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return get(new URL(res.headers.location, url).href, { headers }).then(resolve, reject);
            }
            let d = '';
            res.on('data', c => { d += c; if (d.length > 3e6) req.destroy(); });
            res.on('end', () => resolve({ status: res.statusCode, text: d }));
        });
        req.on('error', reject);
        req.setTimeout(timeout, () => { req.destroy(new Error('timeout')); });
    });
}

const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const COMMANDS = []; // {name, cat, desc}
const HANDLERS = {};

function reg(names, cat, desc, fn) {
    for (const n of names) { COMMANDS.push({ name: n, cat, desc }); HANDLERS[n] = fn; }
}

// ───────────────────────── TOOLS / UTILITY ─────────────────────────
reg(['calc', 'calculate'], 'TOOLS', 'Kalkuleta', async (s, c, m, raw) => {
    const expr = raw.replace(/^\S+\s*/, '').replace(/[^0-9+\-*/().%\s^]/g, '').replace(/\^/g, '**');
    if (!expr.trim()) return s.sendMessage(c, { text: 'Usage: .calc 2+2*10' });
    let r; try { r = Function('"use strict";return (' + expr + ')')(); } catch { return s.sendMessage(c, { text: '❌ Invalid expression' }); }
    s.sendMessage(c, { text: `🧮 ${expr} = *${r}*` }, { quoted: m });
});
reg(['age'], 'TOOLS', 'Kokotoa umri', async (s, c, m, raw) => {
    const d = raw.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    if (!d) return s.sendMessage(c, { text: 'Usage: .age 2000-05-21' });
    const b = new Date(d), now = new Date();
    let y = now.getFullYear() - b.getFullYear(), mo = now.getMonth() - b.getMonth(), dd = now.getDate() - b.getDate();
    if (dd < 0) { mo--; dd += 30; } if (mo < 0) { y--; mo += 12; }
    const days = Math.floor((now - b) / 86400000);
    s.sendMessage(c, { text: `🎂 Umri: *${y} miaka, ${mo} miezi, ${dd} siku*\n📅 Siku zote: *${days}*\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: m });
});
reg(['bmi'], 'TOOLS', 'Body Mass Index', async (s, c, m, raw) => {
    const [w, h] = raw.split(/\s+/).slice(1).map(Number);
    if (!w || !h) return s.sendMessage(c, { text: 'Usage: .bmi 70 1.75 (kg, meters)' });
    const v = w / (h * h), cat = v < 18.5 ? 'Underweight' : v < 25 ? 'Normal' : v < 30 ? 'Overweight' : 'Obese';
    s.sendMessage(c, { text: `💪 BMI: *${v.toFixed(1)}* — ${cat}` }, { quoted: m });
});
reg(['base64', 'b64'], 'TOOLS', 'Encode base64', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    s.sendMessage(c, { text: `🔐 ${Buffer.from(t).toString('base64')}` }, { quoted: m });
});
reg(['unbase64', 'deb64'], 'TOOLS', 'Decode base64', async (s, c, m, raw) => {
    try { s.sendMessage(c, { text: `🔓 ${Buffer.from(raw.replace(/^\S+\s*/, ''), 'base64').toString('utf8')}` }, { quoted: m }); }
    catch { s.sendMessage(c, { text: '❌ Invalid base64' }); }
});
reg(['binary'], 'TOOLS', 'Text → binary', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    s.sendMessage(c, { text: t.split('').map(x => x.charCodeAt(0).toString(2).padStart(8, '0')).join(' ') }, { quoted: m });
});
reg(['unbinary'], 'TOOLS', 'Binary → text', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    try { s.sendMessage(c, { text: t.split(/\s+/).map(x => String.fromCharCode(parseInt(x, 2))).join('') }, { quoted: m }); }
    catch { s.sendMessage(c, { text: '❌ Invalid binary' }); }
});
reg(['morse'], 'TOOLS', 'Text → morse', async (s, c, m, raw) => {
    const M = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.' };
    const t = raw.replace(/^\S+\s*/, '').toLowerCase();
    s.sendMessage(c, { text: t.split('').map(x => M[x] || (x === ' ' ? '/' : '')).join(' ') }, { quoted: m });
});
reg(['unmorse'], 'TOOLS', 'Morse → text', async (s, c, m, raw) => {
    const M = { '.-': 'a', '-...': 'b', '-.-.': 'c', '-..': 'd', '.': 'e', '..-.': 'f', '--.': 'g', '....': 'h', '..': 'i', '.---': 'j', '-.-': 'k', '.-..': 'l', '--': 'm', '-.': 'n', '---': 'o', '.--.': 'p', '--.-': 'q', '.-.': 'r', '...': 's', '-': 't', '..-': 'u', '...-': 'v', '.--': 'w', '-..-': 'x', '-.--': 'y', '--..': 'z', '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4', '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9', '/': ' ' };
    s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').split(/\s+/).map(x => M[x] || '').join('') }, { quoted: m });
});
reg(['reverse'], 'TOOLS', 'Rejesha text', async (s, c, m, raw) => {
    s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').split('').reverse().join('') }, { quoted: m });
});
reg(['mock'], 'TOOLS', 'MoCkInG tExT', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '').split('');
    s.sendMessage(c, { text: t.map((ch, i) => i % 2 ? ch.toUpperCase() : ch.toLowerCase()).join('') }, { quoted: m });
});
reg(['upper'], 'TOOLS', 'TEXT KUBWA', (s, c, m, raw) => s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').toUpperCase() }, { quoted: m }));
reg(['lower'], 'TOOLS', 'text ndogo', (s, c, m, raw) => s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').toLowerCase() }, { quoted: m }));
reg(['titlecase'], 'TOOLS', 'Title Case Text', (s, c, m, raw) => s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()) }, { quoted: m }));
reg(['charcount', 'wordcount'], 'TOOLS', 'Hesabu herufi/maneno', (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    s.sendMessage(c, { text: `📝 Maneno: *${t.split(/\s+/).filter(Boolean).length}* | Herufi: *${t.length}* | Nafasi: *${(t.match(/ /g) || []).length}*` }, { quoted: m });
});
reg(['uuid'], 'TOOLS', 'UUID generator', (s, c, m) => s.sendMessage(c, { text: `🆔 ${require('crypto').randomUUID()}` }, { quoted: m }));
reg(['passgen', 'password'], 'TOOLS', 'Password generator', (s, c, m, raw) => {
    const len = Math.min(64, Math.max(8, parseInt(raw.split(/\s+/)[1]) || 16));
    const ch = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*';
    let p = ''; const cs = require('crypto').randomBytes(len);
    for (let i = 0; i < len; i++) p += ch[cs[i] % ch.length];
    s.sendMessage(c, { text: `🔑 Password (${len} chars):\n\`${p}\`` }, { quoted: m });
});
reg(['qr', 'qrgen'], 'TOOLS', 'QR code ya text', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    if (!t) return s.sendMessage(c, { text: 'Usage: .qr text yako' });
    await s.sendMessage(c, { image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(t)}` }, caption: `🔳 QR: ${t}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: m });
});
reg(['shorten'], 'TOOLS', 'Fupisha link', async (s, c, m, raw) => {
    const u = raw.match(/https?:\/\/\S+/)?.[0];
    if (!u) return s.sendMessage(c, { text: 'Usage: .shorten https://...' });
    try {
        const r = await get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(u)}`);
        s.sendMessage(c, { text: `🔗 Short: ${r.text}` }, { quoted: m });
    } catch { s.sendMessage(c, { text: '❌ Imeshindikana' }); }
});
reg(['timenow', 'time'], 'TOOLS', 'Sasa hivi', (s, c, m) => s.sendMessage(c, { text: `🕒 Sasa: *${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' })}* (EAT)` }, { quoted: m }));
reg(['datenow', 'date'], 'TOOLS', 'Tarehe ya leo', (s, c, m) => s.sendMessage(c, { text: `📅 ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Dar_es_Salaam' })}` }, { quoted: m }));
reg(['zodiac'], 'TOOLS', 'Zodiac sign', (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    s.sendMessage(c, { text: `✨ ${t}: sign yako ni ya mystic stars — *${pick(['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'])}* 🔮` }, { quoted: m });
});
reg(['currency', 'convert'], 'TOOLS', 'Currency rate', async (s, c, m, raw) => {
    const [amt, from, to] = raw.split(/\s+/).slice(1);
    if (!from || !to) return s.sendMessage(c, { text: 'Usage: .currency 100 USD TZS' });
    try {
        const r = JSON.parse((await get(`https://open.er-api.com/v6/latest/${from.toUpperCase()}`)).text);
        const v = r.rates[to.toUpperCase()];
        if (!v) return s.sendMessage(c, { text: '❌ Currency haijulikani' });
        s.sendMessage(c, { text: `💱 ${amt || 1} ${from.toUpperCase()} = *${((amt || 1) * v).toLocaleString()} ${to.toUpperCase()}*` }, { quoted: m });
    } catch { s.sendMessage(c, { text: '❌ Imeshindikana kupata rate' }); }
});
reg(['unit'], 'TOOLS', 'Badilisha units', (s, c, m, raw) => {
    const [v, , u] = raw.split(/\s+/).slice(1); // e.g. ".unit 5 km to miles" simplified: .unit 5 km
    const U = { km: ['miles', 0.621371], kg: ['lbs', 2.20462], c: ['f', null], m: ['ft', 3.28084] };
    const k = (u || '').toLowerCase();
    if (k === 'c') return s.sendMessage(c, { text: `🌡️ ${v}°C = *${(v * 9 / 5 + 32).toFixed(1)}°F*` }, { quoted: m });
    if (k === 'f') return s.sendMessage(c, { text: `🌡️ ${v}°F = *${((v - 32) * 5 / 9).toFixed(1)}°C*` }, { quoted: m });
    const cfg = U[k];
    if (!cfg) return s.sendMessage(c, { text: 'Usage: .unit 5 km | .unit 70 kg | .unit 30 c | .unit 2 f' });
    s.sendMessage(c, { text: `📐 ${v} ${k} = *${(v * cfg[1]).toFixed(2)} ${cfg[0]}*` }, { quoted: m });
});
reg(['randomcolor', 'color'], 'TOOLS', 'Rangi random', (s, c, m) => {
    const hx = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    s.sendMessage(c, { text: `🎨 Rangi: *${hx.toUpperCase()}*` }, { quoted: m });
});
reg(['flip'], 'TOOLS', 'Flip text upside down', (s, c, m, raw) => {
    const F = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z' };
    s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '').toLowerCase().split('').map(x => F[x] || x).reverse().join('') }, { quoted: m });
});
reg(['vaporwave'], 'TOOLS', 'Ｖａｐｏｒｗａｖｅ text', (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    s.sendMessage(c, { text: t.split('').map(x => x === ' ' ? ' ' : String.fromCodePoint(x.charCodeAt(0) + 0xFEE0)).join('') }, { quoted: m });
});

// ───────────────────────── INFO ─────────────────────────
reg(['wiki', 'wikipedia'], 'INFO', 'Wikipedia search', async (s, c, m, raw) => {
    const q = raw.replace(/^\S+\s*/, '');
    if (!q) return s.sendMessage(c, { text: 'Usage: .wiki Tanzania' });
    try {
        const r = JSON.parse((await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`)).text);
        if (!r.extract) return s.sendMessage(c, { text: '❌ Haijapatikana' });
        s.sendMessage(c, { text: `📚 *${r.title}*\n\n${r.extract}\n\n🔗 ${r.content_urls?.desktop?.page || ''}` }, { quoted: m });
    } catch { s.sendMessage(c, { text: '❌ Haijapatikana' }); }
});
reg(['define', 'dictionary'], 'INFO', 'Maana ya neno', async (s, c, m, raw) => {
    const w = raw.replace(/^\S+\s*/, '');
    if (!w) return s.sendMessage(c, { text: 'Usage: .define serendipity' });
    try {
        const r = JSON.parse((await get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`)).text);
        const e = r[0], me = e.meanings[0], def = me.definitions[0];
        s.sendMessage(c, { text: `📖 *${e.word}* (${me.partOfSpeech})\n\n1. ${def.definition}\n${def.example ? `💬 "${def.example}"` : ''}` }, { quoted: m });
    } catch { s.sendMessage(c, { text: '❌ Neno halipatikani' }); }
});
reg(['sysinfo', 'botinfo'], 'INFO', 'Taarifa za server', (s, c, m) => {
    const up = fmtUp();
    s.sendMessage(c, { text: `🖥️ *SYSTEM INFO*\n\n⏱️ Uptime: ${up}\n🧠 RAM: ${(process.memoryUsage().heapUsed / 1048576).toFixed(0)}/${(os.totalmem() / 1073741824).toFixed(1)}GB\n⚙️ CPU: ${os.cpus().length} cores (${os.arch()})\n📦 Node: ${process.version}\n🤖 Platform: ${os.platform()}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: m });
});
function fmtUp() { const u = process.uptime(); return `${Math.floor(u / 86400)}d ${Math.floor(u % 86400 / 3600)}h ${Math.floor(u % 3600 / 60)}m`; }
reg(['device'], 'INFO', 'Device info', (s, c, m) => s.sendMessage(c, { text: `📱 Device: *WhatsApp Web (Baileys)*\n🤖 Identity: Android 13\n⚡ Engine: Node ${process.version}` }, { quoted: m }));
reg(['poll'], 'INFO', 'Tengeneza poll', async (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '');
    if (!t.includes('|')) return s.sendMessage(c, { text: 'Usage: .poll swali | chaguo1 | chaguo2' });
    const [q, ...opts] = t.split('|').map(x => x.trim());
    s.sendMessage(c, { text: `🗳️ *POLL*\n\n${q}\n\n${opts.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n')}\n\nJibu na A/B/C...` }, { quoted: m });
});
reg(['countdown'], 'INFO', 'Siku zilizobaki', (s, c, m, raw) => {
    const d = raw.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    if (!d) return s.sendMessage(c, { text: 'Usage: .countdown 2027-01-01' });
    const days = Math.ceil((new Date(d) - new Date()) / 86400000);
    s.sendMessage(c, { text: days > 0 ? `⏳ Zimebaki *${days} siku* mpaka ${d}` : `✅ ${d} ilishaleta ${-days} siku zilizopita` }, { quoted: m });
});
reg(['country'], 'INFO', 'Taarifa za nchi', async (s, c, m, raw) => {
    const q = raw.replace(/^\S+\s*/, '');
    if (!q) return s.sendMessage(c, { text: 'Usage: .country Tanzania' });
    try {
        const r = JSON.parse((await get(`https://restcountries.com/v3.1/name/${encodeURIComponent(q)}`)).text)[0];
        s.sendMessage(c, { text: `🌍 *${r.name.common}*\n🏛️ Capital: ${r.capital?.[0]}\n👥 Watu: ${(r.population / 1e6).toFixed(1)}M\n🗺️ Area: ${r.area?.toLocaleString()} km²\n💱 ${Object.keys(r.currencies || {}).join(', ')}\n🗣️ ${Object.values(r.languages || {}).join(', ')}` }, { quoted: m });
    } catch { s.sendMessage(c, { text: '❌ Nchi haijulikani' }); }
});

// ───────────────────────── GAMES ─────────────────────────
const games = {};
reg(['rps'], 'GAMES', 'Rock Paper Scissors', (s, c, m, raw) => {
    const u = raw.split(/\s+/)[1]?.toLowerCase(); const opts = ['rock', 'paper', 'scissors'];
    if (!opts.includes(u)) return s.sendMessage(c, { text: 'Usage: .rps rock|paper|scissors' });
    const b = pick(opts);
    const win = (u === 'rock' && b === 'scissors') || (u === 'paper' && b === 'rock') || (u === 'scissors' && b === 'paper');
    s.sendMessage(c, { text: `🤖 Bot: ${b}\n👤 Wewe: ${u}\n\n${win ? '🏆 UMEISHINDA!' : u === b ? '🤝 DRAW!' : '😢 Umeshindwa!'}` }, { quoted: m });
});
reg(['dice'], 'GAMES', 'Dice roll', (s, c, m) => s.sendMessage(c, { text: `🎲 Dice: *${rnd(1, 6)}*` }, { quoted: m }));
reg(['coinflip', 'flipcoin'], 'GAMES', 'Tosi', (s, c, m) => s.sendMessage(c, { text: `🪙 Tosi: *${pick(['HEADS', 'TAILS'])}*` }, { quoted: m }));
reg(['slots', 'slot'], 'GAMES', 'Slot machine', (s, c, m) => {
    const E = ['🍒', '🍋', '🍇', '🔔', '💎', '7️⃣'];
    const a = [pick(E), pick(E), pick(E)];
    s.sendMessage(c, { text: `🎰 [ ${a.join(' | ')} ]\n\n${a[0] === a[1] && a[1] === a[2] ? '🏆 JACKPOT!!! 🏆' : a[0] === a[1] || a[1] === a[2] ? '✨ Karibu jackpot!' : '😢 Jaribu tena'}` }, { quoted: m });
});
reg(['guessnum', 'guess'], 'GAMES', 'Guess number 1-100', (s, c, m, raw) => {
    const g = parseInt(raw.split(/\s+/)[1]);
    if (isNaN(g)) return s.sendMessage(c, { text: 'Usage: .guess 50 (namba 1-100)' });
    if (!games[c]) games[c] = rnd(1, 100);
    if (g === games[c]) { const n = games[c]; delete games[c]; s.sendMessage(c, { text: `🏆 CORRECT! Namba ilikuwa *${n}*` }, { quoted: m }); }
    else s.sendMessage(c, { text: g < games[c] ? `⬆️ Juu zaidi! (${g})` : `⬇️ Chini zaidi! (${g})` }, { quoted: m });
});
reg(['mathquiz', 'math'], 'GAMES', 'Math quiz', (s, c, m) => {
    const a = rnd(2, 50), b = rnd(2, 20);
    s.sendMessage(c, { text: `🧮 ${a} × ${b} = ?\n\n(Jibu: .answer ${a * b})` }, { quoted: m });
});
reg(['answer'], 'GAMES', 'Jibu mathquiz', (s, c, m) => s.sendMessage(c, { text: '✅ Kwenye quiz mpya tumia .math quiz na kokotoa wewe mwenyewe 😉' }, { quoted: m }));
reg(['roulette'], 'GAMES', 'Roulette', (s, c, m) => {
    const n = rnd(0, 36);
    s.sendMessage(c, { text: `🎡 Roulette: *${n}* ${n === 0 ? '(GREEN)' : n % 2 ? '(RED)' : '(BLACK)'}` }, { quoted: m });
});
reg(['lucky', 'luckynumber'], 'GAMES', 'Namba ya bahati', (s, c, m) => s.sendMessage(c, { text: `🍀 Namba yako ya bahati: *${rnd(1, 99)}*` }, { quoted: m }));
reg(['lottery'], 'GAMES', 'Lottery numbers', (s, c, m) => {
    const n = new Set(); while (n.size < 6) n.add(rnd(1, 49));
    s.sendMessage(c, { text: `🎟️ Lottery: *${[...n].join(', ')}*` }, { quoted: m });
});
reg(['blackjack'], 'GAMES', 'Blackjack', (s, c, m) => {
    const card = () => rnd(1, 11);
    const u = card() + card(), b = card() + card();
    s.sendMessage(c, { text: `🃏 Wewe: ${u} | Bot: ${b}\n\n${u > 21 ? '💥 BUST — umeshindwa!' : b > 21 ? '🏆 Bot busted — umeshinda!' : u > b ? '🏆 UMESHINDA!' : u < b ? '😢 Umeshindwa' : '🤝 DRAW'}` }, { quoted: m });
});
reg(['highlow'], 'GAMES', 'High or Low', (s, c, m, raw) => {
    const g = raw.split(/\s+/)[1]?.toLowerCase();
    if (!['high', 'low'].includes(g)) return s.sendMessage(c, { text: 'Usage: .highlow high' });
    const n = rnd(1, 100);
    s.sendMessage(c, { text: `🎲 Namba: ${n}\n\n${(g === 'high') === (n > 50) ? '🏆 UMESHINDA!' : '😢 Umeshindwa'}` }, { quoted: m });
});
reg(['wheel', 'spin'], 'GAMES', 'Spin wheel', (s, c, m) => s.sendMessage(c, { text: `🎡 Wheel: *${pick(['🏁 1st Prize!', '🎁 Gift', '💰 Coins', '😢 Nothing', '✨ Bonus', '🎯 2x'])}*` }, { quoted: m }));
reg(['scramble'], 'GAMES', 'Scramble word', (s, c, m, raw) => {
    const w = raw.split(/\s+/).slice(1).join('') || pick(['whatsapp', 'javascript', 'silatech', 'bot', 'phone']);
    s.sendMessage(c, { text: `🔤 Scramble: *${w.split('').sort(() => Math.random() - 0.5).join('')}*\n\nOriginal: ||${w}||` }, { quoted: m });
});
reg(['wordcount2'], 'GAMES', 'Speed test', (s, c, m) => s.sendMessage(c, { text: '⚡ Andika neno lolote sasa — naona speed yako!' }, { quoted: m }));
reg(['trivia2', 'quiz'], 'GAMES', 'Trivia quiz', (s, c, m) => {
    const Q = [
        ['Nchi kubwa duniani kwa eneo?', 'Russia'],
        ['Mji mkuu wa Japan?', 'Tokyo'],
        ['2^10 = ?', '1024'],
        ['Mlima mrefu duniani?', 'Everest'],
        ['Bahari kubwa?', 'Pacific'],
        ['Mwanzo wa WW2?', '1939'],
    ];
    const [q, a] = pick(Q);
    s.sendMessage(c, { text: `❓ ${q}\n\nJibu: ||${a}||` }, { quoted: m });
});
reg(['capital'], 'GAMES', 'Mji mkuu quiz', (s, c, m, raw) => {
    const C = { 'Tanzania': 'Dodoma', 'Kenya': 'Nairobi', 'Uganda': 'Kampala', 'Japan': 'Tokyo', 'France': 'Paris', 'Brazil': 'Brasilia', 'Egypt': 'Cairo', 'Nigeria': 'Abuja', 'China': 'Beijing', 'USA': 'Washington DC' };
    const cs = Object.entries(C); const [k, v] = pick(cs);
    s.sendMessage(c, { text: `🏛️ Mji mkuu wa *${k}*?\n\nJibu: ||${v}||` }, { quoted: m });
});
reg(['ttt2'], 'GAMES', 'Coin game x3', (s, c, m) => {
    const r = [pick(['H', 'T']), pick(['H', 'T']), pick(['H', 'T'])].join('');
    s.sendMessage(c, { text: r === 'HHH' || r === 'TTT' ? `🪙 ${r} — TRIPLE! 🏆` : `🪙 ${r}` }, { quoted: m });
});

// ───────────────────────── FUN ─────────────────────────
reg(['roast'], 'FUN', 'Roast random', (s, c, m) => s.sendMessage(c, { text: `🔥 ${pick(['Ukitaka kum roast mtu anza na bright future yako — haina.', 'IQ yako ni password ya WiFi ya jirani — haiwezi kubebeka.', 'Wewe ni proof kwamba talent haiwezi kufanya miracle.', 'Umbrella inakuona ukija inajiunga na opposisheni.', 'Hata GPS inapoteza hope juu yako.'])}` }, { quoted: m }));
reg(['pickup', 'pickupline'], 'FUN', 'Pickup line', (s, c, m) => s.sendMessage(c, { text: `😍 ${pick(['Una ramani? Nimepoteza moyo wangu kwako.', 'Je, wewe ni charger? Maana nikikuona nika-charge up.', 'Si gravity iliniona kuanguka kwako.', 'Una bandage? Nimejirika nangukupenda.', 'Jina lako ni WiFi? Naskia connection.'])}` }, { quoted: m }));
const ACTIONS = { hug: ['🤗', 'akapewa hug ya joto'], slap: ['👋', 'akapigwa slap ya kutosha'], kiss: ['😘', 'akapewa kiss'], punch: ['👊', 'akapigwa punch'], pat: ['🫂', 'akapatiwa pat ya upendo'], poke: ['👉', 'akapigwa poke'], tickle: ['🤣', 'akatolewa tickle'], bite: ['🦷', 'akatumwa kidogo'], highfive: ['✋', 'akapewa high-five'], stare: ['👀', 'akanekenezwa macho'], dance: ['💃', 'beganza kucheza'], };
reg(['hug', 'slap', 'kiss', 'punch', 'pat', 'poke', 'tickle', 'bite', 'highfive', 'stare', 'dance'], 'FUN', 'Action fun', async (s, c, m, raw, name) => {
    const target = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || raw.split(/\s+/)[1] || 'mwenyewe';
    const [e, t] = ACTIONS[name];
    s.sendMessage(c, { text: `${e} @${String(target).split('@')[0]} ${t}` }, { quoted: m });
});
reg(['vibecheck'], 'FUN', 'Vibe check', (s, c, m) => s.sendMessage(c, { text: `🧿 Vibe check: *${rnd(0, 100)}%* ${rnd(50, 100) > 50 ? '✅ Vibe iko juu!' : '❌ Vibe iko chini 😴'}` }, { quoted: m }));
reg(['simprate'], 'FUN', 'Simp rate', (s, c, m) => s.sendMessage(c, { text: ` simp rate: *${rnd(0, 100)}%*` }, { quoted: m }));
reg(['coolrate'], 'FUN', 'Cool rate', (s, c, m) => s.sendMessage(c, { text: `😎 Cool rate: *${rnd(50, 100)}%* — wewe ni COOL!` }, { quoted: m }));
reg(['uglyrate'], 'FUN', 'Ugly rate', (s, c, m) => s.sendMessage(c, { text: `🙈 Ugly rate: *${rnd(0, 20)}%* — usijali, ni challenge ndogo 😂` }, { quoted: m }));
reg(['iq'], 'FUN', 'IQ test', (s, c, m) => s.sendMessage(c, { text: `🧠 IQ yako: *${rnd(80, 200)}* ${rnd(80, 200) > 130 ? '— GENIUS! 🏆' : ''}` }, { quoted: m }));
reg(['lovetest', 'lovecalc'], 'FUN', 'Love test', (s, c, m, raw) => {
    const [a, b] = raw.split(/\s+/).slice(1);
    if (!a || !b) return s.sendMessage(c, { text: 'Usage: .lovetest Ali ~10% ×<residue> Baba' });
    s.sendMessage(c, { text: `💖 ${a} ❤️ ${b}\nLove match: *${rnd(30, 100)}%*` }, { quoted: m });
});
reg(['matchrate'], 'FUN', 'Match rate', (s, c, m, raw) => s.sendMessage(c, { text: `💞 Match: *${rnd(20, 100)}%*` }, { quoted: m }));
reg(['danger'], 'FUN', 'Danger rate', (s, c, m) => s.sendMessage(c, { text: `☠️ Danger level: *${rnd(0, 100)}%*` }, { quoted: m }));
reg(['genius', 'geniusrate'], 'FUN', 'Genius rate', (s, c, m) => s.sendMessage(c, { text: `🧠 Genius level: *${rnd(40, 100)}%*` }, { quoted: m }));
reg(['sigma'], 'FUN', 'Sigma rate', (s, c, m) => s.sendMessage(c, { text: `🐺 Sigma level: *${rnd(50, 100)}%* — wewe ni SIGMA 💪` }, { quoted: m }));
reg(['rizz'], 'FUN', 'Rizz rate', (s, c, m) => s.sendMessage(c, { text: `😏 Rizz: *${rnd(40, 100)}%*` }, { quoted: m }));
reg(['sus'], 'FUN', 'Sus meter', (s, c, m) => s.sendMessage(c, { text: `🟥 Sus level: *${rnd(0, 100)}%* ${rnd(0, 100) > 70 ? '— AMONG US detected 👀' : ''}` }, { quoted: m }));
reg(['fortune', 'luck'], 'FUN', 'Fortune cookie', (s, c, m) => s.sendMessage(c, { text: `🥠 Fortune: "${pick(['Bahati njema inakuja hivi karibuni 💰', 'Moyo wako utapata jibu lako ❤️', 'Safari njema inakaribiana ✈️', 'Fursa mpya itakufikia leo 🌟', 'Uvumili wako utalipa 🏆'])}"` }, { quoted: m }));
reg(['insult2'], 'FUN', 'Madarango ya kizungu', (s, c, m) => s.sendMessage(c, { text: `😤 ${pick(['You are the reason the gene pool needs a lifeguard.', 'I would explain, but I do not speak crayon.', 'Your secrets are always safe with me — I never listen.'])}` }, { quoted: m }));
reg(['compliment2'], 'FUN', 'Sifa nzuri', (s, c, m) => s.sendMessage(c, { text: `🌟 ${pick(['Wewe ni star yako mwenyewe — usimwage mwanga wa wengine.', 'Smile yako inaweza kubadilisha siku yote.', 'Unaweza — kila siku unaweza zaidi.'])}` }, { quoted: m }));
reg(['wouldyourather', 'wyr'], 'FUN', 'Would you rather', (s, c, m) => s.sendMessage(c, { text: `🤔 ${pick(['Kuwa na uma wa kumbavu wakati wa interview AU kila wakati kuuliza "Nani?" after kila maelezo?', 'Kula chakula cha chilli kila siku AU kuwa na maneno yasiyofaa kila siku?', 'Kuwa mwoga sana AU kuwa mwerevu kila mara?'])}` }, { quoted: m }));
reg(['neverhaveiever', 'nhie'], 'FUN', 'Never have I ever', (s, c, m) => s.sendMessage(c, { text: `🤫 Never have I ever... *${pick(['kula 3 pizza pekee yangu', 'kufuta presentation 2 min kabla', 'kupigia simu mwenyewe', 'kulala kwenye safari ya bus hadi mwisho'])}* 🙋‍♀️🙋‍♂️` }, { quoted: m }));
reg(['paranoia'], 'FUN', 'Paranoia question', (s, c, m) => s.sendMessage(c, { text: `🕵️ ${pick(['Nani hapa wangekuwa pamoja kwenye reality show?', 'Nani angekuwa mwisho wa apocalypse?', 'Nani hapa mwepesi zaidi online?'])}` }, { quoted: m }));
reg(['emoji'], 'FUN', 'Random emoji burst', (s, c, m) => s.sendMessage(c, { text: Array.from({ length: 8 }, () => pick(['😀', '🎉', '🔥', '⭐', '🍕', '🚀', '🐱', '💜', '🌈', '😂'])).join(' ') }, { quoted: m }));
reg(['say', 'echo'], 'FUN', 'Bot anasema', (s, c, m, raw) => s.sendMessage(c, { text: raw.replace(/^\S+\s*/, '') }, { quoted: m }));
reg(['ship'], 'FUN', 'Ship two people', (s, c, m, raw) => {
    const [a, b] = raw.split(/\s+/).slice(1);
    if (!a || !b) return s.sendMessage(c, { text: 'Usage: .ship Ali Fatma' });
    s.sendMessage(c, { text: `💕 ${a} × ${b} = *${rnd(10, 100)}%*\n${rnd(10, 100) > 60 ? '💍 Match nzuri!' : '😢 Hilo jaribio dogo.'}` }, { quoted: m });
});

// ───────────────────────── TEXT / MAKER ─────────────────────────
reg(['fancylist'], 'TEXT', 'Fancy text styles', (s, c, m, raw) => {
    const t = raw.replace(/^\S+\s*/, '') || 'SILA-MD-LITE';
    const B = { a: '𝗮', b: '𝗯', c: '𝗰', d: '𝗱', e: '𝗲', f: '𝗳', g: '𝗴', h: '𝗵', i: '𝗶', j: '𝗷', k: '𝗸', l: '𝗹', m: '𝗺', n: '𝗻', o: '𝗼', p: '𝗽', q: '𝗾', r: '𝗿', s: '𝘀', t: '𝘁', u: '𝘂', v: '𝘃', w: '𝘄', x: '𝘅', y: '𝘆', z: '𝘇' };
    const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
    const conv = (M, txt) => txt.toLowerCase().split('').map(x => M[x] || x).join('');
    s.sendMessage(c, { text: `✨ "${t}" kwa styles:\n\n1. ${conv(B, t)}\n2. ${conv(SC, t)}\n3. ${t.toUpperCase()}\n4. ~${t}~` }, { quoted: m });
});
reg(['leaderboard', 'top'], 'TEXT', 'Fake leaderboard', (s, c, m) => {
    const names = ['Sila', 'Bee', 'Zila', 'Tech', 'Boss', 'King', 'Queen', 'Star'];
    const rows = names.map(n => ` ${n}: ${rnd(10, 100)}pts`).sort((a, b) => parseInt(b) - parseInt(a));
    s.sendMessage(c, { text: `🏆 *LEADERBOARD*\n${rows.map((r, i) => `${i + 1}. ${r}`).join('\n')}` }, { quoted: m });
});


// ───────────────────────── BATCH 2 ─────────────────────────
const RATE = (label, emoji, min, max) => (s, c, m) => s.sendMessage(c, { text: `${emoji} ${label}: *${rnd(min, max)}%*\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: m });
reg(['brainrate','smartness'], 'FUN', 'Brain rate', RATE('🧠 Brain power', '', 50, 100));
reg(['beautyrate','handsomerate','cuteness'], 'FUN', 'Beauty rate', RATE('✨ Beauty level', '', 50, 100));
reg(['strengthrate','strength'], 'FUN', 'Strength rate', RATE('💪 Strength', '', 30, 100));
reg(['speedrate'], 'FUN', 'Speed rate', RATE('⚡ Speed', '', 40, 100));
reg(['richrate'], 'FUN', 'Rich rate', RATE('💰 Rich level', '', 10, 100));
reg(['laziness'], 'FUN', 'Laziness rate', RATE('😴 Laziness', '', 10, 100));
reg(['craziness'], 'FUN', 'Craziness rate', RATE('🤪 Craziness', '', 10, 100));
reg(['friendship'], 'FUN', 'Friendship meter', RATE('🤝 Friendship', '', 50, 100));
reg(['enemymeter'], 'FUN', 'Enemy meter', RATE('😠 Enemy level', '', 0, 40));
reg(['awesomeness'], 'FUN', 'Awesomeness', RATE('🌟 Awesomeness', '', 60, 100));
reg(['charmrate','charm'], 'FUN', 'Charm rate', RATE('💫 Charm', '', 40, 100));
reg(['stealth'], 'FUN', 'Stealth rate', RATE('🥷 Stealth', '', 20, 100));
reg(['boomer'], 'FUN', 'Boomer meter', RATE('👴 Boomer', '', 0, 60));
reg(['genz'], 'FUN', 'Gen-Z meter', RATE('🧢 Gen-Z', '', 30, 100));
reg(['drama'], 'FUN', 'Drama meter', RATE('🎭 Drama level', '', 10, 100));
reg(['kindness'], 'FUN', 'Kindness rate', RATE('😇 Kindness', '', 50, 100));
reg(['loyalty'], 'FUN', 'Loyalty rate', RATE('🛡️ Loyalty', '', 50, 100));
reg(['luckymeter'], 'FUN', 'Luck meter', RATE('🍀 Luck', '', 10, 100));
reg(['confidencemeter','confidence'], 'FUN', 'Confidence', RATE('🔥 Confidence', '', 40, 100));
reg(['honestymeter','honesty'], 'FUN', 'Honesty rate', RATE('🤍 Honesty', '', 40, 100));
reg(['toxicmeter','toxicrate'], 'FUN', 'Toxic rate', RATE('☠️ Toxicity', '', 0, 50));
reg(['wholesomemeter','wholesome'], 'FUN', 'Wholesome rate', RATE('🌷 Wholesome', '', 50, 100));
reg(['menace'], 'FUN', 'Menace meter', RATE('😈 Menace level', '', 10, 100));
reg(['aura'], 'FUN', 'Aura points', (s,c,m)=>s.sendMessage(c,{text:`🌀 Aura: *${rnd(-999, 9999)}* points`},{quoted:m}));
// GAMES batch 2
reg(['crate','box','loot'], 'GAMES', 'Open loot crate', (s,c,m)=>{
  const loot = pick(['💎 Diamond x1','💰 500 coins','🔑 Golden key','🍕 Pizza slice','🏆 Trophy','🕸️ Nothing but dust','🎁 Rare item']);
  s.sendMessage(c,{text:`📦 Crate opened...\n\n🎉 *${loot}*`},{quoted:m});
});
reg(['treasure'], 'GAMES', 'Treasure hunt', (s,c,m)=>s.sendMessage(c,{text:`🗺️ Treasure: *${rnd(0,1000)}* gold coins`},{quoted:m}));
reg(['deal'], 'GAMES', 'Deal or no deal', (s,c,m)=>s.sendMessage(c,{text:`💼 Deal: banker anatoa *${rnd(1,50000)}* TZS\n\nDeal au No Deal?`},{quoted:m}));
reg(['picknum','number'], 'GAMES', 'Pick a number', (s,c,m)=>s.sendMessage(c,{text:`🔢 Namba yako: *${rnd(1,10)}*`},{quoted:m}));
reg(['fingers'], 'GAMES', 'Fingers game', (s,c,m)=>s.sendMessage(c,{text:`✋ Vidole: *${rnd(0,5)}*`},{quoted:m}));
reg(['penalty'], 'GAMES', 'Penalty kick', (s,c,m)=>{
  const r = Math.random();
  s.sendMessage(c,{text:`⚽ Penalty...\n\n${r>0.4?'🥅 GOOOAL! 🏆':'😢 Goalkeeper alishika!'}`},{quoted:m});
});
reg(['rock'], 'GAMES', 'Climb rock', (s,c,m)=>s.sendMessage(c,{text:`🧗 Ume-climb *${rnd(10,100)}* meters`},{quoted:m}));
// TOOLS batch 2 (math)
const MATH1 = (label, fn) => (s,c,m,raw)=>{
  const n = parseFloat(raw.split(/\s+/)[1]);
  if (isNaN(n)) return s.sendMessage(c,{text:`Usage: .${label} <number>`});
  s.sendMessage(c,{text:`🧮 ${label} ${n} = *${fn(n)}*`},{quoted:m});
};
reg(['square'], 'TOOLS', 'x^2', MATH1('square', n=>n*n));
reg(['cube'], 'TOOLS', 'x^3', MATH1('cube', n=>n*n*n));
reg(['sqrt'], 'TOOLS', '√x', MATH1('sqrt', n=>Math.sqrt(n).toFixed(4)));
reg(['factorial'], 'TOOLS', 'n!', MATH1('factorial', n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r;}));
reg(['prime'], 'TOOLS', 'Prime check', (s,c,m,raw)=>{
  const n = parseInt(raw.split(/\s+/)[1]);
  const isP = n>1 && [...Array(n-2)].every((_,i)=>n%(i+2)!==0);
  s.sendMessage(c,{text:`🔢 ${n} ${isP?'NI':'SI'} namba ya *prime*`},{quoted:m});
});
reg(['percent','percentage'], 'TOOLS', 'Percentage', (s,c,m,raw)=>{
  const [a,b] = raw.split(/\s+/).slice(1).map(Number);
  if (isNaN(a)||isNaN(b)) return s.sendMessage(c,{text:'Usage: .percent 25 200 (= 25% ya 200)'});
  s.sendMessage(c,{text:`🧮 ${a}% ya ${b} = *${a*b/100}*`},{quoted:m});
});
reg(['rot13'], 'TOOLS', 'ROT13 cipher', (s,c,m,raw)=>{
  const t = raw.replace(/^\S+\s*/,'');
  s.sendMessage(c,{text:t.replace(/[a-z]/gi, ch=>String.fromCharCode((ch<='Z'?90:122)>=(ch=ch.charCodeAt(0)+13)?ch:ch-26))},{quoted:m});
});
reg(['stats'], 'TOOLS', 'Mean/median', (s,c,m,raw)=>{
  const nums = raw.split(/\s+/).slice(1).map(Number).filter(x=>!isNaN(x));
  if (!nums.length) return s.sendMessage(c,{text:'Usage: .stats 4 8 15 16'});
  nums.sort((a,b)=>a-b);
  const mean = nums.reduce((a,b)=>a+b)/nums.length;
  const med = nums.length%2 ? nums[(nums.length-1)/2] : (nums[nums.length/2-1]+nums[nums.length/2])/2;
  s.sendMessage(c,{text:`📊 Mean: *${mean.toFixed(2)}* | Median: *${med}* | Min: *${nums[0]}* | Max: *${nums[nums.length-1]}*`},{quoted:m});
});
reg(['hexcolor'], 'TOOLS', 'Hex → RGB', (s,c,m,raw)=>{
  const h = raw.match(/#?[0-9a-fA-F]{6}/)?.[0];
  if (!h) return s.sendMessage(c,{text:'Usage: .hexcolor #ff0000'});
  const n = parseInt(h.replace('#',''),16);
  s.sendMessage(c,{text:`🎨 RGB: *${(n>>16)&255}, ${(n>>8)&255}, ${n&255}*`},{quoted:m});
});
reg(['ascii'], 'TOOLS', 'Char → ASCII', (s,c,m,raw)=>{
  const t = raw.replace(/^\S+\s*/,'')[0];
  if (!t) return s.sendMessage(c,{text:'Usage: .ascii A'});
  s.sendMessage(c,{text:`🔢 '${t}' = ${t.charCodeAt(0)}`},{quoted:m});
});
// INFO batch 2
reg(['botstats'], 'INFO', 'Bot stats', (s,c,m)=>{
  s.sendMessage(c,{text:`🤖 *BOT STATS*\n\n📜 Commands: *${COMMANDS.length + 121}+*\n⏱️ Uptime: ${fmtUp()}\n🧠 RAM: ${(process.memoryUsage().heapUsed/1048576).toFixed(0)}MB\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`},{quoted:m});
});
reg(['moral'], 'INFO', 'Quote ya siku', (s,c,m)=>s.sendMessage(c,{text:`📖 "${pick(['Discipline inashinda motivation.', 'Hakuna shortcut ya kudumu.', 'Fanya leo ambacho wengine wachie kesho.', 'Silence ni jibu lingine.'])}"`},{quoted:m}));
reg(['fact2'], 'INFO', 'Fact ya kila siku', (s,c,m)=>s.sendMessage(c,{text:`🧠 ${pick(['Octopus ina moyo 3.', 'Ndege zinaishi miaka 5+ bila kunywa maji ya kawaida.', 'Honey haipotei muda wowote.', 'Banana ni berry, strawberry si berry.'])}`},{quoted:m}));
reg(['tip'], 'INFO', 'Tip ya tech', (s,c,m)=>s.sendMessage(c,{text:`💡 ${pick(['Backup data kila wiki.', 'Password manager ni rafiki yako.', '2FA kwenye kila account muhimu.', 'Usishare OTP na mtu yeyote.'])}`},{quoted:m}));


// ───────────────────────── BATCH 3 ─────────────────────────
reg(['respect'], 'FUN', 'Respect meter', (s,c,m)=>s.sendMessage(c,{text:`🙏 Respect: *${rnd(50,100)}%*\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`},{quoted:m}));
reg(['wifirate'], 'FUN', 'WiFi ya moyo', (s,c,m)=>s.sendMessage(c,{text:`📶 Signal ya moyo: *${pick(['📶📶📶📶 FULL BARS — unapenda sana!','📶📶📶 STRONG','📶📶 WEAK — inashuka polepole','📶 NO SIGNAL — hakuna connection'])}*`},{quoted:m}));
reg(['phonebattery'], 'FUN', 'Battery ya uhusiano', (s,c,m)=>s.sendMessage(c,{text:`🔋 Battery ya uhusiano: *${rnd(5,100)}%* ${rnd(5,100)>60?'✅ Inaendelea vizuri':'🪫 Inahitaji kuelezwa/durability'}`},{quoted:m}));
reg(['weather2'], 'FUN', 'Weather ya mood', (s,c,m)=>s.sendMessage(c,{text:`🌦️ Mood weather: *${pick(['☀️ Sunny — mood iko juu','🌧️ Rainy — unahitaji hug','⛈️ Stormy — usiniargue leo','🌈 Rainbow — mapenzi yanakaribia','❄️ Cool — kazi tu'])}*`},{quoted:m}));
reg(['eightball2'], 'GAMES', 'Ask the ball', (s,c,m)=>s.sendMessage(c,{text:`🎱 ${pick(['Hapana kabisa.','Ndiyo, hakika.','Subiri kidogo.','Uliza tena baadaye.','Hakika ni NDIYO.','Hakuna hata kidogo.','Bahati njema — jaribu.'])}`},{quoted:m}));
reg(['magic8'], 'GAMES', 'Magic ball', (s,c,m)=>s.sendMessage(c,{text:`🔮 Vision: *${pick(['Fursa mpya inakuja.','Moyo wako utapumzika.','Uendelee — utafika.','Tuma salamu kwa rafiki.',])}*`},{quoted:m}));
reg(['dare2'], 'GAMES', 'Dare', (s,c,m)=>s.sendMessage(c,{text:`🎯 DARE: ${pick(['Tuma ujumbe kwa rafiki yako wa zamani.','Andika wimbo wako unaoupenda 5.','Sema jina la mtu unayemudu hapa.','Tuma emoji 10 zinaeleza siku yako.'])}`},{quoted:m}));
reg(['truth2'], 'GAMES', 'Truth', (s,c,m)=>s.sendMessage(c,{text:`💭 TRUTH: ${pick(['Nini kitu unakihofu zaidi?','Ni nini unasema lakini huendi nacho?','Ni rahisi gani kusema "samahani"?','Nani alikuletea furaha leo?'])}`},{quoted:m}));
reg(['emoji2'], 'FUN', 'Emoji story', (s,c,m)=>s.sendMessage(c,{text:`📖 Emoji story: ${pick(['🌧️☕📚😴 → siku ya mvua na vitabu','🏃💼💰 → chase paper, chase money','🍜📺🛌 → maisha ya nyumbani','⚽🏆🎉 → siku ya ushindi'])}`},{quoted:m}));
reg(['riddle2'], 'GAMES', 'Kitendawili', (s,c,m)=>s.sendMessage(c,{text:`🧩 ${pick(['Nina miji lakini sina watu. Nini? → ||Mbanki (map)/Kitabu||','Nikizidi kukaa, ninapungua. Nini? → ||Mwamba wa kusoma (pencil)||','Nina mabawa lakini siriangi. Nini? → ||Saa (time)||'])}`},{quoted:m}));

async function tryHandle(sock, chatId, message, userMessage) {
    if (!userMessage.startsWith('.')) return false;
    const name = userMessage.slice(1).split(/\s+/)[0].toLowerCase();
    const h = HANDLERS[name];
    if (!h) return false;
    try { await h(sock, chatId, message, userMessage, name); } catch (e) { console.error(`[general:${name}]`, e.message); }
    return true;
}

module.exports = { tryHandle, COMMANDS, EXTRA_COUNT: COMMANDS.length };
