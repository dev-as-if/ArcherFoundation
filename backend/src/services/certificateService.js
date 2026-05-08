import crypto from "crypto";
import AppError from "../utils/AppError.js";
import studentRepository from "../repositories/studentRepository.js";
import { buildCertificatePdf } from "../modules/certificate/certificatePdfBuilder.js";
import { verifyCaptcha } from "../utils/captchaStore.js";

const generateCertificateId = (student) =>
  `CERT-${crypto.createHash("sha1").update(`${student.registrationNumber}${student.completionDate}`).digest("hex").slice(0, 12).toUpperCase()}`;

const ensureCertificateIssued = async (student) => {
  if (student.certificateId) return student;
  student.certificateId = generateCertificateId(student);
  student.certificateIssuedAt = new Date();
  await student.save();
  return student;
};

const toDateOnlyUtc = (isoLike) => {
  const d = new Date(isoLike);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const certificateService = {
  async generateForStudent(studentId, req, res) {
    const student = await studentRepository.findById(studentId);
    if (!student) throw new AppError("Student not found", 404);
    await ensureCertificateIssued(student);
    const certificateId = student.certificateId;
    const baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:5173";
    const validationUrl = `${baseUrl}/validate?certificateId=${certificateId}`;
    await buildCertificatePdf({ student, certificateId, validationUrl, res });
  },
  async validateByCertificateId(certificateId) {
    const id = certificateId ? decodeURIComponent(String(certificateId).trim()) : "";
    if (!id) throw new AppError("Invalid certificate", 404);
    const student = await studentRepository.findByCertificateId(id);
    if (!student) throw new AppError("Invalid certificate", 404);
    return student;
  },
  async generateForCertificateId(certificateId, res) {
    const id = certificateId ? decodeURIComponent(String(certificateId).trim()) : "";
    if (!id) throw new AppError("Invalid certificate", 404);
    const student = await studentRepository.findByCertificateId(id);
    if (!student) throw new AppError("Invalid certificate", 404);
    const baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:5173";
    const validationUrl = `${baseUrl}/validate?certificateId=${id}`;
    await buildCertificatePdf({ student, certificateId: id, validationUrl, res });
  },
  async validateManual(body) {
    const registrationNumberRaw = typeof body.registrationNumber === "string" ? body.registrationNumber.trim() : "";
    const fullNameRaw = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const dobRaw = typeof body.dob === "string" ? body.dob.trim() : "";
    const captchaAnswer = body.captchaAnswer;
    /** New field + legacy alias from older frontend. */
    const captchaToken =
      typeof body.captchaToken === "string" && body.captchaToken.trim()
        ? body.captchaToken.trim()
        : typeof body.captchaId === "string" && body.captchaId.trim().startsWith("eyJ")
          ? body.captchaId.trim()
          : "";
    const validCaptcha = verifyCaptcha(captchaToken, captchaAnswer);
    if (!validCaptcha) throw new AppError("Invalid captcha", 400);

    const reg = registrationNumberRaw;
    if (reg) {
      const student = await studentRepository.findByRegNo(reg);
      if (!student) throw new AppError("Invalid certificate", 404);
      await ensureCertificateIssued(student);
      return student;
    }

    if (!fullNameRaw || !dobRaw) {
      throw new AppError("Provide registration number, or full name and date of birth", 422);
    }

    const matched = await studentRepository.searchPaginated({
      q: fullNameRaw,
      sortBy: "admissionDate",
      order: "desc",
      page: 1,
      limit: 50
    });
    const student = matched.items.find((s) => toDateOnlyUtc(s.dob) === dobRaw);
    if (!student) throw new AppError("Invalid certificate", 404);
    await ensureCertificateIssued(student);
    return student;
  }
};

export default certificateService;
