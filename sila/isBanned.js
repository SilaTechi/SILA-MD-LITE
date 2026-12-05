const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '../silamd');
const BANNED_FILE = path.join(DB_DIR, 'banned.json');

// Hakikisha folder na faili la banned.json zipo (Heroku ina filesystem ya muda)
function ensureBannedFile() {
    try {
        if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
        if (!fs.existsSync(BANNED_FILE)) fs.writeFileSync(BANNED_FILE, '[]');
    } catch (e) {
        console.error('Failed to create banned.json:', e.message);
    }
}

function getBanned() {
    ensureBannedFile();
    try {
        const data = JSON.parse(fs.readFileSync(BANNED_FILE, 'utf8'));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        // Faili limeharibika -> lirekebishe
        try { fs.writeFileSync(BANNED_FILE, '[]'); } catch {}
        return [];
    }
}

function saveBanned(list) {
    ensureBannedFile();
    fs.writeFileSync(BANNED_FILE, JSON.stringify(list, null, 2));
}

function isBanned(userId) {
    try {
        return getBanned().includes(userId);
    } catch (error) {
        console.error('Error checking banned status:', error.message);
        return false;
    }
}

ensureBannedFile();

module.exports = { isBanned, getBanned, saveBanned, ensureBannedFile };
