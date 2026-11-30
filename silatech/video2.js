// commands/video2.js — Video by NAME via Sila Tech downloader APIs (video, video2, video3, ytplay)
const axios = require('axios');
const { fetchBuffer } = require('../sila/silaprovider');

const ENDPOINTS = [
    { name: 'video',  url: 'https://api.silatech.site/downloader/video',  param: 'query' },
    { name: 'video2', url: 'https://api.silatech.site/downloader/video2', param: 'q' },
    { name: 'video3', url: 'https://api.silatech.site/downloader/video3', param: 'q' },
    { name: 'ytplay', url: 'https://api.silatech.site/downloader/ytplay', param: 'q' }
];

function pickDownload(d) {
    const r = d.result || d.data || d;
    return r?.download || r?.download_url || r?.url || r?.link || null;
}
function pickTitle(d) {
    const r = d.result || d.data || d;
    return r?.title || null;
}

async function video2Command(sock, chatId, message) {
    try {
        const text = message.message?.conversation || message.message?.extendedTextMessage?.text;
        const query = text.split(' ').slice(1).join(' ').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: "*VIDEO COMMAND*\nStatus: ERROR\nMessage: Please enter song/video name\n\nUsage: .video2 [name]\nExample: .video2 Alan Walker Faded\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*"
            }, { quoted: message });
        }
        let link = null, title = query, used = null;
        for (const ep of ENDPOINTS) {
            try {
                const res = await axios.get(ep.url, { params: { [ep.param]: query }, timeout: 60000 });
                if (res.data && (res.data.status === true || res.data.success === true || res.data.status === 200)) {
                    link = pickDownload(res.data);
                    if (link) { title = pickTitle(res.data) || query; used = ep.name; break; }
                }
            } catch (e) { /* try next */ }
        }
        if (!link) throw new Error('No download link found from any API');
        await sock.sendMessage(chatId, { text: `Downloading "${title}" (api: ${used}), please wait...\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
        const buf = await fetchBuffer(link, { timeout: 150000 });
        if (!buf) throw new Error('Failed to fetch video file');
        await sock.sendMessage(chatId, {
            video: buf, mimetype: 'video/mp4',
            caption: `*SILA VIDEO*\nTitle: ${title}\nAPI: ${used}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`
        }, { quoted: message });
    } catch (e) {
        await sock.sendMessage(chatId, { text: `Video download failed: ${e.message}\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` }, { quoted: message });
    }
}
module.exports = video2Command;
