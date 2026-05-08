import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";
import studentService from "../services/studentService.js";

export const suggestRegistration = asyncHandler(async (_req, res) => {
  const registrationNumber = await studentService.suggestRegistrationNumber();
  return ok(res, { registrationNumber }, "Suggested registration number");
});

export const createStudent = asyncHandler(async (req, res) => {
  const photoUrl = req.file ? `/uploads/${req.file.filename}` : "";
  const student = await studentService.create({ ...req.body, marks: Number(req.body.marks), photoUrl }, req.user.id);
  return ok(res, student, "Student created");
});

export const listStudents = asyncHandler(async (req, res) => {
  const data = await studentService.list(req.query);
  return ok(res, data, "Students fetched");
});

export const getStudent = asyncHandler(async (req, res) => {
  const student = await studentService.getById(req.params.id);
  return ok(res, student, "Student fetched");
});

export const updateStudent = asyncHandler(async (req, res) => {
  const photoUrl = req.file ? `/uploads/${req.file.filename}` : req.body.photoUrl;
  const student = await studentService.update(
    req.params.id,
    { ...req.body, marks: Number(req.body.marks), photoUrl },
    req.user.id
  );
  return ok(res, student, "Student updated");
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await studentService.remove(req.params.id, req.user.id);
  return ok(res, student, "Student deleted");
});
