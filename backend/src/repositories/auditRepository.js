import AuditLog from "../models/AuditLog.js";

const auditRepository = {
  create: (payload) => AuditLog.create(payload)
};

export default auditRepository;
