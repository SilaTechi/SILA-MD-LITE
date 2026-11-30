// ──────────────────────────────────────────────────────────────────
//  TYREX-KSH-MD — SILA PROVIDER
//  Kila API ya command (play, song, video, ig, fb, tiktok, AI zote)
//  inakaa HAPA TU. Commands zinaita functions za faili hili.
//
//  JINSI YA KUTUMIA:
//  - Kila array = providers zinajaribiwa kwa MPANGILIO (juu → chini)
//  - Ya kwanza ikifanikiwa, nyingine zinaachwa.
//  - Weka  enabled: false  kuzima provider kwa muda.
//  - "fields" inaonyesha data ilipo kwenye response ya provider.
//  - "shape" inaonyesha provider inayotumia normalizer maalum.
//  - Kuongeza provider mpya: ongeza object kwenye array husika. Basi.
// ──────────────────────────────────────────────────────────────────

const axios = require('axios');
const yts = require('yt-search');

// ═════════════════════════════════════════════════════════════════
//  1. 🤖 AI PROVIDERS  (Sila Tech)
//     param    = jina la parameter ya swali
//     media    = true kama inapokea picha (param "media")
//     extra    = parameters za ziada zisizobadilika
//     chat     = true → inaingia kwenye mnyororo wa jumla wa mazungumzo
// ═════════════════════════════════════════════════════════════════
const SILA_BASE = 'https://api.silatech.site';

const AI_PROVIDERS = [
    { name: 'chat',                path: '/ai/chat',                param: 'text',   chat: true,  enabled: true },
    { name: 'gemini',              path: '/ai/gemini',              param: 'prompt', chat: true,  enabled: true },
    { name: 'gpt5',                path: '/ai/gpt5',                param: 'text',   chat: true,  enabled: true, media: true, extra: { model: 'gpt5' } },
    { name: 'askgpt5',             path: '/ai/askgpt5',             param: 'prompt', chat: true,  enabled: true, media: true },
    { name: 'deepseek-flash',      path: '/ai/deepseek-flash',      param: 'text',   chat: true,  enabled: true },
    { name: 'deepseek-flash-1017', path: '/ai/deepseek-flash-1017', param: 'text',   chat: true,  enabled: true },
    { name: 'chatbot',             path: '/ai/chatbot',             param: 'text',   chat: true,  enabled: true },
    { name: 'blackbox',            path: '/ai/blackbox',            param: 'q',      chat: true,  enabled: true },
    { name: 'glm',                 path: '/ai/glm',                 param: 'text',   chat: true,  enabled: true },
    { name: 'talkai',              path: '/ai/talkai',              param: 'q',      chat: true,  enabled: true },
    { name: 'asyntai',             path: '/ai/asyntai',             param: 'prompt', chat: true,  enabled: true },
    { name: 'aiserv',              path: '/ai/aiserv',              param: 'prompt', chat: true,  enabled: true },
    { name: 'aiw3',                path: '/ai/aiw3',                param: 'prompt', chat: true,  enabled: true },
    { name: 'notegot',             path: '/ai/notegot',             param: 'prompt', chat: true,  enabled: true },

    // Maalum (hazimo kwenye mnyororo wa chat — zinaitwa kwa jina)
    { name: 'story',               path: '/ai/story',               param: 'text',   chat: false, enabled: true },
    { name: 'dream',               path: '/ai/dream',               param: 'dream',  chat: false, enabled: true },
    { name: 'aiapk',               path: '/ai/aiapk',               param: 'prompt', chat: false, enabled: true }
];

// Command/jina la zamani → provider inayopendelewa (ikishindwa, mnyororo wote unafuata).
// Majina ambayo hayamo hapa (claude, grok, mistral...) yanatumia mnyororo wa kawaida.
const AI_PREFERENCE = {
    gpt:        ['gpt5', 'askgpt5'],
    gpt5:       ['gpt5', 'askgpt5'],
    chatgpt:    ['gpt5', 'askgpt5'],
    gemini:     ['gemini'],
    bard:       ['gemini'],
    deepseek:   ['deepseek-flash', 'deepseek-flash-1017'],
    chatglm:    ['glm'],
    glm:        ['glm'],
    blackbox:   ['blackbox'],
    chatbot:    ['chatbot', 'chat'],
    metai:      ['chat'],
    talkai:     ['talkai']
};

// ═════════════════════════════════════════════════════════════════
//  2. 📥 DOWNLOAD PROVIDERS
// ═════════════════════════════════════════════════════════════════
const SILA = SILA_BASE;

const PROVIDERS = {

    // 🎵 PLAY — YouTube audio search (query → audio)
    play: [
        { name: 'azbry',      url: 'https://api.azbry.com/api/download/ytplay',  param: 'q', timeout: 30000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.channel', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.url', download: 'result.download' } },
        { name: 'azbry2',     url: 'https://api.azbry.com/api/download/ytplay2', param: 'q', timeout: 30000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.channel', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.url', download: 'result.download' } },
        { name: 'davidcyril', url: 'https://apis.davidcyriltech.my.id/play-v2',   param: 'q', timeout: 30000, enabled: true,
          fields: { success: 'success', title: 'result.title', channel: null, thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.source', download: 'result.audio.url' } },
        { name: 'nexray',     url: 'https://api.nexray.eu.cc/downloader/ytplay', param: 'q', timeout: 30000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.channel', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.url', download: 'result.download_url' } }
    ],

    // 🎧 SPOTIFYPLAY — Spotify search (query → audio)
    spotifyplay: [
        { name: 'nexray', url: 'https://api.nexray.eu.cc/downloader/spotifyplay', param: 'q', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.url', download: 'result.download_url' } },
        { name: 'azbry',  url: 'https://api.azbry.com/api/download/spoplay',      param: 'q', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.cover', duration: 'result.duration', videoUrl: 'result.deezerUrl', download: 'result.downloadLink' } }
    ],

    // 🎧 YTMP3 — YouTube → MP3 (URL → audio)
    ytmp3: [
        { name: 'azbry',      url: 'https://api.azbry.com/api/download/ytmp3',        param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.channel', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: 'result.url', download: 'result.download' } },
        { name: 'davidcyril', url: 'https://apis.davidcyriltech.my.id/download/ytmp3', param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'success', title: 'result.title', channel: null, thumbnail: 'result.thumbnail', duration: null, videoUrl: null, download: 'result.download_url' } },
        { name: 'nexray',     url: 'https://api.nexray.eu.cc/downloader/ytmp3',       param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: null, thumbnail: null, duration: 'result.duration', videoUrl: null, download: 'result.url' } }
    ],

    // 🎬 YTMP4 — YouTube → MP4 (URL → video)
    ytmp4: [
        { name: 'azbry',      url: 'https://api.azbry.com/api/download/ytmp4',          param: 'url', timeout: 60000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.author', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: null, download: 'result.download' } },
        { name: 'davidcyril', url: 'https://apis.davidcyriltech.my.id/download/ytmp4',   param: 'url', timeout: 60000, enabled: true,
          fields: { success: 'success', title: 'result.title', channel: null, thumbnail: 'result.thumbnail', duration: null, videoUrl: null, download: 'result.download_url' } },
        { name: 'nexray',     url: 'https://api.nexray.eu.cc/downloader/v1/ytmp4',       param: 'url', timeout: 60000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.author', thumbnail: 'result.thumbnail', duration: 'result.duration', videoUrl: null, download: 'result.url' } }
    ],

    // 🎧 SPOTIFY — Spotify URL → MP3
    spotify: [
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/spotify',     param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'title', channel: 'author', thumbnail: 'cover', duration: null, videoUrl: null, download: 'downloadLink' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/spotify',    param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: null, duration: null, videoUrl: null, download: 'result.url' } },
        { name: 'zellrayy', url: 'https://zellrayy.com/download/spotify',          param: 'url', timeout: 45000, enabled: true, durationInMs: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.cover', duration: 'result.duration', videoUrl: null, download: 'result.download' } }
    ],

    // 🍎 APPLEMUSIC — Apple Music URL → MP3
    applemusic: [
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/applemusic',      param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: null, duration: null, videoUrl: null, download: 'result.download' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/applemusic',     param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.album_detail.album', channel: 'result.album_detail.artist', thumbnail: 'result.album_detail.thumbnail', duration: null, videoUrl: null, download: null } },
        { name: 'zellrayy', url: 'https://zellrayy.com/download/applemusic/v2',        param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.cover', duration: null, videoUrl: 'result.url', download: 'result.download' } }
    ],

    // ☁️ SOUNDCLOUD — SoundCloud URL → MP3
    soundcloud: [
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/soundcloud', param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.thumbnail', duration: 'result.duration_ms', videoUrl: null, download: 'result.download' } },
        { name: 'zellrayy', url: 'https://zellrayy.com/download/soundcloud',      param: 'url', timeout: 45000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.artist', thumbnail: 'result.artwork', duration: 'result.durationMs', videoUrl: 'result.url', download: 'result.downloadUrl' } }
    ],

    // 📸 INSTAGRAM — Posts / Reels / Carousels
    instagram: [
        { name: 'sila',     url: `${SILA}/downloader/instagram`,   param: 'url', timeout: 45000, enabled: true, shape: 'sila-ig',  fields: { success: 'success' } },
        { name: 'silav2',   url: `${SILA}/downloader/instagramv2`, param: 'url', timeout: 45000, enabled: true, shape: 'sila-ig2', fields: { success: 'success' } },
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/instagram',   param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/instagram',  param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 📘 FACEBOOK — Video (HD preferred)
    facebook: [
        { name: 'sila',     url: `${SILA}/downloader/facebook`,    param: 'url', timeout: 45000, enabled: true, shape: 'sila-fb',  fields: { success: 'success' } },
        { name: 'silav2',   url: `${SILA}/downloader/facebookv2`,  param: 'url', timeout: 45000, enabled: true, shape: 'sila-fb2', fields: { success: 'success' } },
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/facebook',    param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'zellrayy', url: 'https://zellrayy.com/download/facebook',         param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/facebook',   param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 🎵 TIKTOK — Video (no watermark)
    tiktok: [
        { name: 'zellrayy', url: 'https://zellrayy.com/download/tiktok',           param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/tiktok',      param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/tiktok',     param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 🐦 TWITTER / X
    twitter: [
        { name: 'zellrayy', url: 'https://zellrayy.com/download/x',                param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/x',           param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/twitter',    param: 'url', timeout: 45000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 📌 PINTEREST
    pinterest: [
        { name: 'azbry',  url: 'https://api.azbry.com/api/download/pinterest',   param: 'url', timeout: 30000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.user.username', thumbnail: 'result.thumbnail', duration: null, videoUrl: null, download: 'result.download' } },
        { name: 'nexray', url: 'https://api.nexray.eu.cc/downloader/pinterest',  param: 'url', timeout: 30000, enabled: true,
          fields: { success: 'status', title: 'result.title', channel: 'result.author', thumbnail: 'result.thumbnail', duration: null, videoUrl: null, download: 'result.image' } }
    ],

    // 📂 GOOGLE DRIVE
    gdrive: [
        { name: 'zellrayy',   url: 'https://zellrayy.com/download/drive',                 param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'davidcyril', url: 'https://apis.davidcyriltech.my.id/download/gdrive',   param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'success' } },
        { name: 'nexray',     url: 'https://api.nexray.eu.cc/downloader/googledrive',     param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 🔥 MEDIAFIRE
    mediafire: [
        { name: 'azbry',    url: 'https://api.azbry.com/api/download/mediafire', param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'zellrayy', url: 'https://zellrayy.com/download/mediafire',      param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ],

    // 📦 TERABOX
    terabox: [
        { name: 'zellrayy', url: 'https://zellrayy.com/download/terabox', param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } }
        // ⬇️ Ongeza provider zaidi za Terabox hapa
    ],

    // 🐙 GITHUB
    github: [
        { name: 'zellrayy', url: 'https://zellrayy.com/download/github',          param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } },
        { name: 'nexray',   url: 'https://api.nexray.eu.cc/downloader/github',     param: 'url', timeout: 60000, enabled: true, shape: 'generic', fields: { success: 'status' } }
    ]
};

// ═════════════════════════════════════════════════════════════════
//  3. 🔧 HELPERS
// ═════════════════════════════════════════════════════════════════
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const MAX_BYTES = 100 * 1024 * 1024;

const isUrl = (s) => /^https?:\/\//i.test(String(s || '').trim());

function getField(obj, path) {
    if (!path) return null;
    return String(path).split('.').reduce((v, k) => (v == null ? v : v[k]), obj);
}

const isTrue = (v) => v === true || v === 1 || (typeof v === 'string' && v.toLowerCase() === 'true');

function pickUrl(val) {
    if (typeof val === 'string') return /^https?:\/\//i.test(val.trim()) ? val.trim() : '';
    if (Array.isArray(val)) { for (const v of val) { const u = pickUrl(v); if (u) return u; } return ''; }
    if (val && typeof val === 'object') return pickUrl(val.url || val.download_url || val.downloadUrl || val.link || val.src);
    return '';
}

function formatDuration(v, inMs) {
    if (v == null || v === '') return '';
    if (typeof v === 'string' && /[:a-z]/i.test(v)) return v;
    let sec = Number(v);
    if (!isFinite(sec)) return String(v);
    if (inMs) sec = Math.round(sec / 1000);
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

// Sila (na providers wengine) wakati mwingine hudanganya "type" — tunaangalia
// kiendelezi cha faili, au jina la faili lililo ndani ya JWT token ya URL.
function guessMediaType(url, hinted = '') {
    const test = (s) => {
        s = String(s || '').toLowerCase().split('?')[0];
        if (/\.(mp4|mov|webm|mkv|m4v)$/.test(s)) return 'video';
        if (/\.(mp3|m4a|aac|ogg|opus|wav)$/.test(s)) return 'audio';
        if (/\.(jpe?g|png|webp|gif)$/.test(s)) return 'image';
        return '';
    };
    let t = test(url);
    if (t) return t;
    try {
        const token = new URL(url).searchParams.get('token');
        if (token) {
            const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
            t = test(payload.filename) || test(payload.url);
            if (t) return t;
        }
    } catch {}
    const h = String(hinted || '').toLowerCase();
    if (h.includes('video') || h.includes('mp4')) return 'video';
    if (h.includes('audio') || h.includes('mp3')) return 'audio';
    if (h.includes('image') || h.includes('photo')) return 'image';
    return 'video';
}

function qualityRank(q) {
    const m = String(q || '').match(/(\d{3,4})\s*p/i);
    if (m) return Number(m[1]);
    if (/hd/i.test(q)) return 720;
    if (/sd/i.test(q)) return 360;
    return 0;
}

const emptyMeta = () => ({ title: '', channel: '', thumbnail: '', duration: '', videoUrl: '', download: '', items: [] });

// ─── Normalizers za "shape" ───────────────────────────────────────
const SHAPES = {
    // Sila Facebook v1: result.data.{sd,hd,title,thumbnail}
    'sila-fb'(data) {
        const d = data?.result?.data || {};
        const meta = emptyMeta();
        meta.title = d.title || ''; meta.thumbnail = d.thumbnail || '';
        if (d.hd) meta.items.push({ type: 'video', url: d.hd, quality: 'HD' });
        if (d.sd) meta.items.push({ type: 'video', url: d.sd, quality: 'SD' });
        meta.download = d.hd || d.sd || '';
        return meta;
    },
    // Sila Facebook v2: result.data.download_links[{quality,url}]
    'sila-fb2'(data) {
        const d = data?.result?.data || {};
        const meta = emptyMeta();
        meta.title = d.title || ''; meta.thumbnail = d.thumbnail || ''; meta.duration = d.duration || '';
        const links = (d.download_links || []).filter(l => l?.url).sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality));
        meta.items = links.map(l => ({ type: 'video', url: l.url, quality: l.quality }));
        meta.download = links[0]?.url || '';
        return meta;
    },
    // Sila Instagram v1: result.media[{type, media_url}]
    'sila-ig'(data) {
        const r = data?.result || {};
        const meta = emptyMeta();
        meta.items = (r.media || []).filter(m => m?.media_url)
            .map(m => ({ type: guessMediaType(m.media_url, m.type), url: m.media_url }));
        meta.download = meta.items[0]?.url || '';
        return meta;
    },
    // Sila Instagram v2: result.results[{thumb, download}]
    'sila-ig2'(data) {
        const r = data?.result || {};
        const meta = emptyMeta();
        meta.items = (r.results || []).filter(m => m?.download)
            .map(m => ({ type: guessMediaType(m.download), url: m.download, thumb: m.thumb || '' }));
        meta.thumbnail = r.results?.[0]?.thumb || '';
        meta.download = meta.items[0]?.url || '';
        return meta;
    },
    // Kwa azbry / nexray / zellrayy na nyingine: tunatafuta URL za media popote kwenye JSON.
    generic(data) {
        const meta = emptyMeta();
        const found = [];
        const SKIP = /thumb|cover|avatar|profile|icon|poster|preview|logo|banner/i;
        const KEY_SCORE = [/nowm|no_?watermark|without/i, /^hd$|hd_?url|hdplay/i, /^video$|video_?url/i, /^play$/i,
                           /download/i, /^url$/i, /^sd$/i, /media_?url|link|src/i];
        const walk = (node, key, depth) => {
            if (depth > 6 || node == null) return;
            if (typeof node === 'string') {
                if (/^https?:\/\//i.test(node) && !SKIP.test(key)) {
                    const score = KEY_SCORE.findIndex(r => r.test(key));
                    found.push({ url: node, key, score: score === -1 ? 99 : score });
                }
                return;
            }
            if (Array.isArray(node)) { node.forEach(n => walk(n, key, depth + 1)); return; }
            if (typeof node === 'object') for (const [k, v] of Object.entries(node)) walk(v, k, depth + 1);
        };
        walk(data?.result ?? data?.data ?? data, '', 0);
        found.sort((a, b) => a.score - b.score);
        const seen = new Set();
        for (const f of found) {
            if (seen.has(f.url)) continue; seen.add(f.url);
            meta.items.push({ type: guessMediaType(f.url, f.key), url: f.url, key: f.key });
        }
        const r = data?.result ?? data?.data ?? data ?? {};
        meta.title = r.title || r.caption || r.desc || r.name || '';
        meta.channel = r.author?.nickname || r.author?.name || r.author || r.channel || r.username || '';
        if (typeof meta.channel === 'object') meta.channel = '';
        meta.thumbnail = r.thumbnail || r.cover || r.thumb || r.image || '';
        meta.download = meta.items[0]?.url || '';
        return meta;
    }
};

function normalizeByFields(data, p) {
    const f = p.fields || {};
    const meta = emptyMeta();
    meta.title     = getField(data, f.title) || '';
    meta.channel   = getField(data, f.channel) || '';
    meta.thumbnail = pickUrl(getField(data, f.thumbnail)) || '';
    meta.duration  = formatDuration(getField(data, f.duration), p.durationInMs || /_?ms$/i.test(f.duration || ''));
    meta.videoUrl  = pickUrl(getField(data, f.videoUrl)) || '';
    meta.download  = pickUrl(getField(data, f.download)) || '';
    const extra = [];
    if (f.images) { const v = getField(data, f.images); if (Array.isArray(v)) v.forEach(i => { const u = pickUrl(i); if (u) extra.push({ type: 'image', url: u }); }); }
    if (f.videos) { const v = getField(data, f.videos); if (Array.isArray(v)) v.forEach(i => { const u = pickUrl(i); if (u) extra.push({ type: 'video', url: u }); }); }
    if (meta.download) meta.items.push({ type: guessMediaType(meta.download), url: meta.download });
    meta.items.push(...extra);
    return meta;
}

// ═════════════════════════════════════════════════════════════════
//  4. 📦 DOWNLOAD ENGINE
// ═════════════════════════════════════════════════════════════════
async function fetchBuffer(url, { timeout = 120000, maxBytes = MAX_BYTES, referer } = {}) {
    const headers = { 'User-Agent': UA, Accept: '*/*' };
    if (referer) headers.Referer = referer;
    const res = await axios.get(url, {
        responseType: 'arraybuffer', timeout, maxRedirects: 5,
        maxContentLength: maxBytes, maxBodyLength: maxBytes, headers,
        validateStatus: (s) => s >= 200 && s < 400
    });
    const buf = Buffer.from(res.data);
    if (buf.length < 1000) throw new Error('File too small');
    const head = buf.subarray(0, 80).toString('utf8').toLowerCase();
    if (head.includes('<!doctype') || head.includes('<html') || head.includes('bad gateway')) {
        throw new Error('Received HTML instead of media');
    }
    return buf;
}

/**
 * Jaribu providers za `category` kwa mpangilio.
 *  accept(meta) → (async) inarudisha kitu chochote truthy kukubali, au falsy kuruka.
 * Inarudisha { ...meta, provider, accepted } au null.
 */
async function runProviders(category, input, { accept, only } = {}) {
    const list = (PROVIDERS[category] || []).filter(p => p.enabled !== false && (!only || only.includes(p.name)));
    for (const p of list) {
        try {
            const res = await axios.get(p.url, {
                params: { [p.param || 'url']: input, ...(p.extra || {}) },
                timeout: p.timeout || 30000,
                headers: { 'User-Agent': UA, Accept: 'application/json' },
                validateStatus: (s) => s >= 200 && s < 500
            });
            const data = res.data;
            if (!data || typeof data !== 'object') { console.log(`[provider/${category}/${p.name}] non-JSON`); continue; }

            const okField = p.fields?.success;
            if (okField && !isTrue(getField(data, okField))) { console.log(`[provider/${category}/${p.name}] success=false`); continue; }
            // Sila inafunika response ya provider nyingine: result.status:false ni kushindwa
            if (p.shape?.startsWith('sila') && data?.result?.status === false) { console.log(`[provider/${category}/${p.name}] inner status=false`); continue; }

            const meta = p.shape && SHAPES[p.shape] ? SHAPES[p.shape](data) : normalizeByFields(data, p);
            if (!meta.download && !meta.items.length) { console.log(`[provider/${category}/${p.name}] no media url`); continue; }

            meta.provider = p.name;
            if (accept) {
                const accepted = await accept(meta);
                if (!accepted) continue;
                meta.accepted = accepted;
            }
            console.log(`[provider/${category}/${p.name}] ✅`);
            return meta;
        } catch (e) {
            console.log(`[provider/${category}/${p.name}] failed: ${e.message?.slice(0, 100)}`);
        }
    }
    return null;
}

// Pata meta ya media (bila kupakua faili)
const getMedia = (category, url) => runProviders(category, url);

// Pata meta + bufa za media zote (kwa ig/fb/tiktok/twitter) — inapakua items hadi `limit`
async function downloadMedia(category, url, { limit = 4, timeout = 90000, referer } = {}) {
    return runProviders(category, url, {
        accept: async (meta) => {
            const out = [];
            for (const it of meta.items.slice(0, limit)) {
                try { out.push({ ...it, buffer: await fetchBuffer(it.url, { timeout, referer }) }); } catch (e) {
                    console.log(`[provider/${category}] item dl failed: ${e.message?.slice(0, 80)}`);
                }
            }
            return out.length ? out : null;
        }
    });
}

// ─── YouTube search (inachukua nafasi ya xwolfSearch) ─────────────
async function searchYouTube(query, limit = 5) {
    try {
        const { videos } = await yts(query);
        return (videos || []).slice(0, limit).map(v => ({
            id: v.videoId,
            title: v.title,
            channelTitle: v.author?.name || '',
            duration: v.timestamp || '',
            thumbnail: v.thumbnail || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`,
            url: v.url || `https://youtube.com/watch?v=${v.videoId}`
        }));
    } catch (e) {
        console.log(`[provider/yts] ${e.message}`);
        return [];
    }
}

// ─── Audio ────────────────────────────────────────────────────────
/** URL ya YouTube AU jina la wimbo → { buffer, meta } au null */
async function downloadAudio(urlOrQuery) {
    const category = isUrl(urlOrQuery) ? 'ytmp3' : 'play';
    const meta = await runProviders(category, urlOrQuery, {
        accept: (m) => fetchBuffer(m.download, { timeout: 120000, maxBytes: 60 * 1024 * 1024 }).catch(() => null)
    });
    if (meta) return { buffer: meta.accepted, meta };
    // Jina halikupatikana kwenye 'play' → tafuta YouTube kisha ytmp3
    if (!isUrl(urlOrQuery)) {
        const top = (await searchYouTube(urlOrQuery, 1))[0];
        if (top) return downloadAudio(top.url);
    }
    return null;
}
async function downloadAudioBuffer(urlOrQuery) {
    return (await downloadAudio(urlOrQuery))?.buffer || null;
}

// ─── Video ────────────────────────────────────────────────────────
async function downloadVideo(urlOrQuery) {
    let url = urlOrQuery;
    if (!isUrl(url)) {
        const top = (await searchYouTube(url, 1))[0];
        if (!top) return null;
        url = top.url;
    }
    const meta = await runProviders('ytmp4', url, {
        accept: (m) => fetchBuffer(m.download, { timeout: 150000 }).catch(() => null)
    });
    return meta ? { buffer: meta.accepted, meta } : null;
}
async function downloadVideoBuffer(urlOrQuery) {
    return (await downloadVideo(urlOrQuery))?.buffer || null;
}

// ─── Facebook → Buffer (kwa video.js) ─────────────────────────────
async function downloadFacebookBuffer(url) {
    const r = await downloadMedia('facebook', url, { limit: 1, timeout: 150000 });
    return r?.accepted?.[0]?.buffer || null;
}

// ═════════════════════════════════════════════════════════════════
//  5. 🤖 AI ENGINE
// ═════════════════════════════════════════════════════════════════
function extractAIText(d) {
    if (!d) return null;
    if (typeof d === 'string') return d.trim() || null;
    const r = d.result;
    const cands = [
        typeof r === 'string' ? r : null,
        r?.answer, r?.response, r?.text, r?.message, r?.reply, r?.content, r?.output, r?.story, r?.interpretation,
        typeof r?.data === 'string' ? r.data : null,
        d.response, d.answer, d.text, d.message, d.reply,
        typeof d.data === 'string' ? d.data : null
    ];
    for (const c of cands) if (typeof c === 'string' && c.trim()) return c.trim();
    return null;
}

const BAD_AI = /^\s*(error|failed|undefined|null)\b/i;

/** Ita provider MOJA ya AI kwa jina. Inarudisha maandishi au null. */
async function callSilaProvider(name, query, { media, timeout = 40000 } = {}) {
    const p = AI_PROVIDERS.find(x => x.name === name && x.enabled !== false);
    if (!p) return null;
    try {
        const params = { [p.param]: query, ...(p.extra || {}) };
        if (media && p.media) params.media = media;
        const res = await axios.get(SILA_BASE + p.path, {
            params, timeout,
            headers: { 'User-Agent': UA, Accept: 'application/json' },
            validateStatus: (s) => s >= 200 && s < 500
        });
        if (res.data && typeof res.data === 'object' && res.data.success === false) return null;
        const text = extractAIText(res.data);
        if (!text || BAD_AI.test(text)) return null;
        return text;
    } catch (e) {
        console.log(`[sila-ai/${name}] ${e.message?.slice(0, 100)}`);
        return null;
    }
}

const getChatProviderNames = () => AI_PROVIDERS.filter(p => p.chat && p.enabled !== false).map(p => p.name);

/**
 * Uliza AI. Inajaribu provider zinazopendelewa kwanza (kulingana na `prefer`),
 * kisha mnyororo mzima wa chat, hadi mmoja ujibu.
 *  prefer: jina la command (gpt, gemini, deepseek...) AU jina la provider
 *  media : URL ya picha (inatumia providers zenye media:true pekee)
 *  only  : orodha ya majina ya providers (inapunguza mnyororo)
 */
async function askAI(query, { prefer, media, only, timeout = 40000 } = {}) {
    let order = getChatProviderNames();
    if (media) order = order.filter(n => AI_PROVIDERS.find(p => p.name === n)?.media);
    if (only) order = order.filter(n => only.includes(n));
    const pref = (AI_PREFERENCE[prefer] || (prefer ? [prefer] : [])).filter(n => order.includes(n));
    const chain = [...pref, ...order.filter(n => !pref.includes(n))];

    for (const name of chain) {
        const text = await callSilaProvider(name, query, { media, timeout });
        if (text) return text;
    }
    return null;
}

/** Inaendana na callAI(endpoint, query) ya zamani — inatupa error ikishindwa. */
async function callAI(endpoint, query, _legacyOverride = null, opts = {}) {
    const text = await askAI(query, { prefer: endpoint, ...opts });
    if (!text) throw new Error(`Empty response from ${endpoint}`);
    return text;
}

// Maalum
const aiStory = (text) => callSilaProvider('story', text);
const aiDream = (text) => callSilaProvider('dream', text);
const aiApk   = (text) => callSilaProvider('aiapk', text);

module.exports = {
    SILA_BASE, AI_PROVIDERS, AI_PREFERENCE, PROVIDERS,
    askAI, callAI, callSilaProvider, getChatProviderNames, extractAIText, aiStory, aiDream, aiApk,
    runProviders, getMedia, downloadMedia, fetchBuffer,
    downloadAudio, downloadAudioBuffer, downloadVideo, downloadVideoBuffer, downloadFacebookBuffer,
    searchYouTube, isUrl, getField
};