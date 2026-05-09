import Joi from "joi";
import AppError from "../utils/AppError.js";
import studentRepository from "../repositories/studentRepository.js";
import auditRepository from "../repositories/auditRepository.js";

const studentSchema = Joi.object({
  fullName: Joi.string().min(3).required(),
  registrationNumber: Joi.string().required(),
  dob: Joi.date().required(),
  address: Joi.string().required(),
  courseName: Joi.string().required(),
  courseDuration: Joi.string().required(),
  marks: Joi.number().min(0).max(10000).required(),
  guardianName: Joi.string().allow("").default(""),
  honorific: Joi.string().allow("").default(""),
  grade: Joi.string().allow("").default(""),
  studyCentreName: Joi.string().allow("").default(""),
  centreCode: Joi.string().allow("").default(""),
  placeOfIssue: Joi.string().allow("").default(""),
  certificateSerial: Joi.string().allow("").default(""),
  photoUrl: Joi.string().allow(""),
  admissionDate: Joi.date().required(),
  completionDate: Joi.date().required()
});

const studentService = {
  async suggestRegistrationNumber() {
    return studentRepository.suggestUniqueSevenDigitReg();
  },
  async create(payload, actorId) {
    const { error, value } = studentSchema.validate(payload);
    if (error) throw new AppError(error.message, 422);
    const exists = await studentRepository.findByRegNo(value.registrationNumber);
    if (exists) throw new AppError("Registration number already exists", 409);
    const student = await studentRepository.create(value);
    await auditRepository.create({ action: "CREATE_STUDENT", actorId, target: student._id.toString() });
    return student;
  },
  async list(query) {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);
    const sortBy = ["admissionDate", "completionDate"].includes(query.sortBy) ? query.sortBy : "admissionDate";
    const order = query.order === "asc" ? "asc" : "desc";
    return studentRepository.searchPaginated({ q: query.q || "", page, limit, sortBy, order });
  },
  async getById(id) {
    const student = await studentRepository.findById(id);
    if (!student) throw new AppError("Student not found", 404);
    return student;
  },
  async update(id, payload, actorId) {
    const { error, value } = studentSchema.validate(payload);
    if (error) throw new AppError(error.message, 422);
    const student = await studentRepository.updateById(id, value);
    if (!student) throw new AppError("Student not found", 404);
    await auditRepository.create({ action: "UPDATE_STUDENT", actorId, target: id });
    return student;
  },
  async remove(id, actorId) {
    const student = await studentRepository.deleteById(id);
    if (!student) throw new AppError("Student not found", 404);
    await auditRepository.create({ action: "DELETE_STUDENT", actorId, target: id });
    return student;
  }
};

export default studentService;
