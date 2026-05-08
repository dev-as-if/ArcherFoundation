import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { authStore } from "../features/auth/store";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export default function LoginPage() {
  const setAuth = authStore((s) => s.setAuth);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/auth/login", values);
      setAuth(data.data);
      toast.success("Welcome back");
      navigate(data.data.user.role === "Admin" ? "/admin/students" : "/");
    } catch (error) {
      toast.error(String(error));
    }
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto py-20 px-6">
        <form onSubmit={handleSubmit(onSubmit)} className="glass rounded-xl p-6 space-y-4">
          <h2 className="text-2xl font-semibold">Admin Login</h2>
          <input {...register("email")} placeholder="Email" className="w-full p-3 rounded bg-slate-900" />
          {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
          <input {...register("password")} type="password" placeholder="Password" className="w-full p-3 rounded bg-slate-900" />
          {errors.password && <p className="text-red-400 text-sm">{errors.password.message}</p>}
          <button disabled={isSubmitting} className="w-full bg-indigo-500 rounded p-3">Sign in</button>
        </form>
      </div>
    </MainLayout>
  );
}
