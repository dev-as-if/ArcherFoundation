import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Joi from "joi";
import AppError from "../utils/AppError.js";
import userRepository from "../repositories/userRepository.js";

const registerSchema = Joi.object({
  fullName: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("Admin", "Student").default("Student")
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || "dev-only-secret-change-in-production",
    { expiresIn: "1d" }
  );

const authService = {
  async register(payload) {
    const { error, value } = registerSchema.validate(payload);
    if (error) throw new AppError(error.message, 422);
    const existing = await userRepository.findByEmail(value.email);
    if (existing) throw new AppError("Email already exists", 409);
    const password = await bcrypt.hash(value.password, 10);
    const user = await userRepository.create({ ...value, password });
    const safeUser = { _id: user._id, fullName: user.fullName, email: user.email, role: user.role };
    return { token: signToken(user), user: safeUser };
  },
  async login(payload) {
    const { error, value } = loginSchema.validate(payload);
    if (error) throw new AppError(error.message, 422);
    const user = await userRepository.findByEmail(value.email);
    if (!user) throw new AppError("Invalid credentials", 401);
    const matched = await bcrypt.compare(value.password, user.password);
    if (!matched) throw new AppError("Invalid credentials", 401);
    const safeUser = { _id: user._id, fullName: user.fullName, email: user.email, role: user.role };
    return { token: signToken(user), user: safeUser };
  }
};

export default authService;
