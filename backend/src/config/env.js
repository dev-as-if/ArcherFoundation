import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const cwdEnv = path.resolve(process.cwd(), ".env");
const parentEnv = path.resolve(process.cwd(), "..", ".env");

if (fs.existsSync(cwdEnv)) {
  dotenv.config({ path: cwdEnv });
} else if (fs.existsSync(parentEnv)) {
  dotenv.config({ path: parentEnv });
} else {
  dotenv.config();
}

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "dev-only-secret-change-in-production";
}
