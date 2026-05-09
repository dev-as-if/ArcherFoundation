/**
 * Static copy and institute lines for the certificate PDF.
 * Override via environment variables where noted (no JSON required).
 */
export function getCertificateBranding() {
  const splitLines = (value, fallbackLines) => {
    if (!value || typeof value !== "string") return fallbackLines;
    return value
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const instituteName = process.env.CERT_INSTITUTE_NAME || "Archer Technical Institute";

  const headerSubLines = splitLines(process.env.CERT_HEADER_SUBLINES, [
    process.env.CERT_UNIT_LINE || "A Unit of Archer Infotech Pvt. Ltd.",
    process.env.CERT_REG_LINE || "Certificate Bearing No: —",
    "Registered Under Companies Act, 2013",
    "Ministry of Corporate Affairs, New Delhi",
    process.env.CERT_ISO_LINE || "An ISO 9001 : 2015 Certified Institution"
  ]);

  const registeredOffice = process.env.CERT_REGISTERED_OFFICE || "Registered Office: —";
  const corporateOffice = process.env.CERT_CORPORATE_OFFICE || "Corporate Office: —";
  const verificationHint =
    process.env.CERT_VERIFICATION_HINT ||
    "For online verification, scan the QR code or visit the validation page shown in the link.";

  const watermarkText = (process.env.CERT_WATERMARK_TEXT || "CERTIFICATE").trim() || "CERTIFICATE";
  const wm = process.env.CERT_WATERMARK_MODE;
  const watermarkMode = wm === "text" || wm === "image" || wm === "auto" ? wm : "auto";

  return {
    instituteName,
    headerSubLines,
    registeredOffice,
    corporateOffice,
    verificationHint,
    bannerTitle: process.env.CERT_BANNER_TITLE || "Certificate / Diploma",
    signatoryTitle: process.env.CERT_SIGNATORY_TITLE || "Managing Director",
    /** Diagonal tiled text when no image or when CERT_WATERMARK_MODE=text */
    watermarkText,
    /** auto: use watermark.png if present, else text. text: always text. image: image only, fallback text if missing. */
    watermarkMode
  };
}
