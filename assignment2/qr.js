// P1: QR Decoder
const Jimp = require('jimp');
const jsQR = require('jsqr');

async function decodeQR(imagePath) {
  const image = await Jimp.read(imagePath);
  const { data, width, height } = image.bitmap;
  const result = jsQR(data, width, height);
  if (!result) throw new Error('No QR code found');
  return result.data;
}

if (require.main === module) {
  decodeQR(process.argv[2] || 'test.png')
    .then(data => console.log('QR Data:', data))
    .catch(err => console.error(err.message));
}

module.exports = { decodeQR };