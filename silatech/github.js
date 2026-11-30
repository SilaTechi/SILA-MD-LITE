const moment = require('moment-timezone');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

async function githubCommand(sock, chatId, message) {
  try {
    // Step 1: Send reaction first
    await sock.sendMessage(chatId, {
      react: {
        text: '🐙', // Emoji ya GitHub octopus
        key: message.key
      }
    });

    const res = await fetch('https://api.github.com/repos/SilaTechi/SILA-MD-LITE');
    if (!res.ok) throw new Error('Error fetching repository data');
    const json = await res.json();

    let txt = `*╭━━━〔 🐢 GITHUB INFO 🐢 〕━━━┈⊷*\n`;
    txt += `*┃🐢│ REPO :❯ ${json.name}*\n`;
    txt += `*┃🐢│ WATCHERS :❯ ${json.watchers_count}*\n`;
    txt += `*┃🐢│ SIZE :❯ ${(json.size / 1024).toFixed(2)} MB*\n`;
    txt += `*┃🐢│ UPDATED :❯ ${moment(json.updated_at).format('DD/MM/YY - HH:mm:ss')}*\n`;
    txt += `*┃🐢│ FORKS :❯ ${json.forks_count}*\n`;
    txt += `*┃🐢│ STARS :❯ ${json.stargazers_count}*\n`;
    txt += `*┃🐢│ URL :❯ ${json.html_url}*\n`;
    txt += `*╰━━━━━━━━━━━━━━━┈⊷*\n\n`;
    txt += `*🐙 GITHUB REPOSITORY INFORMATION 🐢*`;

    // Use the local asset image
    const imgPath = path.join(__dirname, '../silaxd/bot_image.jpg');
    const imgBuffer = fs.readFileSync(imgPath);

    await sock.sendMessage(chatId, { 
      image: imgBuffer, 
      caption: txt 
    }, { quoted: message });

  } catch (error) {
    console.error('Error in github command:', error);
    await sock.sendMessage(chatId, { 
      text: '*╭━━━〔 🐢 GITHUB COMMAND 🐢 〕━━━┈⊷*\n' +
            '*┃🐢│ STATUS :❯ ERROR*\n' +
            '*┃🐢│ MESSAGE :❯ FAILED TO FETCH DATA*\n' +
            '*╰━━━━━━━━━━━━━━━┈⊷*'
    }, { quoted: message });
  }
}

module.exports = githubCommand;