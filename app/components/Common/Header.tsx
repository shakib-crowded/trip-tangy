"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Phone,
  Plus,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Field from "@/app/components/Common/FormField";
import { getRecaptchaToken } from "@/lib/recaptcha-client";

const menuItem =
  "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-secondary/80 transition-colors duration-200 hover:bg-secondary/5 hover:text-primary";

const primaryBtn =
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#FFB347] py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-primary/40 hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none";

const outlineBtn =
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-secondary/15 py-3 text-sm font-semibold text-secondary/70 transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AuthView = "login" | "register" | "otp";

/* -------------------------------------------------------------------------- */
/*                               Auth modal                                   */
/* -------------------------------------------------------------------------- */

function AuthModal({
  initialView,
  onClose,
}: {
  initialView: AuthView;
  onClose: () => void;
}) {
  const { login, register, verifyOtp, resendOtp } = useAuth();

  const [view, setView] = useState<AuthView>(initialView);
  const [pendingEmail, setPendingEmail] = useState("");

  // ---- Login state ----
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginData, setLoginData] = useState(() => {
    const savedEmail =
      typeof window !== "undefined"
        ? localStorage.getItem("rememberedEmail")
        : null;
    const savedRememberMe =
      typeof window !== "undefined" &&
      localStorage.getItem("rememberMe") === "true";
    return {
      email: savedEmail && savedRememberMe ? savedEmail : "",
      password: "",
      rememberMe: Boolean(savedEmail && savedRememberMe),
    };
  });
  const [loginErrors, setLoginErrors] = useState({ email: "", password: "" });

  // ---- Register state ----
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [regErrors, setRegErrors] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // ---- OTP state ----
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Escape to close + lock body scroll while open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  /* ------------------------------- Login -------------------------------- */

  const validateLogin = () => {
    const next = { email: "", password: "" };
    let ok = true;
    if (!loginData.email) {
      next.email = "Email is required";
      ok = false;
    } else if (!emailRegex.test(loginData.email)) {
      next.email = "Please enter a valid email address";
      ok = false;
    }
    if (!loginData.password) {
      next.password = "Password is required";
      ok = false;
    } else if (loginData.password.length < 6) {
      next.password = "Password must be at least 6 characters";
      ok = false;
    }
    setLoginErrors(next);
    return ok;
  };

  const handleLoginChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (name !== "rememberMe" && loginErrors[name as keyof typeof loginErrors]) {
      setLoginErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  
const handleLogin = async (e: FormEvent) => {
  e.preventDefault();
  if (!validateLogin()) return;

  setIsLoggingIn(true);

  try {
    // Generate Google reCAPTCHA token
    const recaptchaToken = await getRecaptchaToken("user_login");

    // Pass token to existing login function
    const result = await login(
      loginData.email,
      loginData.password,
      recaptchaToken
    );

    if (result.success) {
      if (loginData.rememberMe) {
        localStorage.setItem("rememberedEmail", loginData.email);
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.removeItem("rememberedEmail");
        localStorage.removeItem("rememberMe");
      }

      onClose();
    } else if (result.requiresOtp && result.email) {
      setPendingEmail(result.email);
      setOtp("");
      setOtpError("");
      setResendCooldown(60);
      setView("otp");
    } else {
      setLoginErrors((prev) => ({
        ...prev,
        password: result.message || "Login failed",
      }));
    }
  } catch (error) {
    setLoginErrors((prev) => ({
      ...prev,
      password:
        error instanceof Error
          ? error.message
          : "Security verification failed. Please try again.",
    }));
  } finally {
    setIsLoggingIn(false);
  }
};


  /* ------------------------------ Register ------------------------------ */

  const validateRegister = () => {
    const next = {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    };
    let ok = true;

    if (!formData.name.trim()) {
      next.name = "Full name is required";
      ok = false;
    } else if (formData.name.trim().length < 2) {
      next.name = "Name must be at least 2 characters";
      ok = false;
    }

    if (!formData.email) {
      next.email = "Email is required";
      ok = false;
    } else if (!emailRegex.test(formData.email)) {
      next.email = "Please enter a valid email address";
      ok = false;
    }

    if (!formData.phone) {
      next.phone = "Phone number is required";
      ok = false;
    } else if (
      !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(
        formData.phone
      )
    ) {
      next.phone = "Please enter a valid phone number";
      ok = false;
    }

    if (!formData.password) {
      next.password = "Password is required";
      ok = false;
    } else if (formData.password.length < 6) {
      next.password = "Password must be at least 6 characters";
      ok = false;
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(formData.password)) {
      next.password = "Add an uppercase, a lowercase and a number";
      ok = false;
    }

    if (!formData.confirmPassword) {
      next.confirmPassword = "Please confirm your password";
      ok = false;
    } else if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = "Passwords do not match";
      ok = false;
    }

    setRegErrors(next);
    return ok;
  };

  const handleRegisterChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (regErrors[name as keyof typeof regErrors]) {
      setRegErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  
const handleRegister = async (e: FormEvent) => {
  e.preventDefault();
  if (!validateRegister()) return;

  setIsRegistering(true);

  try {
    // Generate Google reCAPTCHA token
    const recaptchaToken = await getRecaptchaToken("user_register");

    // Pass token to existing register function
    const result = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      recaptchaToken,
    });

    if (result.success && result.requiresOtp) {
      setPendingEmail(result.email || formData.email);
      setOtp("");
      setOtpError("");
      setResendCooldown(60);
      setView("otp");
    } else if (!result.success) {
      setRegErrors((prev) => ({
        ...prev,
        email: result.message || "Registration failed",
      }));
    }
  } catch (error) {
    setRegErrors((prev) => ({
      ...prev,
      email:
        error instanceof Error
          ? error.message
          : "Security verification failed. Please try again.",
    }));
  } finally {
    setIsRegistering(false);
  }
};


  /* -------------------------------- OTP --------------------------------- */

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setOtpError("Enter the 6-digit code");
      return;
    }
    setOtpError("");
    setIsVerifying(true);
    const result = await verifyOtp(pendingEmail, otp);
    setIsVerifying(false);

    if (result.success) {
      onClose();
    } else {
      setOtpError(result.message || "Verification failed");
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsResending(true);
    const result = await resendOtp(pendingEmail);
    setIsResending(false);
    setOtpError(result.success ? "" : result.message || "Could not resend code");
    if (result.success) setResendCooldown(60);
  };

  /* -------------------------------- Views ------------------------------- */

  const eyeToggle = (shown: boolean, toggle: () => void, disabled: boolean) => (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      className="text-secondary/35 transition hover:text-primary disabled:opacity-50"
      tabIndex={-1}
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  const loginView = (
    <>
      <div className="px-8 pt-9">
        <h2 className="text-2xl font-bold tracking-tight text-secondary">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-secondary/50">
          Log in to manage your trips and bookings.
        </p>
      </div>

      <div className="px-8 pb-6 pt-6">
        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <Field
            id="modal-login-email"
            label="Email address"
            icon={Mail}
            type="email"
            name="email"
            value={loginData.email}
            onChange={handleLoginChange}
            error={loginErrors.email}
            disabled={isLoggingIn}
            placeholder="you@example.com"
          />
          <Field
            id="modal-login-password"
            label="Password"
            icon={Lock}
            type={showLoginPassword ? "text" : "password"}
            name="password"
            value={loginData.password}
            onChange={handleLoginChange}
            error={loginErrors.password}
            disabled={isLoggingIn}
            placeholder="••••••••"
            trailing={eyeToggle(
              showLoginPassword,
              () => setShowLoginPassword((v) => !v),
              isLoggingIn
            )}
          />

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-secondary/70 select-none">
            <input
              type="checkbox"
              name="rememberMe"
              checked={loginData.rememberMe}
              onChange={handleLoginChange}
              disabled={isLoggingIn}
              className="h-4 w-4 cursor-pointer rounded border-secondary/30 accent-primary disabled:opacity-50"
            />
            Remember me
          </label>

          <button type="submit" disabled={isLoggingIn} className={primaryBtn}>
            {isLoggingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Log in
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="border-t border-secondary/10 px-8 py-5">
        <p className="mb-3 text-center text-sm text-secondary/50">
          New to Trip Tangy?
        </p>
        <button
          type="button"
          onClick={() => setView("register")}
          className={outlineBtn}
        >
          <UserPlus className="h-4 w-4" />
          Create new account
        </button>
      </div>
    </>
  );

  const registerView = (
    <>
      <div className="px-8 pt-9">
        <h2 className="text-2xl font-bold tracking-tight text-secondary">
          Create account
        </h2>
        <p className="mt-1 text-sm text-secondary/50">
          Fill in your details to get started.
        </p>
      </div>

      <div className="px-8 pb-6 pt-6">
        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <Field
            id="modal-register-name"
            label="Full name"
            icon={User}
            type="text"
            name="name"
            value={formData.name}
            onChange={handleRegisterChange}
            error={regErrors.name}
            disabled={isRegistering}
            placeholder="Your name"
          />
          <Field
            id="modal-register-phone"
            label="Phone number"
            icon={Phone}
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleRegisterChange}
            error={regErrors.phone}
            disabled={isRegistering}
            placeholder="+91 98765 43210"
          />
          <Field
            id="modal-register-email"
            label="Email address"
            icon={Mail}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleRegisterChange}
            error={regErrors.email}
            disabled={isRegistering}
            placeholder="you@example.com"
          />
          <div>
            <Field
              id="modal-register-password"
              label="Password"
              icon={Lock}
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleRegisterChange}
              error={regErrors.password}
              disabled={isRegistering}
              placeholder="••••••••"
              trailing={eyeToggle(
                showPassword,
                () => setShowPassword((v) => !v),
                isRegistering
              )}
            />
            {!regErrors.password && (
              <p className="mt-1.5 text-[11px] leading-tight text-secondary/40">
                6+ chars, uppercase, lowercase & number.
              </p>
            )}
          </div>
          <Field
            id="modal-register-confirm-password"
            label="Confirm password"
            icon={Lock}
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleRegisterChange}
            error={regErrors.confirmPassword}
            disabled={isRegistering}
            placeholder="••••••••"
            trailing={eyeToggle(
              showConfirmPassword,
              () => setShowConfirmPassword((v) => !v),
              isRegistering
            )}
          />

          <button type="submit" disabled={isRegistering} className={primaryBtn}>
            {isRegistering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="text-center text-[11px] leading-relaxed text-secondary/40">
            By continuing, you agree to Trip Tangy&rsquo;s{" "}
            <Link
              href="/terms-conditions"
              onClick={onClose}
              className="font-medium text-secondary/60 underline decoration-secondary/20 underline-offset-2 transition hover:text-primary"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy-policy"
              onClick={onClose}
              className="font-medium text-secondary/60 underline decoration-secondary/20 underline-offset-2 transition hover:text-primary"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </div>

      <div className="border-t border-secondary/10 px-8 py-5 text-center text-sm text-secondary/50">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setView("login")}
          className="font-semibold text-secondary underline decoration-secondary/20 underline-offset-2 transition hover:text-primary"
        >
          Log in instead
        </button>
      </div>
    </>
  );

  const otpView = (
    <>
      <div className="px-8 pt-9">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-[#FFB347] text-white shadow-lg shadow-primary/25 ring-4 ring-primary/10">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-secondary">
          Verify your email
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-secondary/50">
          We sent a code to{" "}
          <span className="font-medium text-secondary/70">{pendingEmail}</span>
        </p>
      </div>

      <div className="px-8 pb-8 pt-6">
        <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="modal-otp"
              className="mb-2 block text-sm font-medium text-secondary/70"
            >
              Verification code
            </label>
            <input
              id="modal-otp"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                if (otpError) setOtpError("");
              }}
              disabled={isVerifying}
              placeholder="••••••"
              className="w-full rounded-xl border border-secondary/15 bg-secondary/2 px-4 py-3.5 text-center text-2xl font-semibold tracking-[0.5em] text-secondary outline-none transition-all duration-200 placeholder:text-secondary/20 focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/10 disabled:opacity-60"
            />
            {otpError && (
              <p className="mt-2 text-xs font-medium text-red-500">{otpError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isVerifying || otp.length !== 6}
            className={primaryBtn}
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                Verify & continue
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 space-y-2 text-center">
          <p className="text-sm text-secondary/60">
            Didn&rsquo;t get the code?{" "}
            {resendCooldown > 0 ? (
              <span className="font-medium text-secondary/40">
                Resend in {resendCooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-semibold text-secondary transition hover:text-primary disabled:opacity-60"
              >
                {isResending ? "Sending..." : "Resend code"}
              </button>
            )}
          </p>
          <p className="text-xs text-secondary/40">
            Wrong email?{" "}
            <button
              type="button"
              onClick={() => setView("register")}
              className="font-medium text-secondary/60 underline decoration-secondary/20 underline-offset-2 transition hover:text-primary"
            >
              Edit details
            </button>
          </p>
        </div>
      </div>
    </>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          view === "login"
            ? "Log in"
            : view === "register"
            ? "Create account"
            : "Verify email"
        }
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-secondary/10 bg-white shadow-2xl shadow-secondary/20"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-[#FFB347] to-primary" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-secondary/50 transition hover:bg-primary/5 hover:text-primary"
        >
          <X className="h-5 w-5" />
        </button>

        {view === "login" && loginView}
        {view === "register" && registerView}
        {view === "otp" && otpView}
      </div>
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Header                                    */
/* -------------------------------------------------------------------------- */

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const initial = user?.name?.trim().charAt(0).toUpperCase() || "U";
  const [isPartnerAuthenticated, setIsPartnerAuthenticated] = useState<
    boolean | null
  >(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [authView, setAuthView] = useState<AuthView | null>(null);
  const activeAuthView = user || isPartnerAuthenticated ? null : authView;

  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const [userMenuOpenOn, setUserMenuOpenOn] = useState<string | null>(null);
  const isMenuOpen = menuOpenOn === pathname;
  const isUserMenuOpen = userMenuOpenOn === pathname;

  const headerRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/partners/me", { cache: "no-store" })
      .then((response) => {
        if (!active) return;
        if (response.ok) {
          setIsPartnerAuthenticated(true);
        } else if (response.status === 401) {
          setIsPartnerAuthenticated(false);
        } else {
          setIsPartnerAuthenticated(null);
        }
      })
      .catch(() => {
        if (active) setIsPartnerAuthenticated(null);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const openLogin = () => setAuthView("login");
    window.addEventListener("trip-tangy:open-auth", openLogin);
    return () => window.removeEventListener("trip-tangy:open-auth", openLogin);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!userMenuRef.current?.contains(target)) setUserMenuOpenOn(null);
      if (!headerRef.current?.contains(target)) setMenuOpenOn(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenuOpenOn(null);
        setMenuOpenOn(null);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const openAuth = (view: AuthView = "login") => {
    setMenuOpenOn(null);
    setUserMenuOpenOn(null);
    setAuthView(view);
  };

  const handleLogout = async () => {
    setUserMenuOpenOn(null);
    setMenuOpenOn(null);
    setAuthView(null);
    await logout();
  };

  const handleListProperty = () => {
    setMenuOpenOn(null);
  };
  const showCustomerControls =
    isPartnerAuthenticated === false &&
    !pathname.startsWith("/partners/login") &&
    !pathname.startsWith("/partners/register") &&
    !pathname.startsWith("/partners/dashboard") &&
    !pathname.startsWith("/partners/thank-you");

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 border-b bg-white/85 backdrop-blur-xl transition-all duration-300 ${
        isScrolled || isMenuOpen
          ? "border-secondary/10 shadow-[0_4px_24px_-12px_rgba(10,42,107,0.12)]"
          : "border-transparent"
      }`}
    >
      <nav
        aria-label="Main"
        className="container mx-auto flex h-16 items-center gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8"
      >
        {/* Logo */}
        <Link
          href="/"
          className="relative h-9 w-32 shrink-0 transition-opacity hover:opacity-85 sm:h-10 sm:w-36"
        >
          <Image
            src="/logo.png"
            alt="Trip Tangy"
            fill
            sizes="(min-width: 640px) 144px, 128px"
            className="object-contain object-left"
            priority
          />
        </Link>

        {/* Right side actions */}
        <div className="ml-auto flex items-center gap-2">
          {/* List your property (desktop) */}
          <Link
            href={
              isPartnerAuthenticated === true
                ? "/partners/dashboard"
                : "/partners/register"
            }
            onClick={handleListProperty}
            className="hidden items-center gap-1.5 rounded-full border border-secondary/15 px-4 py-2 text-sm font-semibold text-secondary transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary lg:inline-flex cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            List your property
          </Link>

          {showCustomerControls && user ? (
            /* Logged in: avatar dropdown (desktop) */
            <div className="relative hidden lg:block" ref={userMenuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isUserMenuOpen}
                onClick={() =>
                  setUserMenuOpenOn(isUserMenuOpen ? null : pathname)
                }
                className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition-all duration-200 ${
                  isUserMenuOpen
                    ? "border-primary/30 bg-primary/5"
                    : "border-secondary/10 hover:border-secondary/25 hover:bg-secondary/5"
                }`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-secondary to-[#0d327d] text-sm font-semibold text-white shadow-sm">
                  {initial}
                </span>
                <span className="max-w-28 truncate text-sm font-semibold text-secondary">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-secondary/50 transition-transform duration-200 ${
                    isUserMenuOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              {isUserMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-secondary/10 bg-white py-1.5 shadow-xl shadow-secondary/10"
                >
                  <Link href="/bookings" role="menuitem" className={menuItem}>
                    <Briefcase className="h-4 w-4 text-secondary/40" />
                    My bookings
                  </Link>
                  <Link href="/profile" role="menuitem" className={menuItem}>
                    <User className="h-4 w-4 text-secondary/40" />
                    My profile
                  </Link>
                  <div className="my-1.5 border-t border-secondary/10" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-accent transition-colors duration-200 hover:bg-accent/5"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : showCustomerControls ? (
            /* Logged out: user icon opens the login popup */
            <button
              type="button"
              onClick={() => openAuth("login")}
              aria-label="Log in or create account"
              aria-haspopup="dialog"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-secondary/15 text-secondary transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              <User className="h-5 w-5" />
            </button>
          ) : null}

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMenuOpenOn(isMenuOpen ? null : pathname)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition-all duration-200 hover:bg-secondary/5 hover:text-primary lg:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-secondary/10 bg-white shadow-lg lg:hidden"
        >
          <div className="container mx-auto px-4 py-4 sm:px-6">
            <Link
              href={
                isPartnerAuthenticated === true
                  ? "/partners/dashboard"
                  : "/partners/register"
              }
              onClick={handleListProperty}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-secondary/15 px-5 py-2.5 text-sm font-semibold text-secondary transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              List your property
            </Link>

            {showCustomerControls && (
              <div className="mt-3 border-t border-secondary/10 pt-3">
              {user ? (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3 px-3 pb-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-secondary to-[#0d327d] text-sm font-semibold text-white shadow-sm">
                      {initial}
                    </span>
                    <p className="truncate text-sm font-semibold text-secondary">
                      {user.name}
                    </p>
                  </div>

                  <Link
                    href="/bookings"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-secondary transition-colors hover:bg-secondary/5 hover:text-primary"
                  >
                    <Briefcase className="h-4 w-4 text-secondary/50" />
                    My bookings
                  </Link>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-secondary transition-colors hover:bg-secondary/5 hover:text-primary"
                  >
                    <User className="h-4 w-4 text-secondary/50" />
                    My profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-accent transition-colors hover:bg-accent/5"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="rounded-full border border-secondary/15 px-5 py-2.5 text-center text-sm font-semibold text-secondary transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="rounded-full bg-linear-to-r from-primary to-[#FFB347] px-5 py-2.5 text-center text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all duration-200 hover:shadow-primary/40"
                  >
                    Create account
                  </button>
                </div>
              )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Centered Login / Register / OTP popup */}
      {activeAuthView && (
        <AuthModal
          initialView={activeAuthView}
          onClose={() => setAuthView(null)}
        />
      )}
    </header>
  );
}