import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";

const instituteName = "Archer Technical Institute";

/** A4 landscape in PDF points (width × height). */
const A4_LANDSCAPE = [841.89, 595.28];

function resolvePhotoPath(photoUrl) {
  if (!photoUrl || typeof photoUrl !== "string") return null;
  const normalized = photoUrl.replace(/^\/+/, "").replace(/\.\./g, "");
  const cwd = path.resolve(process.cwd());
  const full = path.resolve(cwd, normalized);
  if (!full.startsWith(cwd)) return null;
  return fs.existsSync(full) ? full : null;
}

export const buildCertificatePdf = async ({ student, certificateId, validationUrl, res }) => {
  const doc = new PDFDocument({ size: A4_LANDSCAPE, margin: 40 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="certificate-${certificateId}.pdf"`);
  doc.pipe(res);

  const pageW = A4_LANDSCAPE[0];
  const margin = 40;

  doc.fontSize(26).text(instituteName, margin, 50, {
    width: pageW - margin * 2,
    align: "center"
  });

  doc.fontSize(17).text("Course Completion Certificate", margin, 88, {
    width: pageW - margin * 2,
    align: "center"
  });

  doc.fontSize(11).text(`Certificate ID: ${certificateId}`, margin, 120, {
    width: pageW - margin * 2,
    align: "right"
  });

  const photoPath = resolvePhotoPath(student.photoUrl);
  const photoX = margin + 20;
  const photoY = 165;
  const photoSize = 110;

  if (photoPath) {
    try {
      doc.save();
      doc.rect(photoX, photoY, photoSize, photoSize).clip();
      doc.image(photoPath, photoX, photoY, {
        fit: [photoSize, photoSize],
        align: "center",
        valign: "center"
      });
      doc.restore();
      doc.rect(photoX, photoY, photoSize, photoSize).strokeColor("#cbd5f5").lineWidth(1).stroke();
    } catch {
      doc.fontSize(9).fillColor("#94a3b8").text("Photo unavailable", photoX, photoY + photoSize / 2);
      doc.fillColor("#000000");
    }
  } else {
    doc.rect(photoX, photoY, photoSize, photoSize).strokeColor("#cbd5f5").lineWidth(1).stroke();
    doc.fontSize(9).fillColor("#94a3b8").text("No photo on file", photoX + 12, photoY + photoSize / 2 - 5, {
      width: photoSize - 24
    });
    doc.fillColor("#000000");
  }

  const textX = photoX + photoSize + 36;
  const textW = pageW - textX - margin - 140;
  let y = 170;

  doc.fontSize(15).fillColor("#0f172a");
  doc.text(`This certifies that ${student.fullName}`, textX, y, {
    width: textW,
    align: "left"
  });
  y += 28;
  doc.fontSize(12).fillColor("#334155");
  doc.text(`Registration: ${student.registrationNumber}`, textX, y, { width: textW });
  y += 22;
  doc.text(`has successfully completed ${student.courseName}.`, textX, y, { width: textW });
  y += 22;
  doc.text(`Course duration: ${student.courseDuration}  |  Marks: ${student.marks}`, textX, y, { width: textW });
  y += 22;
  doc.text(`Completion date: ${new Date(student.completionDate).toLocaleDateString()}`, textX, y, {
    width: textW
  });
  doc.fillColor("#000000");

  const qrDataUrl = await QRCode.toDataURL(validationUrl);
  const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, "");
  const qrBuffer = Buffer.from(qrBase64, "base64");
  const qrSize = 120;
  const qrX = pageW - margin - qrSize - 10;
  const qrY = A4_LANDSCAPE[1] - margin - qrSize - 42;
  doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
  doc.fontSize(9).fillColor("#64748b");
  doc.text("Scan to validate", qrX - 12, qrY + qrSize + 6, { width: qrSize + 24, align: "center" });
  doc.fillColor("#000000");

  const lineY = A4_LANDSCAPE[1] - margin - 8;
  doc.moveTo(margin + 260, lineY).lineTo(pageW - margin - 260, lineY).strokeColor("#cbd5f5").lineWidth(0.5).stroke();

  doc.end();
};
