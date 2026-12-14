import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { registerUser, clearAuthError } from "../slices/authSlice";
import AuthShell from "../components/AuthShell";

const signupSchema = z.object({
  firstName: z.string().min(3, "Use at least 3 characters").trim(),
  lastName: z.string().trim(),
  email: z.string().email("Invalid email address").toLowerCase().trim(),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
});

function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const dispatch = useDispatch();
  const { isAuthenticated, submitting, error } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  const passwordRules = [
    { label: "8 or more characters", met: passwordValue.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(passwordValue) },
    { label: "One number", met: /[0-9]/.test(passwordValue) },
    {
      label: "One special character",
      met: /[^A-Za-z0-9]/.test(passwordValue),
    },
  ];

  return (
    <AuthShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.01em] text-[#E8E6E1]">
            Create your account
          </h1>
          <p className="text-[14px] text-[#7A7D84] mt-1">
            Takes under a minute. No card needed.
          </p>
        </div>

        {/* Outlined secondary OAuth buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="h-[38px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] rounded-[6px] text-[13px] font-medium text-[#E8E6E1] flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            GitHub
          </button>
          <button
            type="button"
            className="h-[38px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] rounded-[6px] text-[13px] font-medium text-[#E8E6E1] flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-[1px] flex-1 bg-[#24272D]" />
          <span className="font-mono text-[11px] text-[#7A7D84]">or</span>
          <div className="h-[1px] flex-1 bg-[#24272D]" />
        </div>

        {error && (
          <div
            role="alert"
            className="border-l-2 border-[#E5705F] bg-[#17191D] px-3 py-2 text-[13px] text-[#E5705F]"
          >
            {typeof error === "string"
              ? error
              : "Could not create account. Try again."}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* First Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="signup-first"
                className="block text-[12px] font-medium text-[#A3A5AB]"
              >
                First name
              </label>
              <input
                id="signup-first"
                type="text"
                autoFocus
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName)}
                {...register("firstName")}
                placeholder="Aarav"
                className={`w-full h-[40px] bg-[#0B0C0E] border rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none ${
                  errors.firstName
                    ? "border-[#E5705F]"
                    : "border-[#31353C] focus:border-[#C6F135]"
                }`}
              />
              {errors.firstName && (
                <p className="text-[12px] text-[#E5705F]">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="signup-last"
                className="block text-[12px] font-medium text-[#A3A5AB]"
              >
                Last name
              </label>
              <input
                id="signup-last"
                type="text"
                autoComplete="family-name"
                {...register("lastName")}
                placeholder="Kumar"
                className="w-full h-[40px] bg-[#0B0C0E] border border-[#31353C] focus:border-[#C6F135] rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="signup-email"
              className="block text-[12px] font-medium text-[#A3A5AB]"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
              placeholder="you@example.com"
              className={`w-full h-[40px] bg-[#0B0C0E] border rounded-[6px] px-3 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none ${
                errors.email
                  ? "border-[#E5705F]"
                  : "border-[#31353C] focus:border-[#C6F135]"
              }`}
            />
            {errors.email && (
              <p className="text-[12px] text-[#E5705F]">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="signup-password"
              className="block text-[12px] font-medium text-[#A3A5AB]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                {...register("password", {
                  onChange: (e) => setPasswordValue(e.target.value),
                })}
                placeholder="••••••••"
                className={`w-full h-[40px] bg-[#0B0C0E] border rounded-[6px] pl-3 pr-14 text-[13.5px] text-[#E8E6E1] placeholder:text-[#7A7D84] focus:outline-none ${
                  errors.password
                    ? "border-[#E5705F]"
                    : "border-[#31353C] focus:border-[#C6F135]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#7A7D84] hover:text-[#E8E6E1] cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {/* Quiet Password Checklist */}
            <ul className="space-y-1 pt-1">
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 text-[12px] ${
                    rule.met ? "text-[#5BB98C]" : "text-[#7A7D84]"
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      rule.met
                        ? "border-[#5BB98C] bg-[#5BB98C]/15 text-[#5BB98C]"
                        : "border-[#31353C]"
                    }`}
                  >
                    {rule.met && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                  </span>
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-[40px] rounded-[6px] bg-[#C6F135] hover:bg-[#D6FF52] disabled:opacity-60 text-[#0B0C0E] text-[13.5px] font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && (
              <span className="inline-block w-3 h-3 rounded-full border border-[#0B0C0E]/30 border-t-[#0B0C0E] animate-spin" />
            )}
            <span>Create account</span>
          </button>
        </form>

        <p className="text-[12px] text-[#7A7D84]">
          By signing up you agree to the platform guidelines.
        </p>

        <p className="text-[13px] text-[#7A7D84]">
          Have an account?{" "}
          <Link
            to="/login"
            className="text-[#E8E6E1] underline underline-offset-4 hover:text-[#C6F135]"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default SignUp;
