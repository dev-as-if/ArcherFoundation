import jwt from "jsonwebtoken";

const SECRET_GET = () => process.env.JWT_SECRET || "dev-only-secret-change-in-production";

/** Stateless captcha signed with JWT (works behind load balancers / serverless-ish deploys). */
export const createCaptcha = () => {
  const a = Math.ceil(Math.random() * 9);
  const b = Math.ceil(Math.random() * 9);
  const answer = String(a + b);
  const token = jwt.sign({ typ: "captcha", ans: answer }, SECRET_GET(), { expiresIn: "5m" });
  return { token, question: `${a} + ${b} = ?` };
};

export const verifyCaptcha = (token, answer) => {
  if (!token || answer === undefined || answer === null) return false;
  try {
    const payload = jwt.verify(String(token).trim(), SECRET_GET(), { algorithms: ["HS256"] });
    if (payload?.typ !== "captcha" || typeof payload?.ans !== "string") return false;
    return payload.ans === String(answer).trim();
  } catch {
    return false;
  }
};
