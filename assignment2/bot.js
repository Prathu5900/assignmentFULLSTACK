// P4: Telegram Bot
require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const path = require('path');
const fs = require('fs');
const { decodeQR } = require('./qr');
const { extractRollNumber, isRegistered } = require('./parser');
const { markPresent, getStats } = require('./attendance');

const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

console.log('Bot started...');

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id,
    '👋 Welcome to the QR Attendance Bot!\n\nSend a photo of a student\'s IITK ID card to mark attendance.\nUse /report to see current stats.'
  );
});

bot.on('photo', async (msg) => {
  const chatId = msg.chat.id;
  try {
    const photoArray = msg.photo;
    const fileId = photoArray[photoArray.length - 1].file_id;
    const filePath = await bot.getFilePath(fileId);
    const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${filePath}`;

    // Download the file
    const https = require('https');
    const tmpPath = path.join(__dirname, `tmp_${Date.now()}.jpg`);
    await new Promise((resolve, reject) => {
      const file = fs.createWriteStream(tmpPath);
      https.get(fileUrl, res => res.pipe(file).on('finish', resolve).on('error', reject));
    });

    let qrData;
    try {
      qrData = await decodeQR(tmpPath);
    } finally {
      fs.unlink(tmpPath, () => {});
    }

    const rollNumber = extractRollNumber(qrData);
    if (!rollNumber) {
      return bot.sendMessage(chatId, '❌ No roll number found in the QR code.');
    }

    if (!isRegistered(rollNumber)) {
      return bot.sendMessage(chatId, `⚠️ Roll number ${rollNumber} is out of the registered range (240001–240400).`);
    }

    const result = markPresent(rollNumber);
    if (!result.success) {
      return bot.sendMessage(chatId,
        `⚠️ Roll number ${rollNumber} was already marked present.\n🕐 Originally marked at: ${result.timestamp}`
      );
    }

    bot.sendMessage(chatId, `✅ Attendance marked for roll number *${rollNumber}*!`, { parse_mode: 'Markdown' });

  } catch (err) {
    if (err.message === 'No QR code found') {
      bot.sendMessage(chatId, '❌ Could not detect a QR code in the image. Please try a clearer photo.');
    } else {
      bot.sendMessage(chatId, `❌ An error occurred: ${err.message}`);
    }
  }
});

bot.onText(/\/report/, (msg) => {
  const { total, rollNumbers } = getStats();
  const list = rollNumbers.length ? rollNumbers.join(', ') : 'None yet';
  bot.sendMessage(msg.chat.id,
    `📊 *Attendance Report*\n\nTotal present: *${total}*\nRoll numbers: ${list}`,
    { parse_mode: 'Markdown' }
  );
});