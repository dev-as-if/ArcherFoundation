import User from "../models/User.js";

const userRepository = {
  create: (payload) => User.create(payload),
  findByEmail: (email) => User.findOne({ email })
};

export default userRepository;
