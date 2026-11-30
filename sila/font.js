// lib/font.js — SILA-MD-LITE FONT ENGINE
// Aina zote za fonts zipo HAPA. index.js inasoma font iliyochaguliwa
// (kutoka data/botfont.json) na ku-apply kila jibu kutoka commands.
const fs = require('fs');
const path = require('path');

const FONT_FILE = path.join(__dirname, '../silamd/botfont.json');

// ─── Unicode maps ────────────────────────────────────────────────
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';

function makeMap(upStart, loStart, digitStart) {
    const m = {};
    for (let i = 0; i < 26; i++) {
        m[UPPER[i]] = String.fromCodePoint(upStart + i);
        m[LOWER[i]] = String.fromCodePoint(loStart + i);
    }
    if (digitStart) for (let i = 0; i < 10; i++) m[DIGITS[i]] = String.fromCodePoint(digitStart + i);
    return m;
}

// exceptions kwenye mathematical alphanumeric blocks (A-Z huwa zimekatika kwa h < 244)
function makeScriptMap(upStart, loStart) {
    const m = {};
    const upSkip = { 67: 0x212D, 72: 0x210C, 73: 0x2110, 82: 0x211B };
    const loSkip = { 101: 0x212F, 103: 0x210A, 111: 0x2134 };
    for (let i = 0; i < 26; i++) {
        const U = 65 + i, L = 97 + i;
        m[UPPER[i]] = String.fromCodePoint(upSkip[U] !== undefined ? upSkip[U] : upStart + i);
        m[LOWER[i]] = String.fromCodePoint(loSkip[L] !== undefined ? loSkip[L] : loStart + i);
    }
    return m;
}

function makeDoubleMap(upStart, loStart) {
    const m = {};
    const upSkip = { 67: 0x2102, 72: 0x210D, 78: 0x2115, 80: 0x2119, 81: 0x211A, 82: 0x211D, 90: 0x2124 };
    const loSkip = { 104: 0x210E };
    for (let i = 0; i < 26; i++) {
        const U = 65 + i, L = 97 + i;
        m[UPPER[i]] = String.fromCodePoint(upSkip[U] !== undefined ? upSkip[U] : upStart + i);
        m[LOWER[i]] = String.fromCodePoint(loSkip[L] !== undefined ? loSkip[L] : loStart + i);
    }
    for (let i = 0; i < 10; i++) m[DIGITS[i]] = String.fromCodePoint(0x1D7D8 + i);
    return m;
}

const SMALLCAPS = { a:'ᴀ', b:'ʙ', c:'ᴄ', d:'ᴅ', e:'ᴇ', f:'ꜰ', g:'ɢ', h:'ʜ', i:'ɪ', j:'ᴊ', k:'ᴋ', l:'ʟ', m:'ᴍ', n:'ɴ', o:'ᴏ', p:'ᴘ', q:'ǫ', r:'ʀ', s:'s', t:'ᴛ', u:'ᴜ', v:'ᴠ', w:'ᴡ', x:'x', y:'ʏ', z:'ᴢ' };

function transform(map, spaced) {
    return (text) => String(text).split('').map(ch => {
        if (map[ch]) return map[ch];
        if (ch === ch.toLowerCase() && map[ch.toUpperCase()]) return map[ch.toUpperCase()];
        return ch;
    }).join(spaced ? '' : '');
}

// ─── AINA ZA FONTS ───────────────────────────────────────────────
const FONT_TRANSFORMS = {
    normal:    (t) => String(t),
    bold:      transform(makeMap(0x1D400, 0x1D41A, 0x1D7CE)),
    italic:    transform(makeMap(0x1D434, 0x1D44E, null)),
    mono:      transform(makeMap(0x1D670, 0x1D68A, 0x1D7F6)),
    fancy:     transform(makeMap(0x1D5D4, 0x1D5EE, 0x1D7EC)),          // sans bold
    fancy2:    transform(makeMap(0x1D63C, 0x1D656, 0x1D7EE)),          // sans bold italic
    double:    transform(makeDoubleMap(0x1D538, 0x1D552)),
    script:    transform(makeScriptMap(0x1D4D0, 0x1D4EA)),             // bold script
    gothic:    transform(makeMap(0x1D56C, 0x1D586, 0x1D7CE)),
    smallcaps: (t) => String(t).split('').map(c => SMALLCAPS[c] || c).join(''),
    fullwidth: (t) => String(t).split('').map(c => {
        const o = c.charCodeAt(0);
        return (o >= 33 && o <= 126) ? String.fromCodePoint(o + 0xFEE0) : c;
    }).join(''),
    squared:   transform(makeMap(0x1F130 - 65 + 65, 0x1F170, null)).valueOf ? transform(makeMap(0x1F130 - 65 + 65, 0x1F170, null)) : null,
};

// squared: A = U+1F1E6? no — squared latin: 🄰 U+1F130
FONT_TRANSFORMS.squared = (t) => String(t).split('').map(c => {
    const U = c.toUpperCase();
    if (/[A-Z]/.test(U)) return String.fromCodePoint(0x1F130 + U.charCodeAt(0) - 65);
    return c;
}).join('');

const FONT_LIST = {
    normal:    'Kawaida (hakuna style)',
    bold:      '𝐁𝐨𝐥𝐝 (unicode bold)',
    italic:    '𝘐𝘵𝘢𝘭𝘪𝘤 (unicode italic)',
    mono:      '𝙼𝚘𝚗𝚘 (typewriter)',
    fancy:     '𝗙𝗮𝗻𝗰𝘆 (sans bold)',
    fancy2:    '𝘍𝘢𝘯𝘤𝘺𝟮 (sans bold italic)',
    double:    '𝔻𝕠𝕦𝕓𝕝𝕖 (outlined)',
    script:    '𝓢𝓬𝓻𝓲𝓹𝓽 (curvy)',
    gothic:    '𝕲𝖔𝖙𝖍𝖎𝖈 (fraktur)',
    smallcaps: 'sᴍᴀʟʟᴄᴀᴘs',
    fullwidth: 'Ｆｕｌｌｗｉｄｔｈ',
    squared:   '🄰 Squared',
};

// ─── GET / SET / APPLY ───────────────────────────────────────────
function getFont() {
    try {
        const d = JSON.parse(fs.readFileSync(FONT_FILE, 'utf8'));
        if (d && FONT_TRANSFORMS[d.font]) return d.font;
    } catch (e) {}
    return 'normal';
}

function setFont(name) {
    if (!FONT_TRANSFORMS[name]) return false;
    fs.mkdirSync(path.dirname(FONT_FILE), { recursive: true });
    fs.writeFileSync(FONT_FILE, JSON.stringify({ font: name }, null, 2));
    return true;
}

function applyFont(text) {
    const f = getFont();
    if (!f || f === 'normal') return text;
    try { return FONT_TRANSFORMS[f](String(text)); } catch (e) { return text; }
}

module.exports = { getFont, setFont, applyFont, FONT_TRANSFORMS, FONT_LIST };
