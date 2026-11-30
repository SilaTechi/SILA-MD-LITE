const fs = require('fs');
try { require('fs').mkdirSync(require('path').join(__dirname, '../silamd'), { recursive: true }); } catch (e) {}


function isBanned(userId) {
    try {
        const bannedUsers = JSON.parse(fs.readFileSync('./silamd/banned.json', 'utf8'));
        return bannedUsers.includes(userId);
    } catch (error) {
        console.error('Error checking banned status:', error);
        return false;
    }
}

module.exports = { isBanned }; 