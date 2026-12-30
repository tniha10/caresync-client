"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ToastProvider";
import { label } from "@/lib/format";

function safeRedirect(value, fallback) {
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function dashboardHref(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const requestedRedirect = searchParams.get("redirect");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const { data, error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      if (data?.user?.isBlocked) {
        await authClient.signOut();
        router.replace("/blocked");
        return;
      }

      const destination = safeRedirect(requestedRedirect, dashboardHref(data?.user?.role));
      toast.success(`Welcome back, ${data?.user?.name || "there"}.`);
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function googleSignIn() {
    setError("");
    const destination = safeRedirect(requestedRedirect, "/dashboard");
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${destination}`,
      });
      if (result?.error) {
        const message = result.error.message || "Could not start Google sign-in.";
        setError(message);
        toast.error(message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err.message || "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card form-card">
        <span className="eyebrow"><LockKeyhole size={14} /> Secure patient &amp; specialist access</span>
        <h1>Sign in to CareSync</h1>
        <p className="muted">Manage appointments, consultation slots and your care history.</p>

        {error && <div className="form-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
          <div className="form-group">
            <label htmlFor="signin-email">Email</label>
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="signin-password">Password</label>
              <button
                type="button"
                className="btn-link"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading || googleLoading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="divider">or</div>
        <button
          type="button"
          className="btn google-button"
          onClick={googleSignIn}
          disabled={loading || googleLoading}
        >
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>
        <p className="hint" style={{ marginTop: 10 }}>
          Google sign-in is available when Google OAuth credentials are configured on the server.
        </p>

        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          New to CareSync? <Link href="/sign-up" className="btn-link">Create an account</Link>
        </p>
        <p className="hint" style={{ marginTop: 10, marginBottom: 0 }}>
          Administrator accounts are provisioned by the platform administrator, not through public registration. Your role is{" "}
          <strong>{label("user")}</strong> for patients or <strong>{label("operator")}</strong> for specialists.
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="auth-wrap"><p>Loading sign-in...</p></div>}>
      <SignInForm />
    </Suspense>
  );
}
