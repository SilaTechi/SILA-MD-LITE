// lang.js — whole-bot translation layer (Google Translate gtx + cache)
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");

const LANG_FILE = path.join(__dirname, "..", "silamd", "botlang.json");
const CACHE_FILE = path.join(__dirname, "..", "silamd", "lang_cache.json");
let cache = {};
try { cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")); } catch (e) { cache = {}; }
let saveTimer = null;
function saveCache() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
        try { fs.writeFileSync(CACHE_FILE, JSON.stringify(cache)); } catch (e) {}
        saveTimer = null;
    }, 3000);
}
function getLang() {
    try { return JSON.parse(fs.readFileSync(LANG_FILE, "utf8")).lang || null; } catch (e) { return null; }
}
function setLang(lang) {
    fs.mkdirSync(path.dirname(LANG_FILE), { recursive: true });
    fs.writeFileSync(LANG_FILE, JSON.stringify({ lang: lang }));
}
const ARABIC = /[\u0600-\u06FF]/;
const HAN = /[\u4E00-\u9FFF]/;
const CYR = /[\u0400-\u04FF]/;
const DEVANAGARI = /[\u0900-\u097F]/;
function looksLikeTarget(text, lang) {
    if (lang === "ar" && ARABIC.test(text)) return true;
    if (["zh-cn", "zh-tw", "zh"].includes(lang) && HAN.test(text)) return true;
    if (["ru", "uk"].includes(lang) && CYR.test(text)) return true;
    if (lang === "hi" && DEVANAGARI.test(text)) return true;
    return false;
}
async function translate(text, lang) {
    if (!text || !lang || lang === "en") return text;
    if (text.length > 4000) return text;
    // skip mostly-emoji/number lines
    const words = text.replace(/[\s\p{P}\p{S}\p{N}]/gu, "");
    if (words.length < 2) return text;
    const key = lang + ":" + text;
    if (cache[key]) return cache[key];
    if (looksLikeTarget(text, lang)) return text;
    const providers = [
        async () => {
            const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text) + "&langpair=en|" + encodeURIComponent(lang);
            const res = await fetch(url, { timeout: 9000 });
            if (!res.ok) return null;
            const data = await res.json();
            const t = data && data.responseData && data.responseData.translatedText;
            return t && t.trim() && !/INVALID|QUERY LENGTH/i.test(t) ? t : null;
        },
        async () => {
            const host = ["lingva.ml", "lingva.garudalinux.org", "translate.plausibility.cloud"][Math.floor(Math.random() * 3)];
            const url = "https://" + host + "/api/v1/en/" + encodeURIComponent(lang) + "/" + encodeURIComponent(text.slice(0, 900));
            const res = await fetch(url, { timeout: 9000 });
            if (!res.ok) return null;
            const data = await res.json();
            return data && data.translation && data.translation.trim() ? data.translation : null;
        },
        async () => {
            const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" + encodeURIComponent(lang) + "&dt=t&q=" + encodeURIComponent(text);
            const res = await fetch(url, { timeout: 8000 });
            if (!res.ok) return null;
            const data = await res.json();
            let out = "";
            for (const seg of data[0]) { if (seg[0]) out += seg[0]; }
            return out && out.trim() ? out : null;
        },
    ];
    for (const provider of providers) {
        try {
            const out = await provider();
            if (out) { cache[key] = out; saveCache(); return out; }
        } catch (e) { continue; }
    }
    return text;
}
module.exports = { getLang, setLang, translate };
