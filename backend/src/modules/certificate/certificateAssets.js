import fs from "fs";
import path from "path";

/** Expected filenames in `assets/certificate` (add your own PNG/SVG-as-PNG files). */
export const CERT_ASSET_FILENAMES = {
  watermark: "watermark.png",
  logoInstitute: "logo-institute.png",
  logoIso: "logo-iso.png",
  logoAccreditation: "logo-accreditation.png",
  signatureStamp: "signature-stamp.png",
  /** Full-page decorative frame (landscape ~ A4 ratio). Drawn behind content. */
  borderFrame: "border-frame.png",
  /** Optional thin strips at top/bottom only (not a full-page frame). */
  borderTop: "border-top.png",
  borderBottom: "border-bottom.png"
};

export function getCertificateAssetsRoot() {
  const rel = process.env.CERTIFICATE_ASSETS_DIR || "assets/certificate";
  return path.resolve(process.cwd(), rel);
}

/**
 * @param {string} filename
 * @returns {string|null} Absolute path if file exists and stays under assets root.
 */
export function resolveCertificateAsset(filename) {
  if (!filename || typeof filename !== "string") return null;
  const safe = path.basename(filename);
  const root = getCertificateAssetsRoot();
  const full = path.resolve(root, safe);
  if (!full.startsWith(root)) return null;
  return fs.existsSync(full) ? full : null;
}

export function resolveCertificateAssetByKey(key) {
  const name = CERT_ASSET_FILENAMES[key];
  return name ? resolveCertificateAsset(name) : null;
}
