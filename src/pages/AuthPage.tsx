import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Shield, ArrowRight, CheckCircle, Mail, Lock } from "lucide-react";

export const AuthPage: React.FC = () => {
  const { signInWithEmail, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // If already logged in, redirect away
  React.useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, navigate, redirect]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast("Please enter both email and password.", "error");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      showToast("Administrator access granted.", "success");
      navigate("/admin");
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        showToast("Access Denied: Invalid credentials.", "error");
      } else {
        showToast("Authentication failed. Please verify credentials.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white text-black min-h-[80vh] flex items-center justify-center px-4 py-16 selection:bg-black selection:text-white">
      <div className="max-w-md w-full bg-white border border-black/10 p-8 sm:p-10 space-y-8">
        
        {/* Brand & Header */}
        <div className="text-center space-y-2">
          <span className="font-sans font-extrabold tracking-[0.3em] text-[10px] text-black/40 block uppercase">
            SLATE &amp; RAZOR
          </span>
          <h1 className="text-3xl font-black tracking-tighter uppercase leading-none">
            ADMIN CONSOLE ACCESS
          </h1>
          <p className="text-black/60 text-xs font-light leading-relaxed">
            Exclusive entry portal for authorized shop managers and administrators
          </p>
        </div>

        {/* Credentials Notice */}
        <div className="border border-black/10 bg-neutral-50 p-4 space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-black" />
            <span className="text-[9px] font-bold tracking-widest uppercase text-black/80">ADMIN CREDENTIALS</span>
          </div>
          <div className="text-[11px] text-neutral-600 font-light leading-relaxed space-y-1">
            <p><strong>Email:</strong> <code className="font-mono bg-neutral-100 px-1 py-0.5 rounded text-black text-[10px] select-all">admin@123</code></p>
            <p><strong>Password:</strong> <code className="font-mono bg-neutral-100 px-1 py-0.5 rounded text-black text-[10px] select-all">Admin123@</code></p>
          </div>
        </div>

        {/* Benefits of Admin Account */}
        <div className="space-y-4 py-2 border-y border-black/5">
          <h3 className="text-[9px] font-bold tracking-widest text-black/40 uppercase">
            Administrative Capabilities:
          </h3>
          <ul className="space-y-2 text-xs font-light text-black/70">
            <li className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-black" />
              <span>Manage barber profiles, availability schedules, and services</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-black" />
              <span>Review, reschedule, or cancel any client booking real-time</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-black" />
              <span>Access booking stats, operational logs, and customer records</span>
            </li>
          </ul>
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} className="space-y-4">
          {/* Email input (allows text so admin@123 doesn't trigger standard browser format error) */}
          <div className="space-y-1.5">
            <label className="text-[9px] font-bold tracking-widest uppercase text-black/40 block">
              Admin Email / Identifier
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black/30" />
              <input
                type="text"
                required
                placeholder="e.g. admin@123"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-black/10 text-black text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none font-light tracking-wide"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="text-[9px] font-bold tracking-widest uppercase text-black/40 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black/30" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-black/10 text-black text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none font-light tracking-wide"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white hover:bg-neutral-800 text-[10px] font-bold tracking-widest uppercase py-4.5 rounded-none transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
            >
              {loading ? "VERIFYING CREDENTIALS..." : "SIGN IN AS ADMIN"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            
            <p className="text-[9px] text-center text-black/30 tracking-wider font-light">
              🔒 SSL Secured • Direct Admin Auth Gateway
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
