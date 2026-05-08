import logger from "../config/logger.js";

const errorMiddleware = (err, _req, res, _next) => {
  logger.error(err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
};

export default errorMiddleware;
