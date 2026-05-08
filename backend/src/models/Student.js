import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, index: true },
    registrationNumber: { type: String, required: true, unique: true, index: true },
    dob: { type: Date, required: true },
    address: { type: String, required: true },
    courseName: { type: String, required: true },
    courseDuration: { type: String, required: true },
    marks: { type: Number, required: true },
    photoUrl: { type: String, default: "" },
    admissionDate: { type: Date, required: true },
    completionDate: { type: Date, required: true },
    certificateId: { type: String, unique: true, sparse: true },
    certificateIssuedAt: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);
