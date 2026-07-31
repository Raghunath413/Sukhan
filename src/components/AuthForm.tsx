"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, Loader2, ArrowRight } from "lucide-react";
import { login, register as registerUser } from "@/redux/slices/authSlice";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function AuthForm({ type }: { type: "login" | "register" }) {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { loading, error } = useSelector((s: any) => s.auth);

  const schema = z.object({
    ...(type === "register" && { name: z.string().min(2, "Name too short") }),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    ...(type === "register" && { confirmPassword: z.string() }),
  }).refine(
    (data: any) => type === "login" || data.password === data.confirmPassword,
    { message: "Passwords do not match", path: ["confirmPassword"] }
  );

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: any) => {
    try {
      if (type === "login") {
        await dispatch(login(data)).unwrap();
      } else {
        const { confirmPassword, ...rest } = data;
        await dispatch(registerUser(rest)).unwrap();
      }
      router.replace("/");
    } catch (err) {}
  };

  return (
    <div className="relative min-h-screen flex items-center  overflow-hidden justify-center bg-[#050505] text-white selection:bg-primary/30">
      {/* Background Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[520px] z-10 px-2"
      >
        {/* Header */}
        <div className="text-center mb-4">
          <Link href="/" className="inline-block group">
            <span className="text-3xl font-serif scale-x-125 bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
              Sukhan
            </span>
            <div className="h-[1px] w-0 group-hover:w-full bg-primary transition-all duration-300" />
          </Link>
          <h2 className="text-xl font-medium text-gray-200">
            {type === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-gray-500 mt-1 text-sm">
            {type === "login" ? "Enter your credentials to access your library" : "Join our community of readers and writers"}
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl p-6 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl text-center"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Name Field (Register Only) */}
            {type === "register" && (
              <div className="space-y-1.5">
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                  <input
                    {...register("name")}
                    placeholder="Full Name"
                    className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                  />
                </div>
                {errors.name && <p className="text-[10px] text-red-400 ml-2">{(errors.name as any).message}</p>}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                <input
                  {...register("email")}
                  placeholder="Email address"
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-400 ml-2">{(errors.email as any).message}</p>}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Password"
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl py-3 pl-10 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-[10px] text-red-400 ml-2">{(errors.password as any).message}</p>}
            </div>

            {/* Confirm Password (Register Only) */}
            {type === "register" && (
              <div className="space-y-1.5">
                <input
                  type="password"
                  {...register("confirmPassword")}
                  placeholder="Confirm Password"
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                />
                {errors.confirmPassword && <p className="text-[10px] text-red-400 ml-2">{(errors.confirmPassword as any).message}</p>}
              </div>
            )}

            {/* Submit Button */}
            <button
              disabled={loading}
              className="group relative w-full bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 overflow-hidden"
            >
              <div className="relative z-10 flex items-center justify-center gap-2">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    {type === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </button>

            {/* <GoogleAuthButton text={type === "login" ? "Google" : "Sign up with Google"} /> */}
            
            {/* Footer Link */}
            <p className="text-center mt-2 text-sm text-gray-500">
            {type === "login" ? "Don't have an account?" : "Already a member?"}{" "}
            <Link 
                href={type === "login" ? "/register" : "/login"} 
                className="text-white hover:text-primary transition-colors font-medium ml-1 underline-offset-4 hover:underline"
            >
                {type === "login" ? "Create one now" : "Sign in here"}
            </Link>
            </p>
          </form>
        </div>

      </motion.div>
    </div>
  );
}
