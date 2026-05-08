import authService from "../services/authService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";
import { createCaptcha } from "../utils/captchaStore.js";

export const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  return ok(res, data, "Registered successfully");
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  return ok(res, data, "Logged in successfully");
});

export const getCaptcha = asyncHandler(async (_req, res) => {
  return ok(res, createCaptcha(), "Captcha generated");
});
