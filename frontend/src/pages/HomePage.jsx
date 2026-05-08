import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import MainLayout from "../layouts/MainLayout";

const slides = [
  {
    title: "Future-Ready Learning Ecosystem",
    subtitle: "Job-aligned curriculum with real capstone projects and interview prep.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "Industry Mentors and Advanced Labs",
    subtitle: "Live mentoring by experts from product companies and startup ecosystems.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "Verified Certificates with QR Validation",
    subtitle: "Instantly verifiable digital credentials trusted by recruiters.",
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1400&q=80"
  }
];

const highlights = [
  { title: "Placement Assistance", description: "Mock interviews, resume clinics, and referrals." },
  { title: "Hybrid Learning", description: "Weekday online batches and weekend on-campus labs." },
  { title: "Research Clubs", description: "AI, cloud, and cybersecurity innovation circles." },
  { title: "Global Certifications", description: "Mapped pathways to international certifications." }
];

const testimonials = [
  { name: "Riya Sharma", role: "MERN Graduate", quote: "The structured roadmap helped me land my first developer role in 7 months." },
  { name: "Aditya Menon", role: "Cloud Engineer", quote: "Mentorship quality and practical labs are at a different level." },
  { name: "Neha Batra", role: "Data Analyst", quote: "The institute's project-based style made my portfolio stand out." }
];

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <MainLayout>
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-6">
        <div className="relative rounded-3xl overflow-hidden min-h-[420px]">
          <img src={slides[activeSlide].image} alt="Institute" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-slate-950/55" />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 p-10 md:p-14">
            <h1 className="text-4xl md:text-5xl font-bold max-w-3xl">{slides[activeSlide].title}</h1>
            <p className="text-slate-100 mt-4 max-w-2xl">{slides[activeSlide].subtitle}</p>
            <div className="mt-8 flex gap-3">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2.5 rounded-full transition-all ${idx === activeSlide ? "w-8 bg-white" : "w-2.5 bg-white/50"}`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-3xl font-semibold mb-5">Why Archer Technical Institute</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {highlights.map((item) => (
            <div key={item.title} className="glass rounded-xl p-5">
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-slate-300 mt-2">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="glass rounded-2xl p-8">
          <h3 className="text-2xl font-semibold">Programs in Demand</h3>
          <div className="grid md:grid-cols-3 gap-4 mt-5">
            {["Full Stack MERN", "Data Science and AI", "Cyber Security", "DevOps and Cloud", "UI/UX Engineering", "Python Backend"].map((course) => (
              <div key={course} className="bg-white/10 rounded-xl p-4">
                <p className="font-medium">{course}</p>
                <p className="text-xs text-slate-300 mt-1">Live projects, mentorship, and portfolio support.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <h3 className="text-2xl font-semibold mb-5">Student Testimonials</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <div key={t.name} className="glass rounded-xl p-5">
              <p className="text-slate-100">"{t.quote}"</p>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="text-xs text-slate-400">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="rounded-2xl bg-indigo-600 p-8 text-center">
          <h3 className="text-2xl font-bold">Admissions Open for 2026 Batches</h3>
          <p className="text-indigo-100 mt-2">Learn, build, get certified, and launch your tech career confidently.</p>
        </div>
      </section>
    </MainLayout>
  );
}
