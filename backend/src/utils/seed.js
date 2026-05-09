import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import "../config/env.js";

const run = async () => {
  await connectDB();
  await User.deleteMany({});
  await Student.deleteMany({});
  const password = await bcrypt.hash("Admin@123", 10);
  await User.create({
    fullName: "Institute Admin",
    email: "admin@institute.com",
    password,
    role: "Admin"
  });
  await Student.create({
    fullName: "Aarav Kumar",
    registrationNumber: "ATI-2026-001",
    dob: "2004-03-21",
    address: "New Delhi",
    courseName: "Full Stack MERN",
    courseDuration: "12 Months",
    marks: 92,
    guardianName: "Sample Guardian",
    honorific: "Mr.",
    grade: "A",
    studyCentreName: "Archer Study Centre",
    centreCode: "ARC/DL/001",
    placeOfIssue: "New Delhi",
    certificateSerial: "853389",
    admissionDate: "2025-01-15",
    completionDate: "2025-12-20",
    certificateId: "CERT-ATI2026001",
    certificateIssuedAt: new Date()
  });
  console.log("Seed complete");
  process.exit(0);
};

run();
