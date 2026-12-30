import { useEffect, useState } from "react";
import { ArrowLeft, Compass, Eye, EyeOff, Home, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  clearAuthError,
  guestLogin,
  login,
} from "@/features/auth/authSlice";
import {
  selectAuthError,
  selectAuthLoading,
} from "@/features/auth/auth.selectors";
import { EASE_SAAS } from "@/lib/motion";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface LocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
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
  const [pendingAction, setPendingAction] = useState<"user" | "guest" | null>(
    null,
  );

  const locationState = location.state as LocationState | null;
  const redirectPath = locationState?.from?.pathname
    ? `${locationState.from.pathname}${locationState.from.search ?? ""}${locationState.from.hash ?? ""}`
    : "/dashboard";

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const busy = isLoading || pendingAction !== null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return;
    }

    setPendingAction("user");
    try {
      const result = await dispatch(
        login({
          email: normalizedEmail,
          password,
        }),
      );

      if (login.fulfilled.match(result)) {
        queryClient.clear();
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
    } finally {
      setPendingAction(null);
    }
  };

  const handleGuestLogin = async () => {
    setPendingAction("guest");
    try {
      const result = await dispatch(guestLogin());

      if (guestLogin.fulfilled.match(result)) {
        queryClient.clear();
        toast.success("Exploring HomeBuild Tracker in read-only Guest Mode");
        navigate("/dashboard", { replace: true });
        return;
      }

      if (guestLogin.rejected.match(result)) {
        toast.error(
          typeof result.payload === "string"
            ? result.payload
            : "Unable to start guest demo session.",
        );
      }
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <main className="relative flex min-h-app-shell items-center justify-center overflow-x-clip bg-background px-4 py-8 safe-area-top safe-area-bottom safe-area-x">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary-soft/80 via-gold-soft/40 to-transparent"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_SAAS }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-3xl border border-border bg-card p-6 shadow-dialog sm:p-8">
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6F1029] to-[#7B1530] text-white shadow-md">
              <Home className="h-7 w-7" aria-hidden="true" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-foreground uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Private Family Workspace
            </span>

            <h1 className="mt-3.5 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              HomeBuild Tracker
            </h1>

            <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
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
                disabled={busy}
                required
                className="min-h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]"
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
                  disabled={busy}
                  required
                  className="min-h-11 w-full rounded-xl border border-input bg-background px-3.5 pr-11 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={busy}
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

            <Button
              type="submit"
              disabled={busy || !email.trim() || !password}
              className="mt-2 w-full"
              size="lg"
            >
              {pendingAction === "user" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3" role="separator" aria-label="or">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              OR
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={busy}
              onClick={() => void handleGuestLogin()}
              className="w-full"
            >
              {pendingAction === "guest" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Starting guest session…
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Continue as Guest
                </>
              )}
            </Button>

            <p className="text-center text-xs sm:text-[13px] text-muted-foreground">
              Explore HomeBuild Tracker using a read-only demo account.
            </p>
          </div>

          <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to home
            </Link>
            <span className="mx-2 text-border">·</span>
            Sanjeev&apos;s HomeTracker
          </p>
        </div>
      </motion.div>
    </main>
  );
}
