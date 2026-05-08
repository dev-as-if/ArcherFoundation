import jwt from "jsonwebtoken";

export const protect = (req, _res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next(Object.assign(new Error("Unauthorized"), { statusCode: 401 }));
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return next(Object.assign(new Error("Unauthorized"), { statusCode: 401 }));
  }
};

export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(Object.assign(new Error("Forbidden"), { statusCode: 403 }));
  }
  return next();
};
