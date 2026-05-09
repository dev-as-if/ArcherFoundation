import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { getCertificateBranding } from "./certificateBranding.js";
import { resolveCertificateAssetByKey } from "./certificateAssets.js";

/** A4 landscape in PDF points (width × height). */
const A4_LANDSCAPE = [841.89, 595.28];

const COLORS = {
  navy: "#1e3a8a",
  maroon: "#7f1d1d",
  gold: "#ca8a04",
  slate: "#334155",
  muted: "#64748b",
  redAccent: "#b91c1c"
};

function resolvePhotoPath(photoUrl) {
  if (!photoUrl || typeof photoUrl !== "string") return null;
  const normalized = photoUrl.replace(/^\/+/, "").replace(/\.\./g, "");
  const cwd = path.resolve(process.cwd());
  const full = path.resolve(cwd, normalized);
  if (!full.startsWith(cwd)) return null;
  return fs.existsSync(full) ? full : null;
}

function formatDmy(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}-${month}-${year}`;
}

function drawImageIfExists(doc, absPath, x, y, width, height) {
  if (!absPath) return false;
  try {
    doc.image(absPath, x, y, { fit: [width, height] });
    return true;
  } catch {
    return false;
  }
}

function drawTextWatermark(doc, pageW, pageH, label) {
  const text = typeof label === "string" && label.trim() ? label.trim() : "CERTIFICATE";
  const fontSize = text.length > 18 ? 36 : text.length > 12 ? 44 : 52;
  doc.save();
  doc.font("Helvetica-Bold").fontSize(fontSize).fillColor("#1e3a8a");
  doc.opacity(0.06);
  const stepX = 200;
  const stepY = 140;
  for (let row = -1; row < 6; row += 1) {
    for (let col = -1; col < 6; col += 1) {
      const cx = col * stepX + 80;
      const cy = row * stepY + 100;
      doc.save();
      doc.translate(cx, cy);
      doc.rotate(-32);
      doc.text(text, -100, -20, { width: 220, align: "center" });
      doc.restore();
    }
  }
  doc.restore();
  doc.opacity(1);
  doc.fillColor("#000000");
}

/**
 * @param {import("pdfkit")} doc
 * @param {string} watermarkText
 * @param {"auto"|"text"|"image"} mode
 */
function drawWatermarkLayer(doc, pageW, pageH, imagePath, watermarkText, mode) {
  if (mode === "text") {
    drawTextWatermark(doc, pageW, pageH, watermarkText);
    return;
  }
  if (mode === "image") {
    if (!imagePath) {
      drawTextWatermark(doc, pageW, pageH, watermarkText);
      return;
    }
    doc.save();
    doc.opacity(0.12);
    const ok = drawImageIfExists(doc, imagePath, 0, 0, pageW, pageH);
    doc.restore();
    doc.opacity(1);
    if (!ok) drawTextWatermark(doc, pageW, pageH, watermarkText);
    return;
  }
  /* auto */
  if (!imagePath) {
    drawTextWatermark(doc, pageW, pageH, watermarkText);
    return;
  }
  doc.save();
  doc.opacity(0.12);
  const ok = drawImageIfExists(doc, imagePath, 0, 0, pageW, pageH);
  doc.restore();
  doc.opacity(1);
  if (!ok) drawTextWatermark(doc, pageW, pageH, watermarkText);
}

function honorificLabel(student) {
  const h = typeof student.honorific === "string" ? student.honorific.trim() : "";
  if (h) return `${h} :`;
  return "Mr./Ms./Mrs. :";
}

function certDisplayNumber(student, certificateId) {
  const serial = typeof student.certificateSerial === "string" ? student.certificateSerial.trim() : "";
  if (serial) return serial;
  return student.registrationNumber || certificateId || "—";
}

function issueDateForCert(student) {
  if (student.certificateIssuedAt) return student.certificateIssuedAt;
  if (student.completionDate) return student.completionDate;
  return new Date();
}

/**
 * @param {{ student: object, certificateId: string, validationUrl: string, res: import("express").Response }} args
 */
export const buildCertificatePdf = async ({ student, certificateId, validationUrl, res }) => {
  const branding = getCertificateBranding();
  const doc = new PDFDocument({ size: A4_LANDSCAPE, margin: 36, autoFirstPage: true });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="certificate-${certificateId}.pdf"`);
  doc.pipe(res);

  const pageW = A4_LANDSCAPE[0];
  const pageH = A4_LANDSCAPE[1];
  const margin = 36;
  const innerW = pageW - margin * 2;

  const watermarkPath = resolveCertificateAssetByKey("watermark");
  drawWatermarkLayer(doc, pageW, pageH, watermarkPath, branding.watermarkText, branding.watermarkMode);

  const borderFramePath = resolveCertificateAssetByKey("borderFrame");
  if (borderFramePath) drawImageIfExists(doc, borderFramePath, 0, 0, pageW, pageH);

  /* Decorative frame (subtle vector frame; skip heavy stroke if a full border image is used) */
  if (!borderFramePath) {
    doc.lineWidth(2.2).strokeColor(COLORS.gold);
    doc.roundedRect(18, 18, pageW - 36, pageH - 36, 2).stroke();
    doc.lineWidth(0.85).strokeColor(COLORS.navy);
    doc.roundedRect(24, 24, pageW - 48, pageH - 48, 2).stroke();
    doc.strokeColor("#000000").lineWidth(1);
  }

  const borderTop = resolveCertificateAssetByKey("borderTop");
  const borderBottom = resolveCertificateAssetByKey("borderBottom");
  if (borderTop) drawImageIfExists(doc, borderTop, margin, 20, innerW, 36);
  if (borderBottom) drawImageIfExists(doc, borderBottom, margin, pageH - 56, innerW, 36);

  const logoPath = resolveCertificateAssetByKey("logoInstitute");
  const logoSize = 76;
  const logoX = margin + 4;
  const logoY = 30;
  if (logoPath) {
    drawImageIfExists(doc, logoPath, logoX, logoY, logoSize, logoSize);
  } else {
    doc.circle(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2 - 2).strokeColor(COLORS.navy).lineWidth(1.2).stroke();
    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor(COLORS.navy)
      .text("LOGO", logoX + 18, logoY + logoSize / 2 - 6, { width: logoSize, align: "center" });
    doc.fillColor("#000000");
  }

  const rightBlockW = 188;
  const rightX = pageW - margin - rightBlockW;
  const certNo = certDisplayNumber(student, certificateId);
  doc.save();
  doc.rect(rightX, 32, rightBlockW - 8, 26).strokeColor(COLORS.redAccent).lineWidth(1).stroke();
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(10).fillColor(COLORS.redAccent);
  doc.text(`Cert. No.: ${certNo}`, rightX + 6, 39, { width: rightBlockW - 20, align: "center" });
  doc.fillColor("#000000").font("Helvetica");

  const photoPath = resolvePhotoPath(student.photoUrl);
  const photoW = 86;
  const photoH = 102;
  const photoX = rightX + (rightBlockW - photoW) / 2 - 4;
  const photoY = 64;
  if (photoPath) {
    try {
      doc.save();
      doc.rect(photoX, photoY, photoW, photoH).clip();
      doc.image(photoPath, photoX, photoY, { fit: [photoW, photoH] });
      doc.restore();
      doc.rect(photoX, photoY, photoW, photoH).strokeColor("#94a3b8").lineWidth(0.8).stroke();
    } catch {
      doc.rect(photoX, photoY, photoW, photoH).strokeColor("#94a3b8").lineWidth(0.8).stroke();
      doc.fontSize(8).fillColor(COLORS.muted).text("Photo unavailable", photoX + 8, photoY + photoH / 2 - 4, {
        width: photoW - 16,
        align: "center"
      });
      doc.fillColor("#000000");
    }
  } else {
    doc.rect(photoX, photoY, photoW, photoH).strokeColor("#94a3b8").lineWidth(0.8).stroke();
    doc.fontSize(8).fillColor(COLORS.muted).text("No photo on file", photoX + 8, photoY + photoH / 2 - 4, {
      width: photoW - 16,
      align: "center"
    });
    doc.fillColor("#000000");
  }

  const headerLeft = logoX + logoSize + 18;
  const headerWidth = rightX - headerLeft - 12;
  let hy = 34;
  doc.font("Helvetica-Bold").fontSize(20).fillColor(COLORS.navy);
  doc.text(branding.instituteName.toUpperCase(), headerLeft, hy, { width: headerWidth, align: "center" });
  hy += 26;
  doc.font("Helvetica").fontSize(8.2).fillColor(COLORS.slate);
  branding.headerSubLines.forEach((line) => {
    doc.text(line, headerLeft, hy, { width: headerWidth, align: "center" });
    hy += 11;
  });
  doc.fillColor("#000000");

  const bannerY = 128;
  const bannerH = 30;
  doc.save();
  doc.roundedRect(margin, bannerY, innerW, bannerH, 3).fill(COLORS.maroon);
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(13.5).fillColor("#fde047");
  doc.text(branding.bannerTitle, margin, bannerY + 8, { width: innerW, align: "center" });
  doc.fillColor("#000000").font("Helvetica");

  const bodyX = margin + 18;
  const bodyW = innerW - 36;
  let y = bannerY + bannerH + 22;
  const lineGap = 4;
  const bodySize = 10.5;

  const nameUpper = String(student.fullName || "").toUpperCase();
  const guardianUpper = String(student.guardianName || "").toUpperCase() || "—";
  const dobStr = formatDmy(student.dob);
  const gradeStr = String(student.grade || "").trim() || "—";
  const centre = String(student.studyCentreName || "").trim() || "—";
  const centreCode = String(student.centreCode || "").trim() || "—";
  const place = String(student.placeOfIssue || "").trim() || "—";

  doc.font("Helvetica").fontSize(bodySize).fillColor("#0f172a");
  doc.text("This Certificate / Diploma is awarded to ", bodyX, y, { continued: true });
  doc.font("Helvetica-Bold").text(honorificLabel(student), { continued: false });
  y = doc.y + lineGap + 2;

  doc.font("Helvetica-Bold").fontSize(12.5).text(nameUpper, bodyX, y, { width: bodyW, align: "left" });
  y = doc.y + lineGap + 6;

  doc.font("Helvetica").fontSize(bodySize);
  doc.text("S/o, D/o, W/o: ", bodyX, y, { continued: true });
  doc.font("Helvetica-Bold").text(guardianUpper, { continued: false });
  y = doc.y + lineGap + 2;

  doc.font("Helvetica")
    .text(`Born on ${dobStr} bearing Registration Number `, bodyX, y, { continued: true })
    .font("Helvetica-Bold")
    .text(String(student.registrationNumber || "—"), { continued: false });
  y = doc.y + lineGap + 2;

  doc.font("Helvetica").text("on successful completion of : ", bodyX, y, { continued: true });
  doc.font("Helvetica-Bold").text(String(student.courseName || "—"), { width: bodyW, continued: false });
  y = doc.y + lineGap + 2;

  doc.font("Helvetica").text(`(Duration ${String(student.courseDuration || "—")})`, bodyX, y);
  y = doc.y + lineGap + 2;

  doc.font("Helvetica")
    .text("With : ", bodyX, y, { continued: true })
    .font("Helvetica-Bold")
    .text(gradeStr, { continued: true })
    .font("Helvetica")
    .text(" grade and has secured ", { continued: true })
    .font("Helvetica-Bold")
    .text(String(student.marks ?? "—"), { continued: true })
    .font("Helvetica")
    .text(" marks.", { continued: false });
  y = doc.y + lineGap + 2;

  doc.font("Helvetica").text("from ", bodyX, y, { continued: true });
  doc.font("Helvetica-Bold").text(centre, { continued: true });
  doc.font("Helvetica").text(` (Centre Code: `, { continued: true });
  doc.font("Helvetica-Bold").text(centreCode, { continued: true });
  doc.font("Helvetica").text(")", { continued: false });
  y = doc.y + lineGap + 14;

  const footerTop = Math.min(y + 8, 418);
  const qrDataUrl = await QRCode.toDataURL(validationUrl);
  const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, "");
  const qrBuffer = Buffer.from(qrBase64, "base64");
  const qrSize = 92;
  const qrX = pageW / 2 - qrSize / 2;
  const qrY = footerTop;

  doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
  doc.font("Helvetica").fontSize(8).fillColor(COLORS.muted);
  doc.text("Scan QR Code", qrX - 10, qrY + qrSize + 2, { width: qrSize + 20, align: "center" });
  doc.fillColor("#000000");

  const issue = issueDateForCert(student);
  doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.redAccent);
  doc.text(`Date of Issue: ${formatDmy(issue)}`, margin + 8, footerTop + 8, { width: 200, align: "left" });
  doc.fillColor("#000000");
  doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
  doc.text(`Place of Issue: ${place}`, margin + 8, footerTop + 24, { width: 220, align: "left" });

  const isoPath = resolveCertificateAssetByKey("logoIso");
  const accredPath = resolveCertificateAssetByKey("logoAccreditation");
  const sealY = footerTop + 52;
  if (isoPath) drawImageIfExists(doc, isoPath, margin + 8, sealY, 56, 56);
  if (accredPath) drawImageIfExists(doc, accredPath, margin + 72, sealY + 6, 52, 44);

  const stampPath = resolveCertificateAssetByKey("signatureStamp");
  const stampW = 150;
  const stampH = 72;
  const stampX = pageW - margin - stampW - 8;
  const stampY = footerTop + 4;
  if (stampPath) {
    drawImageIfExists(doc, stampPath, stampX, stampY, stampW, stampH);
  } else {
    doc.font("Helvetica-Oblique").fontSize(9).fillColor(COLORS.muted);
    doc.text("Add signature-stamp.png\nin assets/certificate", stampX, stampY + 16, {
      width: stampW,
      align: "center"
    });
    doc.fillColor("#000000").font("Helvetica");
  }

  doc.font("Helvetica").fontSize(8).fillColor(COLORS.muted);
  doc.text(branding.verificationHint, margin, qrY + qrSize + 26, { width: innerW, align: "center" });
  doc.text(validationUrl, margin, doc.y + 2, { width: innerW, align: "center" });

  const addrY = Math.min(doc.y + 8, pageH - margin - 52);
  doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.slate);
  doc.text(branding.registeredOffice, margin + 12, addrY, { width: innerW / 2 - 24, align: "left" });
  doc.text(branding.corporateOffice, margin + innerW / 2, addrY, { width: innerW / 2 - 24, align: "left" });

  doc.font("Helvetica-Bold").fontSize(8).fillColor("#0f172a");
  doc.text(branding.signatoryTitle, stampX, stampY + stampH + 4, { width: stampW, align: "center" });

  doc.end();
};
