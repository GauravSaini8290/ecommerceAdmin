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
  ArrowLeft,
  RotateCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  Store,
  Layers,
  Check,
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

  // Authentication Flow State: Step 1 (Credentials) vs Step 2 (OTP Verification)
  const [step, setStep] = useState(1);

  // Step 1 Form States
  const [email, setEmail] = useState(() => {
    return localStorage.getItem("admin_remembered_email") || "";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    return Boolean(localStorage.getItem("admin_remembered_email"));
  });
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  // Step 2 OTP States
  const [userId, setUserId] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(60);
  const [remainingAttempts, setRemainingAttempts] = useState(null);

  // Interaction / Async States
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Status & Notification Alert
  const [alert, setAlert] = useState(null); // { type: 'error' | 'success' | 'warning', title: string, message: string }

  // Refs for OTP Input navigation
  const otpInputsRef = useRef([]);

  // Auto-focus first OTP field when entering Step 2
  useEffect(() => {
    if (step === 2) {
      const timer = setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Resend Countdown Timer (60s cooldown)
  useEffect(() => {
    let interval = null;
    if (step === 2 && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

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
  // STEP 1: Admin Credentials Verification (POST /auth/admin/login)
  // ---------------------------------------------------------------------------
  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    // Client-side validation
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
      const response = await api.post("/auth/admin/login", {
        email: trimmedEmail,
        password: password,
      });

      const { success, message, userId: resUserId, email: resEmail } = response.data;

      if (success) {
        // Save or remove remembered email
        if (rememberMe) {
          localStorage.setItem("admin_remembered_email", trimmedEmail);
        } else {
          localStorage.removeItem("admin_remembered_email");
        }

        setUserId(resUserId || "");
        setAuthEmail(resEmail || trimmedEmail);
        setStep(2);
        setResendTimer(60);
        setRemainingAttempts(null);
        setOtp(["", "", "", "", "", ""]);

        setAlert({
          type: "success",
          title: "OTP Dispatched",
          message:
            message || "OTP sent successfully to your registered email address.",
        });
      } else {
        setAlert({
          type: "error",
          title: "Authentication Failed",
          message: message || "Unable to proceed to OTP verification.",
        });
      }
    } catch (err) {
      const { status, message } = parseApiError(err, "Failed to authenticate.");

      if (status === 400) {
        setAlert({
          type: "error",
          title: "Validation Error",
          message: message || "Missing email or password.",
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
            "Access restricted. This portal is only accessible to verified administrators.",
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

  // ---------------------------------------------------------------------------
  // STEP 2: OTP Verification (POST /auth/admin/verify-otp)
  // ---------------------------------------------------------------------------
  const submitOtpVerification = async (otpCode) => {
    if (verifying || loginSuccess) return;

    if (!otpCode || otpCode.length !== 6) {
      setAlert({
        type: "error",
        title: "Incomplete Code",
        message: "Please enter the complete 6-digit verification code.",
      });
      return;
    }

    setVerifying(true);
    setAlert(null);

    try {
      const response = await api.post("/auth/admin/verify-otp", {
        email: authEmail || email,
        userId: userId,
        otp: otpCode,
      });

      const { success, message, token, user } = response.data;

      if (success) {
        setLoginSuccess(true);
        setAlert({
          type: "success",
          title: "Verification Successful",
          message: message || "Admin login successful. Redirecting to dashboard...",
        });

        // Store session tokens and user info if available in response
        if (token) {
          localStorage.setItem("admin_token", token);
        }
        if (user) {
          localStorage.setItem("admin_user", JSON.stringify(user));
        }

        // Redirect after brief visual confirmation
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 1000);
      } else {
        setAlert({
          type: "error",
          title: "Verification Failed",
          message: message || "Failed to verify OTP code.",
        });
      }
    } catch (err) {
      const { status, message, data } = parseApiError(
        err,
        "Failed to verify OTP code."
      );

      const attemptsLeft =
        data?.remainingAttempts !== undefined
          ? data.remainingAttempts
          : null;

      if (attemptsLeft !== null) {
        setRemainingAttempts(attemptsLeft);
      }

      if (status === 400) {
        const attemptsMsg =
          attemptsLeft !== null
            ? ` (${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} remaining)`
            : "";
        setAlert({
          type: "error",
          title: "Invalid Verification Code",
          message: (message || "Invalid or expired OTP.") + attemptsMsg,
        });
      } else if (status === 404) {
        setAlert({
          type: "error",
          title: "Account Not Found",
          message:
            message ||
            "Administrator account could not be found. Please restart the login process.",
        });
      } else {
        setAlert({
          type: "error",
          title: "Verification Error",
          message: message || "An unexpected error occurred during OTP verification.",
        });
      }
    } finally {
      setVerifying(false);
    }
  };

  // ---------------------------------------------------------------------------
  // STEP 3: Resend OTP (POST /auth/admin/resend-otp)
  // ---------------------------------------------------------------------------
  const handleResendOtp = async () => {
    if (resendTimer > 0 || resending || verifying) return;

    setResending(true);
    setAlert(null);

    try {
      const response = await api.post("/auth/admin/resend-otp", {
        email: authEmail || email,
        userId: userId,
      });

      const { success, message, userId: newUserId, email: newEmail } =
        response.data;

      if (success) {
        if (newUserId) setUserId(newUserId);
        if (newEmail) setAuthEmail(newEmail);

        // Reset inputs and start fresh 60s cooldown
        setOtp(["", "", "", "", "", ""]);
        setResendTimer(60);
        setRemainingAttempts(null);
        otpInputsRef.current[0]?.focus();

        setAlert({
          type: "success",
          title: "New Code Dispatched",
          message:
            message ||
            "A new OTP has been sent to your registered email address.",
        });
      } else {
        setAlert({
          type: "error",
          title: "Resend Failed",
          message: message || "Could not resend OTP. Please try again.",
        });
      }
    } catch (err) {
      const { message } = parseApiError(err, "Failed to resend OTP.");
      setAlert({
        type: "error",
        title: "Resend Error",
        message: message || "Could not generate a new OTP. Please try again shortly.",
      });
    } finally {
      setResending(false);
    }
  };

  // ---------------------------------------------------------------------------
  // OTP Input Field Handlers (6-digit keypad, paste, arrows, backspace)
  // ---------------------------------------------------------------------------
  const handleOtpChange = (index, value) => {
    // Only accept numeric inputs
    const cleaned = value.replace(/\D/g, "");

    if (!cleaned) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    const char = cleaned.slice(-1);
    const updated = [...otp];
    updated[index] = char;
    setOtp(updated);

    // Auto advance to next box
    if (index < 5 && char) {
      otpInputsRef.current[index + 1]?.focus();
    }

    // Auto verify when all 6 digits are provided
    if (updated.every((d) => d !== "")) {
      submitOtpVerification(updated.join(""));
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        otpInputsRef.current[index - 1]?.focus();
        const updated = [...otp];
        updated[index - 1] = "";
        setOtp(updated);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const updated = [...otp];
    for (let i = 0; i < 6; i++) {
      updated[i] = pasted[i] || "";
    }
    setOtp(updated);

    const nextIndex = Math.min(pasted.length, 5);
    otpInputsRef.current[nextIndex]?.focus();

    if (pasted.length === 6) {
      submitOtpVerification(pasted);
    }
  };

  // Go back from Step 2 to Step 1
  const handleBackToStep1 = () => {
    setStep(1);
    setAlert(null);
    setOtp(["", "", "", "", "", ""]);
  };

  // Helper to mask email for security display (e.g. ad***@domain.com)
  const getMaskedEmail = (rawEmail) => {
    if (!rawEmail) return "";
    const [user, domain] = rawEmail.split("@");
    if (!domain) return rawEmail;
    if (user.length <= 2) return `${user[0]}*@${domain}`;
    return `${user.slice(0, 2)}${"*".repeat(Math.min(user.length - 2, 4))}@${domain}`;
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
            LEFT COLUMN: High-Tech Enterprise Brand & Security Presentation (Desktop)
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
                <p className="text-xs text-slate-400">Enterprise Operations Platform</p>
              </div>
            </div>

            {/* Headline and Value Proposition */}
            <div className="mt-12 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>2-Step MFA Zero-Trust Architecture</span>
              </div>
              <h2 className="text-2xl font-bold text-white leading-snug">
                Restricted Administrative Control Center
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Authorized management console for e-commerce products, live catalog categories, customer users, and operational analytics.
              </p>
            </div>

            {/* Security Pillars Cards */}
            <div className="mt-8 space-y-3">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">2-Factor Authentication</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Dynamic time-based OTP sent to registered corporate email address.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0 mt-0.5">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">HttpOnly Encrypted Session</h4>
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
                  <h4 className="text-xs font-semibold text-slate-200">Audit & Rate Protection</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Rate-limiting guards against brute force intrusions automatically.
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
            <span className="font-mono text-[11px] text-slate-500">v2.4.0-TLS</span>
          </div>
        </div>

        {/* =====================================================================
            RIGHT COLUMN: Responsive Dynamic Authentication Form (Step 1 & Step 2)
           ===================================================================== */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          
          {/* Top Progress Stepper */}
          <div className="mb-8">
            <div className="flex items-center justify-between max-w-xs mx-auto mb-3">
              {/* Step 1 Indicator */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === 1
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-2 ring-blue-400/40"
                      : "bg-emerald-500 text-white"
                  }`}
                >
                  {step > 1 ? <Check className="w-4 h-4" /> : "1"}
                </div>
                <span
                  className={`text-xs font-medium ${
                    step === 1 ? "text-white" : "text-slate-400"
                  }`}
                >
                  Credentials
                </span>
              </div>

              {/* Connecting Line */}
              <div
                className={`flex-1 h-0.5 mx-3 transition-colors ${
                  step === 2 ? "bg-emerald-500" : "bg-slate-800"
                }`}
              />

              {/* Step 2 Indicator */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === 2
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-2 ring-blue-400/40"
                      : "bg-slate-800 text-slate-500"
                  }`}
                >
                  2
                </div>
                <span
                  className={`text-xs font-medium ${
                    step === 2 ? "text-white" : "text-slate-500"
                  }`}
                >
                  2FA OTP
                </span>
              </div>
            </div>
          </div>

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
                  <p className="text-xs sm:text-sm leading-relaxed">{alert.message}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Content Switching with Framer Motion */}
          <AnimatePresence mode="wait">
            {step === 1 ? (
              // ===============================================================
              // STEP 1: CREDENTIALS FORM
              // ===============================================================
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Admin Portal Login
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Enter your verified credentials to request a 2FA authentication code.
                  </p>
                </div>

                <form onSubmit={handleCredentialsSubmit} className="space-y-5">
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
                        disabled={loading}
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
                        disabled={loading}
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
                        className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500/30 cursor-pointer"
                      />
                      <span className="text-xs text-slate-400 hover:text-slate-300">
                        Remember corporate email
                      </span>
                    </label>

                    <span className="text-xs text-slate-500">
                      Step 1 of 2
                    </span>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <RotateCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue to OTP Verification</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Restricted Access Warning Footer */}
                <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
                  <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    Authorized administrators only. All sessions are logged & monitored.
                  </p>
                </div>
              </motion.div>
            ) : (
              
              // STEP 2: TWO-STEP OTP VERIFICATION
              
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6">
                  {/* Back button */}
                  <button
                    onClick={handleBackToStep1}
                    disabled={verifying || loginSuccess}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-3 cursor-pointer group disabled:opacity-50"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    <span>Back to Credentials</span>
                  </button>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                    Enter OTP Code
                    <KeyRound className="w-6 h-6 text-blue-400" />
                  </h2>
                  
                  {/* Email confirmation and change button */}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <p className="text-sm text-slate-400">
                      Code dispatched to:
                    </p>
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20">
                      {getMaskedEmail(authEmail || email)}
                    </span>
                    <button
                      type="button"
                      onClick={handleBackToStep1}
                      disabled={verifying || loginSuccess}
                      className="text-xs text-blue-400 hover:text-blue-300 underline cursor-pointer disabled:opacity-50"
                    >
                      Change
                    </button>
                  </div>
                </div>

                {/* 6-Digit OTP Keypad Input */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3 text-center sm:text-left">
                      6-Digit Security Passcode
                    </label>

                    <div
                      className="flex justify-between gap-2 sm:gap-3"
                      onPaste={handleOtpPaste}
                    >
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => (otpInputsRef.current[index] = el)}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          autoComplete="one-time-code"
                          disabled={verifying || loginSuccess}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          aria-label={`Digit ${index + 1}`}
                          className={`w-11 h-14 sm:w-13 sm:h-16 text-center font-mono text-2xl font-bold bg-slate-950/70 border rounded-xl text-white transition-all outline-none ${
                            digit
                              ? "border-blue-500 ring-2 ring-blue-500/30 bg-blue-950/20"
                              : "border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                          } disabled:opacity-50`}
                        />
                      ))}
                    </div>

                    {/* Remaining Attempts Warning */}
                    {remainingAttempts !== null && (
                      <p className="text-xs text-rose-400 mt-3 flex items-center gap-1.5 font-medium">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>
                          {remainingAttempts} attempt
                          {remainingAttempts === 1 ? "" : "s"} remaining before temporary lockout.
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Manual Verify Button */}
                  <button
                    type="button"
                    onClick={() => submitOtpVerification(otp.join(""))}
                    disabled={verifying || loginSuccess || otp.some((d) => !d)}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {verifying ? (
                      <>
                        <RotateCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Security Code...</span>
                      </>
                    ) : loginSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                        <span>Authenticated! Redirecting...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Launch Admin Panel</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {/* Resend OTP Section with 60-Second Cooldown */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800/80 text-xs">
                    <span className="text-slate-400">
                      Didn&apos;t receive the code?
                    </span>

                    {resendTimer > 0 ? (
                      <div className="flex items-center gap-1.5 text-slate-500 font-mono">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>
                          Resend in{" "}
                          <strong className="text-slate-300">{resendTimer}s</strong>
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resending || verifying || loginSuccess}
                        className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {resending ? (
                          <>
                            <RotateCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Requesting new code...</span>
                          </>
                        ) : (
                          <>
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Resend Code</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Helpful instructions footer */}
                <div className="mt-8 text-center">
                  <p className="text-[11px] text-slate-500">
                    OTP expires in 5 minutes. Check your inbox and spam folders.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Login;
