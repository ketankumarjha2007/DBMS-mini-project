const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

/**
 * Generates an authentic landscape PDF certificate with PDFKit
 * @param {Object} certData - Certificate details
 * @returns {Promise<string>} relative file path of generated PDF
 */
async function generatePDFCertificate({
  certificateNumber,
  verificationHash,
  studentName,
  studentUsn,
  eventTitle,
  eventDate,
  clubName,
  issueDate
}) {
  return new Promise(async (resolve, reject) => {
    try {
      const outputDir = path.join(__dirname, '../uploads/certificates');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const fileName = `${certificateNumber}.pdf`;
      const filePath = path.join(outputDir, fileName);
      const relativePath = `uploads/certificates/${fileName}`;

      // A4 Landscape: 841.89 x 595.28 points
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 30, bottom: 30, left: 30, right: 30 }
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      const width = doc.page.width;
      const height = doc.page.height;

      // 1. Draw Outer Border and Decorative Frame
      doc.rect(20, 20, width - 40, height - 40)
         .lineWidth(3)
         .strokeColor('#1E293B')
         .stroke();

      doc.rect(26, 26, width - 52, height - 52)
         .lineWidth(1)
         .strokeColor('#6957F5')
         .stroke();

      // Corner Accents
      const cornerSize = 25;
      doc.rect(20, 20, cornerSize, cornerSize).fill('#6957F5');
      doc.rect(width - 20 - cornerSize, 20, cornerSize, cornerSize).fill('#6957F5');
      doc.rect(20, height - 20 - cornerSize, cornerSize, cornerSize).fill('#6957F5');
      doc.rect(width - 20 - cornerSize, height - 20 - cornerSize, cornerSize, cornerSize).fill('#6957F5');

      // 2. Header & Branding
      doc.font('Helvetica-Bold')
         .fontSize(16)
         .fillColor('#6957F5')
         .text('BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT', 0, 50, { align: 'center' });

      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#64748B')
         .text('Department of Computer Science and Engineering | campusEvents System', { align: 'center' });

      doc.moveDown(1);

      // 3. Certificate Title
      doc.font('Helvetica-Bold')
         .fontSize(28)
         .fillColor('#0F172A')
         .text('CERTIFICATE OF PARTICIPATION', { align: 'center' });

      doc.font('Helvetica')
         .fontSize(12)
         .fillColor('#475569')
         .text('This is proudly presented to', { align: 'center' });

      doc.moveDown(0.6);

      // 4. Student Name & USN
      doc.font('Helvetica-Bold')
         .fontSize(24)
         .fillColor('#6957F5')
         .text(studentName.toUpperCase(), { align: 'center', underline: true });

      doc.font('Helvetica-Bold')
         .fontSize(12)
         .fillColor('#334155')
         .text(`USN: ${studentUsn}`, { align: 'center' });

      doc.moveDown(0.8);

      // 5. Body Text
      const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const bodyText = `for actively participating in the event "${eventTitle}", organized by ${clubName} at BMS Institute of Technology & Management on ${formattedDate}.`;

      doc.font('Helvetica')
         .fontSize(13)
         .fillColor('#334155')
         .text(bodyText, 90, doc.y, {
           width: width - 180,
           align: 'center',
           lineGap: 4
         });

      // 6. Generate Verification QR Code
      const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify/${certificateNumber}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, { margin: 1, width: 100 });
      const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

      // Embed QR code on the bottom-right
      const qrX = width - 150;
      const qrY = height - 145;
      doc.image(qrBuffer, qrX, qrY, { width: 85, height: 85 });

      doc.font('Helvetica')
         .fontSize(8)
         .fillColor('#64748B')
         .text('Scan to Verify', qrX, qrY + 88, { width: 85, align: 'center' });

      // 7. Signatures and Metadata on Bottom Left
      const sigY = height - 110;

      // Signature 1: Club Coordinator
      doc.moveTo(100, sigY).lineTo(250, sigY).lineWidth(1).strokeColor('#94A3B8').stroke();
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text(clubName, 100, sigY + 5, { width: 150, align: 'center' });
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Faculty / Club Coordinator', 100, sigY + 18, { width: 150, align: 'center' });

      // Signature 2: Dean / Principal
      doc.moveTo(330, sigY).lineTo(480, sigY).lineWidth(1).strokeColor('#94A3B8').stroke();
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text('Dr. Rajeshwari K', 330, sigY + 5, { width: 150, align: 'center' });
      doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Dean, Student Affairs', 330, sigY + 18, { width: 150, align: 'center' });

      // 8. Footer Metadata
      doc.font('Helvetica').fontSize(8).fillColor('#94A3B8')
         .text(`Certificate No: ${certificateNumber} | Issued: ${new Date(issueDate).toISOString().split('T')[0]} | Hash: ${verificationHash.substring(0, 16)}...`, 50, height - 38);

      doc.end();

      writeStream.on('finish', () => resolve(relativePath));
      writeStream.on('error', (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  generatePDFCertificate
};
