const QRCode = require('qrcode');

/**
 * Generate QR code as Base64 Data URL
 * @param {string} text - Payload to encode
 * @returns {Promise<string>} Base64 Data URL
 */
async function generateQRCode(text) {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 1,
      width: 300,
      color: {
        dark: '#090F20',
        light: '#FFFFFF'
      }
    });
    return dataUrl;
  } catch (err) {
    console.error('QR Code Generation Error:', err);
    throw err;
  }
}

module.exports = {
  generateQRCode
};
