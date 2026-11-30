// commands/viewonce.js — .vv PUBLIC: saves view-once into the SAME chat (react ✅)
const vv2Command = require('./vv2');
module.exports = function viewOnceCommand(sock, chatId, message) {
    return vv2Command(sock, chatId, message, { public: true, dm: false, react: true });
};
