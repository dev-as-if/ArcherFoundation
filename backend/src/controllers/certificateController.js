import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";
import certificateService from "../services/certificateService.js";

export const generateCertificate = asyncHandler(async (req, res) => {
  await certificateService.generateForStudent(req.params.studentId, req, res);
});

export const validateById = asyncHandler(async (req, res) => {
  const student = await certificateService.validateByCertificateId(req.query.certificateId);
  return ok(res, student, "Certificate valid");
});

export const previewById = asyncHandler(async (req, res) => {
  await certificateService.generateForCertificateId(req.params.certificateId, res);
});

export const validateManual = asyncHandler(async (req, res) => {
  const student = await certificateService.validateManual(req.body);
  return ok(res, student, "Certificate valid");
});
