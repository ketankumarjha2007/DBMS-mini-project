const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

/**
 * Generates an executive, luxury academic certificate (strictly 1 page, A4 Landscape)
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

      // A4 Landscape dimensions: exactly 841.89 x 595.28 points
      // Disable autoFirstPage margins so content never triggers an unwanted 2nd page!
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: 0,
        autoFirstPage: true,
        bufferPages: true
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      const width = doc.page.width;   // 841.89
      const height = doc.page.height; // 595.28

      // =========================================================================
      // 1. BACKGROUND & ORNATE BORDERS
      // =========================================================================
      // Warm ivory background fill
      doc.rect(0, 0, width, height).fill('#FCFDFE');

      // Primary Deep Navy Outer Border
      doc.rect(18, 18, width - 36, height - 36)
         .lineWidth(3.5)
         .strokeColor('#0F172A')
         .stroke();

      // Secondary Royal Gold Inner Border
      doc.rect(26, 26, width - 52, height - 52)
         .lineWidth(1)
         .strokeColor('#D4AF37')
         .stroke();

      // Third Subtle Hairline Frame
      doc.rect(30, 30, width - 60, height - 60)
         .lineWidth(0.5)
         .strokeColor('#E2E8F0')
         .stroke();

      // Corner Ornaments (Luxury Brass & Navy geometric brackets)
      const drawCornerBracket = (x, y, xDir, yDir) => {
        const size = 30;
        doc.save();
        // Gold corner accent block
        doc.rect(x, y, xDir * 8, yDir * 8).fill('#D4AF37');
        // Decorative lines extending from corner
        doc.moveTo(x + xDir * 12, y)
           .lineTo(x + xDir * size, y)
           .lineWidth(1.5)
           .strokeColor('#0F172A')
           .stroke();
        doc.moveTo(x, y + yDir * 12)
           .lineTo(x, y + yDir * size)
           .lineWidth(1.5)
           .strokeColor('#0F172A')
           .stroke();
        doc.restore();
      };

      drawCornerBracket(26, 26, 1, 1);
      drawCornerBracket(width - 26, 26, -1, 1);
      drawCornerBracket(26, height - 26, 1, -1);
      drawCornerBracket(width - 26, height - 26, -1, -1);

      // =========================================================================
      // 2. INSTITUTIONAL CREST & HEADER
      // =========================================================================
      // Drawn Central Gold Medallion Crest
      const crestY = 52;
      doc.circle(width / 2, crestY, 14).lineWidth(1.2).strokeColor('#D4AF37').stroke();
      doc.circle(width / 2, crestY, 11).lineWidth(0.5).strokeColor('#0F172A').stroke();
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#D4AF37').text('★', (width / 2) - 4, crestY - 5);

      // Institution Name
      doc.font('Helvetica-Bold')
         .fontSize(17)
         .fillColor('#0F172A')
         .text('BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT', 0, 75, {
           align: 'center',
           characterSpacing: 1.2
         });

      // Sub-institution details
      doc.font('Helvetica')
         .fontSize(8.5)
         .fillColor('#64748B')
         .text('Autonomous Institute Affiliated to VTU, Belagavi | Approved by AICTE, New Delhi | Accredited by NAAC (A+ Grade)', 0, 96, {
           align: 'center',
           characterSpacing: 0.5
         });

      doc.font('Helvetica-Bold')
         .fontSize(9)
         .fillColor('#475569')
         .text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', 0, 109, {
           align: 'center',
           characterSpacing: 0.8
         });

      // Ornate Gold Horizontal Divider Ribbon
      const dividerY = 126;
      doc.moveTo(width / 2 - 180, dividerY).lineTo(width / 2 + 180, dividerY).lineWidth(0.8).strokeColor('#D4AF37').stroke();
      doc.circle(width / 2, dividerY, 3).fill('#D4AF37');
      doc.circle(width / 2 - 70, dividerY, 2).fill('#D4AF37');
      doc.circle(width / 2 + 70, dividerY, 2).fill('#D4AF37');

      // =========================================================================
      // 3. CERTIFICATE TITLE
      // =========================================================================
      doc.font('Helvetica-Bold')
         .fontSize(24)
         .fillColor('#0F172A')
         .text('CERTIFICATE OF PARTICIPATION', 0, 140, {
           align: 'center',
           characterSpacing: 2
         });

      doc.font('Helvetica-Oblique')
         .fontSize(10.5)
         .fillColor('#64748B')
         .text('This is proudly presented in recognition of commendable participation to', 0, 172, {
           align: 'center'
         });

      // =========================================================================
      // 4. RECIPIENT NAME & ACADEMIC CREDENTIALS
      // =========================================================================
      // Recipient Name
      const studentDisplayName = studentName.trim().toUpperCase();
      doc.font('Helvetica-Bold')
         .fontSize(25)
         .fillColor('#0F172A')
         .text(studentDisplayName, 0, 196, {
           align: 'center',
           characterSpacing: 1.5
         });

      // Gold underline for recipient name
      const nameWidth = Math.min(420, Math.max(220, doc.widthOfString(studentDisplayName) + 40));
      const lineX = (width - nameWidth) / 2;
      doc.moveTo(lineX, 227).lineTo(lineX + nameWidth, 227).lineWidth(1.2).strokeColor('#D4AF37').stroke();

      // Student USN & Department
      doc.font('Helvetica-Bold')
         .fontSize(11)
         .fillColor('#334155')
         .text(`USN: ${studentUsn}  •  Department of Computer Science & Engineering`, 0, 235, {
           align: 'center',
           characterSpacing: 0.5
         });

      // =========================================================================
      // 5. CITATION BODY TEXT
      // =========================================================================
      const formattedDate = new Date(eventDate).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      const bodyText = `for actively participating in the campus event "${eventTitle}", organized by ${clubName} at BMS Institute of Technology & Management on ${formattedDate}. The participant has demonstrated commendable engagement and technical aptitude.`;

      doc.font('Helvetica')
         .fontSize(11)
         .fillColor('#334155')
         .text(bodyText, 100, 260, {
           width: width - 200,
           align: 'center',
           lineGap: 4
         });

      // =========================================================================
      // 6. VALIDATION & SIGNATURE SECTIONS
      // =========================================================================
      const sigY = height - 145; // ~450pt

      // Left Signature: Club Coordinator
      const leftSigX = 85;
      doc.moveTo(leftSigX, sigY).lineTo(leftSigX + 160, sigY).lineWidth(1).strokeColor('#94A3B8').stroke();
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#0F172A').text(clubName, leftSigX, sigY + 6, { width: 160, align: 'center' });
      doc.font('Helvetica').fontSize(8.5).fillColor('#64748B').text('Faculty / Club Coordinator', leftSigX, sigY + 20, { width: 160, align: 'center' });

      // Center: Official System Verification Seal Badge
      const sealCenterX = width / 2;
      const sealCenterY = sigY + 8;
      doc.circle(sealCenterX, sealCenterY, 32).lineWidth(1.5).strokeColor('#D4AF37').stroke();
      doc.circle(sealCenterX, sealCenterY, 28).lineWidth(0.5).strokeColor('#0F172A').stroke();
      doc.circle(sealCenterX, sealCenterY, 26).fill('#F8FAFC');
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#D4AF37').text('OFFICIAL SEAL', sealCenterX - 30, sealCenterY - 14, { width: 60, align: 'center' });
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#0F172A').text('BMSIT&M', sealCenterX - 25, sealCenterY - 3, { width: 50, align: 'center' });
      doc.font('Helvetica-Bold').fontSize(6).fillColor('#10B981').text('VERIFIED', sealCenterX - 25, sealCenterY + 6, { width: 50, align: 'center' });

      // Right Signature: Dean Student Affairs
      const rightSigX = width - 245;
      doc.moveTo(rightSigX, sigY).lineTo(rightSigX + 160, sigY).lineWidth(1).strokeColor('#94A3B8').stroke();
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#0F172A').text('Dr. Rajeshwari K', rightSigX, sigY + 6, { width: 160, align: 'center' });
      doc.font('Helvetica').fontSize(8.5).fillColor('#64748B').text('Dean, Student Affairs', rightSigX, sigY + 20, { width: 160, align: 'center' });

      // =========================================================================
      // 7. EMBEDDED HIGH-RESOLUTION QR CODE & SECURITY STRIP
      // =========================================================================
      const clientBaseUrl = (
        process.env.CLIENT_URL ||
        (process.env.NODE_ENV === 'production' ? 'https://campusevents.vercel.app' : 'http://localhost:5173')
      ).replace(/\/$/, '');
      const verifyUrl = `${clientBaseUrl}/verify/${certificateNumber}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        margin: 1,
        width: 140,
        color: { dark: '#0F172A', light: '#FFFFFF' }
      });
      const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

      // Place compact QR code on bottom right above footer
      const qrX = width - 105;
      const qrY = height - 100;
      doc.image(qrBuffer, qrX, qrY, { width: 65, height: 65 });
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#0F172A').text('SCAN TO VERIFY', qrX - 5, qrY + 67, { width: 75, align: 'center' });

      // Bottom Security Footprint Strip (Clean single line, strictly above margin)
      const footerY = height - 42;
      doc.moveTo(40, footerY - 5).lineTo(width - 120, footerY - 5).lineWidth(0.5).strokeColor('#E2E8F0').stroke();

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#0F172A')
         .text('CERTIFICATE ID: ', 40, footerY, { continued: true })
         .font('Courier-Bold').fillColor('#334155').text(`${certificateNumber}   `, { continued: true })
         .font('Helvetica-Bold').fillColor('#0F172A').text('ISSUED: ', { continued: true })
         .font('Helvetica').fillColor('#334155').text(`${new Date(issueDate).toLocaleDateString('en-GB')}   `, { continued: true })
         .font('Helvetica-Bold').fillColor('#0F172A').text('SHA-256 HASH: ', { continued: true })
         .font('Courier').fillColor('#64748B').text(`${verificationHash.substring(0, 32)}...`);

      // Finalize the 1-page PDF document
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
