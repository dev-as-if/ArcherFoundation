import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import logger from "./src/config/logger.js";
import "./src/config/env.js";

const PORT = process.env.PORT || 5000;

const bootstrap = async () => {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`Backend running on port ${PORT}`);
  });
};

bootstrap().catch((error) => {
  logger.error(`Failed to start server: ${error.message}`);
  process.exit(1);
});
