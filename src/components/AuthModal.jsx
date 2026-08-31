import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthModal({
  isOpen,
  onClose,
  mode,
  setMode,
}) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================================
  // CLOSE MODAL WITH ESCAPE
  // =========================================================

  useEffect(() => {
    if (!isOpen) return;

    setError("");

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // =========================================================
  // RESET FIELDS WHEN MODAL CLOSES
  // =========================================================

  useEffect(() => {
    if (isOpen) return;

    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setLoading(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const isLogin = mode === "login";

  // =========================================================
  // DECODE JWT PAYLOAD
  // =========================================================

  const decodeJwtPayload = (token) => {
    try {
      const parts = token.split(".");

      if (parts.length !== 3) {
        return {};
      }

      const base64Url = parts[1];

      const base64 = base64Url
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map(
            (char) =>
              "%" +
              ("00" + char.charCodeAt(0).toString(16)).slice(-2)
          )
          .join("")
      );

      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error("JWT decode error:", error);
      return {};
    }
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    // =======================================================
    // VALIDATION
    // =======================================================

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // =====================================================
      // API URL
      // =====================================================

      const url = isLogin
        ? "/api/auth/login"
        : "/api/auth/register";

      console.log("=================================");
      console.log("AUTH REQUEST");
      console.log("URL:", url);
      console.log("Email:", email.trim());
      console.log("=================================");

      // =====================================================
      // API REQUEST
      // =====================================================

      const response = await fetch(url, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      // =====================================================
      // READ RESPONSE
      // =====================================================

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.log("Authentication response:", data);

      // =====================================================
      // ERROR
      // =====================================================

      if (!response.ok) {
        const backendMessage =
          data?.message ||
          data?.error ||
          "Authentication failed. Please try again.";

        setError(backendMessage);
        return;
      }

      // =====================================================
      // GET TOKEN
      // =====================================================

      const token =
        data?.token ||
        data?.accessToken ||
        data?.access_token;

      if (!token) {
        console.error(
          "Authentication response has no token:",
          data
        );

        setError(
          "Authentication successful, but no token was returned."
        );

        return;
      }

      // =====================================================
      // DECODE TOKEN
      // =====================================================

      const jwtPayload = decodeJwtPayload(token);

      console.log("JWT payload:", jwtPayload);

      // =====================================================
      // GET USER ID
      // =====================================================

      const userId =
        data?.userId ||
        data?.id ||
        data?.user?.id ||
        data?.user?.userId ||
        jwtPayload?.userId ||
        jwtPayload?.id ||
        jwtPayload?.sub ||
        "";

      // =====================================================
      // GET USER NAME
      // =====================================================

      const userName =
        data?.userName ||
        data?.name ||
        data?.username ||
        data?.user?.userName ||
        data?.user?.name ||
        data?.user?.username ||
        jwtPayload?.userName ||
        jwtPayload?.name ||
        jwtPayload?.username ||
        "";

      // =====================================================
      // GET EMAIL
      // =====================================================

      const userEmail =
        data?.email ||
        data?.user?.email ||
        jwtPayload?.email ||
        email.trim();

      // =====================================================
      // SAVE AUTH DATA
      // =====================================================

      localStorage.setItem("token", token);

      localStorage.setItem(
        "userId",
        String(userId)
      );

      localStorage.setItem(
        "userName",
        String(userName)
      );

      localStorage.setItem(
        "userEmail",
        String(userEmail).trim()
      );

      // =====================================================
      // DEBUG
      // =====================================================

      console.log("=================================");
      console.log("AUTH DATA SAVED");
      console.log("userId:", localStorage.getItem("userId"));
      console.log("userName:", localStorage.getItem("userName"));
      console.log("userEmail:", localStorage.getItem("userEmail"));
      console.log("token:", localStorage.getItem("token"));
      console.log("=================================");

      // =====================================================
      // CLOSE MODAL
      // =====================================================

      onClose();

      // =====================================================
      // GO DASHBOARD
      // =====================================================

      navigate("/dashboard", {
        replace: true,
      });

    } catch (err) {
      console.error("Authentication error:", err);

      setError(
        "Cannot connect to the server. Please make sure your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[4px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-[440px] rounded-[20px] border border-neutral-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-8"
      >
        {/* CLOSE */}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
        >
          <span className="text-xl">×</span>
        </button>

        {/* HEADER */}

        <div className="pr-10">
          <h2
            id="auth-modal-title"
            className="text-[25px] font-bold tracking-tight text-black"
          >
            {isLogin
              ? "Welcome back."
              : "Create your ArticleHub account."}
          </h2>

          <p className="mt-2 text-[14px] leading-6 text-neutral-500">
            {isLogin
              ? "Sign in to continue to ArticleHub."
              : "Start publishing your ideas with ArticleHub."}
          </p>
        </div>

        {/* GOOGLE */}

        <button
          type="button"
          className="mt-7 flex w-full cursor-pointer items-center justify-center gap-3 rounded-[10px] border border-neutral-200 bg-white px-5 py-3 text-[14px] font-semibold text-black transition hover:bg-neutral-50"
        >
          <GoogleIcon />

          {isLogin
            ? "Continue with Google"
            : "Sign up with Google"}
        </button>

        {/* DIVIDER */}

        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-neutral-200" />

          <span className="text-[12px] text-neutral-400">
            OR
          </span>

          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        {/* FORM */}

        <form
          onSubmit={submit}
          className="space-y-5"
        >
          {/* EMAIL */}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-2 block text-[13px] font-semibold text-black"
            >
              Email
            </label>

            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="you@example.com"
              disabled={loading}
              className="w-full rounded-[10px] border border-neutral-200 bg-white px-4 py-3 text-[14px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-50"
            />
          </div>

          {/* PASSWORD */}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="text-[13px] font-semibold text-black"
              >
                Password
              </label>

              {isLogin && (
                <button
                  type="button"
                  className="cursor-pointer text-[12px] text-neutral-500 hover:text-black hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>

            <input
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Enter your password"
              disabled={loading}
              className="w-full rounded-[10px] border border-neutral-200 bg-white px-4 py-3 text-[14px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-50"
            />
          </div>

          {/* CONFIRM PASSWORD */}

          {!isLogin && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-2 block text-[13px] font-semibold text-black"
              >
                Confirm Password
              </label>

              <input
                id="auth-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="Confirm your password"
                disabled={loading}
                className="w-full rounded-[10px] border border-neutral-200 bg-white px-4 py-3 text-[14px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-50"
              />
            </div>
          )}

          {/* ERROR */}

          {error && (
            <p className="rounded-[9px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
              {error}
            </p>
          )}

          {/* SUBMIT */}

          <button
            disabled={loading}
            type="submit"
            className="w-full cursor-pointer rounded-[10px] bg-black px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        {/* SWITCH */}

        <div className="mt-6 text-center text-[13px] text-neutral-500">
          {isLogin ? (
            <>
              Don't have an account?{" "}

              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className="cursor-pointer font-semibold text-black hover:underline"
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className="cursor-pointer font-semibold text-black hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================================
// GOOGLE ICON
// =========================================================

function GoogleIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M21.35 12.27c0-.71-.06-1.39-.18-2.05H12v3.88h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.7 2.91-4.2 2.91-7.22Z"
      />

      <path
        fill="#34A853"
        d="M12 21.9c2.62 0 4.82-.87 6.43-2.36l-3.14-2.45c-.87.58-1.98.92-3.29.92-2.53 0-4.68-1.71-5.45-4.01H3.31v2.53A9.72 9.72 0 0 0 12 21.9Z"
      />

      <path
        fill="#FBBC05"
        d="M6.55 14c-.2-.58-.31-1.2-.31-1.83s.11-1.25.31-1.83V7.81H3.31A9.99 9.99 0 0 0 2.25 12c0 1.52.36 2.95 1.06 4.19L6.55 14Z"
      />

      <path
        fill="#EA4335"
        d="M12 6.33c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.82 3.4 14.62 2.1 12 2.1a9.72 9.72 0 0 0-8.69 5.71L6.55 10.34c.77-2.3 2.92-4.01 5.45-4.01Z"
      />
    </svg>
  );
}