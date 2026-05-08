import Student from "../models/Student.js";

const studentRepository = {
  create: (payload) => Student.create(payload),
  /** Returns a random 7-digit string not already used as registrationNumber. */
  suggestUniqueSevenDigitReg: async () => {
    for (let i = 0; i < 80; i += 1) {
      const num = String(Math.floor(1_000_000 + Math.random() * 9_000_000));
      const taken = await Student.findOne({ registrationNumber: num }).select("_id").lean();
      if (!taken) return num;
    }
    throw new Error("Could not generate unique registration number");
  },
  findById: (id) => Student.findById(id),
  findByRegNo: (registrationNumber) => Student.findOne({ registrationNumber }),
  updateById: (id, payload) => Student.findByIdAndUpdate(id, payload, { new: true }),
  deleteById: (id) => Student.findByIdAndDelete(id),
  findByCertificateId: (certificateId) => Student.findOne({ certificateId }),
  searchPaginated: async ({ q, sortBy, order, page, limit }) => {
    const skip = (page - 1) * limit;
    const query = q
      ? {
          $or: [
            { fullName: { $regex: q, $options: "i" } },
            { registrationNumber: { $regex: q, $options: "i" } }
          ]
        }
      : {};
    const [items, total] = await Promise.all([
      Student.find(query)
        .sort({ [sortBy]: order === "asc" ? 1 : -1 })
        .skip(skip)
        .limit(limit),
      Student.countDocuments(query)
    ]);
    return { items, total };
  }
};

export default studentRepository;
