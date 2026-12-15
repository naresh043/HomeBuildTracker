import { useEffect, useState } from "react";
import { Eye, EyeOff, Home, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { login, clearAuthError } from "@/features/auth/authSlice";
import {
  selectAuthError,
  selectAuthLoading,
} from "@/features/auth/auth.selectors";
import { EASE_SAAS } from "@/lib/motion";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface LocationState {
  from?: {
    pathname?: string;
  };
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isLoading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const locationState = location.state as LocationState | null;
  const redirectPath = locationState?.from?.pathname ?? "/dashboard";

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return;
    }

    const result = await dispatch(
      login({
        email: normalizedEmail,
        password,
      }),
    );

    if (login.fulfilled.match(result)) {
      toast.success("Welcome back!");
      navigate(redirectPath, { replace: true });
      return;
    }

    if (login.rejected.match(result)) {
      toast.error(
        typeof result.payload === "string"
          ? result.payload
          : "Login failed. Please check your email and password.",
      );
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-indigo-50/80 via-slate-50/40 to-transparent"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_SAAS }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-3xl border border-border bg-card p-6 shadow-dialog sm:p-8">
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-700 text-white shadow-md">
              <Home className="h-7 w-7" aria-hidden="true" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Private Family Workspace
            </span>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
              HomeBuild Tracker
            </h1>

            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to manage construction stages, payments, and receipts.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isLoading}
                required
                className="min-h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isLoading}
                  required
                  className="min-h-11 w-full rounded-xl border border-input bg-background px-3.5 pr-11 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={isLoading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !email.trim() || !password}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:bg-primary/90 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Sanjeev&apos;s HomeTracker · Construction &amp; Expense Management
          </p>
        </div>
      </motion.div>
    </main>
  );
}
