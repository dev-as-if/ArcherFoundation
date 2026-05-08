import { createCaptcha, verifyCaptcha } from "../utils/captchaStore.js";

describe("captcha store", () => {
  test("captcha validates correct answer", async () => {
    const captcha = createCaptcha();
    const [a, , b] = captcha.question.split(" ");
    const answer = Number(a) + Number(b);
    const ok = verifyCaptcha(captcha.token, String(answer));
    expect(ok).toBe(true);
  });
});
