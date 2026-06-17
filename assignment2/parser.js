// P2: Roll Number Parser
// Raw IITK ID card QR string example:
// "IITK|240123|Ravi Kumar|CSE|2024|..." — roll number is the 6-digit code between 240001–240400

function extractRollNumber(qrString) {
  const matches = qrString.match(/\d{6}/g);
  if (!matches) return null;
  return matches.find(m => {
    const n = Number(m);
    return n >= 240001 && n <= 250400;
  }) || null;
}

function isRegistered(rollNumber) {
  const n = Number(rollNumber);
  return n >= 240001 && n <= 250400;
}

module.exports = { extractRollNumber, isRegistered };