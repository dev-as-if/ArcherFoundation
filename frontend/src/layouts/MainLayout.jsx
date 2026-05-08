import { Link } from "react-router-dom";
import { authStore } from "../features/auth/store";

export default function MainLayout({ children }) {
  const { user, logout } = authStore();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
      <nav className="relative z-[100] px-6 py-4 flex items-center justify-between glass sticky top-0 shadow-lg shadow-black/20">
        <Link to="/" className="font-bold text-xl">Archer Institute</Link>
        <div className="flex gap-4 items-center">
          <Link to="/validate">Validate Certificate</Link>
          {user?.role === "Admin" && <Link to="/admin/students">Admin</Link>}
          {user ? <button onClick={logout}>Logout</button> : <Link to="/login">Login</Link>}
        </div>
      </nav>
      <main>{children}</main>
      <footer className="border-t border-white/10 mt-10">
        <div className="max-w-6xl mx-auto px-6 py-10 grid md:grid-cols-4 gap-6 text-sm text-slate-300">
          <div>
            <p className="font-semibold text-white mb-2">Archer Technical Institute</p>
            <p>Transforming learners into industry-ready professionals.</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-2">Programs</p>
            <p>Full Stack Development</p>
            <p>Data Science</p>
            <p>Cyber Security</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-2">Admissions</p>
            <p>Mon-Sat: 9:00 AM - 7:00 PM</p>
            <p>Email: admissions@archerinstitute.edu</p>
            <p>Phone: +91 98XXXXXX10</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-2">Address</p>
            <p>Sector 62, Noida</p>
            <p>Uttar Pradesh, India</p>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 pb-6">© {new Date().getFullYear()} Archer Technical Institute. All rights reserved.</p>
      </footer>
    </div>
  );
}
