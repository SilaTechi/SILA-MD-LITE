const os = require('os');

function fmtUptime(seconds) {
    const d = Math.floor(seconds / 86400), h = Math.floor(seconds % 86400 / 3600),
        m = Math.floor(seconds % 3600 / 60), s = Math.floor(seconds % 60);
    return `${d}d ${h}h ${m}m ${s}s`;
}

async function pingCommand(sock, chatId, message) {
    try {
        const t0 = Date.now();
        const sent = await sock.sendMessage(chatId, { text: '🏓 Pinging...' }, { quoted: message });
        // Real RTT: edit round-trip measure (3 samples, tunachukua ya mwisho halisi)
        const samples = [];
        for (let i = 0; i < 3; i++) {
            const t1 = Date.now();
            await sock.sendMessage(chatId, { text: `🏓 Pinging... ${i + 1}/3`, edit: sent.key });
            samples.push(Date.now() - t1);
        }
        const ping = Math.max(1, Math.round(samples.reduce((a, b) => a + b, 0) / samples.length / 2));
        const min = Math.min(...samples), max = Math.max(...samples);
        const load = os.loadavg()[0].toFixed(2);
        const ram = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0);
        await sock.sendMessage(chatId, {
            text: `🏓 *PONG!*\n\n` +
                `⚡ Speed: *${ping}ms*\n` +
                `📉 Min: ${min}ms | 📈 Max: ${max}ms\n` +
                `⏱️ Uptime: ${fmtUptime(process.uptime())}\n` +
                `🧠 RAM: ${ram}MB | 🖥️ Load: ${load}\n\n` +
                `> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*`,
            edit: sent.key
        });
    } catch (error) {
        console.error('Error in ping command:', error);
        // fallback bila edit
        const t1 = Date.now();
        await sock.sendMessage(chatId, { text: '🏓 Pong...' }, { quoted: message });
        await sock.sendMessage(chatId, { text: `🏓 *PONG!* ${Math.max(1, Date.now() - t1)}ms\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ sɪʟᴀ ᴛᴇᴄʜ*` });
    }
}

module.exports = pingCommand;
