import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Store,
  Layers,
} from "lucide-react";

// API Base URL configuration: checks VITE_API_URL, VITE_BACKEND_URL, REACT_APP_API_URL, or defaults to localhost:5000
const API_BASE_URL =
  import.meta.env?.VITE_API_URL ||
  import.meta.env?.VITE_BACKEND_URL ||
  (typeof process !== "undefined" && process.env?.REACT_APP_API_URL) ||
  "http://localhost:5000";

// Axios instance with mandatory withCredentials: true for httpOnly cookie management
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const Login = () => {
  const navigate = useNavigate();

  // Form States
  const [email, setEmail] = useState(() => {
    return localStorage.getItem("admin_remembered_email") || "";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    return Boolean(localStorage.getItem("admin_remembered_email"));
  });
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  // Interaction / Async States
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Status & Notification Alert
  const [alert, setAlert] = useState(null); // { type: 'error' | 'success' | 'warning', title: string, message: string }
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // CapsLock Detection
  const handlePasswordKeyUp = (e) => {
    if (e.getModifierState) {
      setIsCapsLockOn(e.getModifierState("CapsLock"));
    }
  };

  // Helper to extract clean error messages from server response
  const parseApiError = (error, defaultMsg) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const message = data?.message || error.message || defaultMsg;
    return { status, message, data };
  };

  // ---------------------------------------------------------------------------
  // Normal Admin Login (POST /auth/admin/normal-login)
  // ---------------------------------------------------------------------------
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loading || loginSuccess) return;
    setAlert(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setAlert({
        type: "error",
        title: "Missing Fields",
        message: "Please enter both your administrator email and password.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setAlert({
        type: "error",
        title: "Invalid Email Format",
        message: "Please provide a valid administrative email address.",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/admin/normal-login", {
        email: trimmedEmail,
        password,
      });

      const { success, message, token, user } = response.data;

      if (success) {
        if (rememberMe) {
          localStorage.setItem("admin_remembered_email", trimmedEmail);
        } else {
          localStorage.removeItem("admin_remembered_email");
        }

        if (token) {
          localStorage.setItem("admin_token", token);
        }
        if (user) {
          localStorage.setItem("admin_user", JSON.stringify(user));
        }

        setLoginSuccess(true);
        setAlert({
          type: "success",
          title: "Login Successful",
          message:
            message || "Admin login successful. Redirecting to dashboard...",
        });

        redirectTimerRef.current = setTimeout(() => {
          navigate("/", { replace: true });
        }, 800);
      } else {
        setAlert({
          type: "error",
          title: "Authentication Failed",
          message: message || "Unable to log in. Please try again.",
        });
      }
    } catch (err) {
      const { status, message } = parseApiError(err, "Failed to authenticate.");

      if (status === 400) {
        setAlert({
          type: "error",
          title: "Validation Error",
          message: message || "Email and password are required.",
        });
      } else if (status === 401) {
        setAlert({
          type: "error",
          title: "Invalid Credentials",
          message:
            message || "The email or password you entered is incorrect.",
        });
      } else if (status === 403) {
        setAlert({
          type: "error",
          title: "Access Denied",
          message:
            message ||
            "Access denied. Only admins can log in through this portal.",
        });
      } else if (status === 429) {
        setAlert({
          type: "warning",
          title: "Rate Limit Exceeded",
          message:
            message ||
            "Too many login attempts. Please wait a few moments before trying again.",
        });
      } else {
        setAlert({
          type: "error",
          title: "Server Communication Error",
          message:
            message ||
            "Unable to connect to the authentication server. Verify server is running on " +
              API_BASE_URL,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden relative z-10">
        {/* =====================================================================
            LEFT COLUMN: Enterprise Brand & Security Presentation (Desktop)
           ===================================================================== */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 p-10 flex-col justify-between border-r border-slate-800/80 relative">
          <div>
            {/* Logo & Portal Badge */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  AdminCommerce
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                    Pro
                  </span>
                </h1>
                <p className="text-xs text-slate-400">
                  Enterprise Operations Platform
                </p>
              </div>
            </div>

            {/* Headline and Value Proposition */}
            <div className="mt-12 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Secure Admin Authentication</span>
              </div>
              <h2 className="text-2xl font-bold text-white leading-snug">
                Restricted Administrative Control Center
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Authorized management console for e-commerce products, live
                catalog categories, customer users, and operational analytics.
              </p>
            </div>

            {/* Security Pillars Cards */}
            <div className="mt-8 space-y-3">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">
                    Role-Based Access Control
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Strict administrator role verification before granting
                    dashboard access.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0 mt-0.5">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">
                    HttpOnly Encrypted Session
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Secured with strict SameSite credentials cookie exchange.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">
                    Audit & Rate Protection
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Rate-limiting guards against brute force intrusions
                    automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Security Status Badge */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              API Server Online
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              v2.4.0-TLS
            </span>
          </div>
        </div>

        {/* =====================================================================
            RIGHT COLUMN: Admin Login Form
           ===================================================================== */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Dynamic Alert Banner */}
          <AnimatePresence mode="wait">
            {alert && (
              <motion.div
                key={alert.title + alert.message}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-xl border flex items-start gap-3 text-sm ${
                  alert.type === "success"
                    ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
                    : alert.type === "warning"
                    ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
                    : "bg-rose-950/40 border-rose-500/40 text-rose-200"
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {alert.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : alert.type === "warning" ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-400" />
                  )}
                </div>
                <div className="flex-1">
                  {alert.title && (
                    <h4 className="font-semibold text-xs uppercase tracking-wider mb-0.5">
                      {alert.title}
                    </h4>
                  )}
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Admin Portal Login
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Enter your administrator email and password to access the
                dashboard.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
                >
                  Corporate Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={loading || loginSuccess}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password Input with Visibility Toggle & CapsLock Detection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Master Password
                  </label>
                  {isCapsLockOn && (
                    <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Caps Lock is ON
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    disabled={loading || loginSuccess}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={handlePasswordKeyUp}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-11 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors focus:outline-none cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading || loginSuccess}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500/30 cursor-pointer"
                  />
                  <span className="text-xs text-slate-400 hover:text-slate-300">
                    Remember corporate email
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || loginSuccess}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : loginSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Authenticated! Redirecting...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Admin Panel</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Restricted Access Warning Footer */}
            <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
              <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                Authorized administrators only. All sessions are logged &
                monitored.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
