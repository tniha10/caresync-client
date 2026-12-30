"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stethoscope, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ToastProvider";

export default function SignUpPage() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password needs at least 6 characters, one uppercase and one lowercase letter.");
      return;
    }

    try {
      setLoading(true);
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        image: image.trim() || undefined,
      });

      if (result.error) {
        setError(result.error.message || "Could not create the account.");
        return;
      }

      toast.success("Your CareSync account is ready.");
      router.push(role === "operator" ? "/dashboard/operator" : "/dashboard/patient");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not create the account.");
    } finally {
      setLoading(false);
    }
  }

  async function googleSignUp() {
    setError("");
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (result?.error) {
        const message = result.error.message || "Could not start Google sign-up.";
        setError(message);
        toast.error(message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err.message || "Could not start Google sign-up.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card form-card">
        <span className="eyebrow">Join CareSync</span>
        <h1>Create an account</h1>
        <p className="muted">Book specialist consultations or apply to practice on CareSync.</p>

        {error && <div className="form-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
          <div className="form-group">
            <label>Account type</label>
            <div className="role-choice">
              <label className={role === "user" ? "selected" : ""}>
                <span><input type="radio" name="role" value="user" checked={role === "user"} onChange={() => setRole("user")} /><UserRound size={15} /> Patient</span>
                <small>Book appointments and manage your care</small>
              </label>
              <label className={role === "operator" ? "selected" : ""}>
                <span><input type="radio" name="role" value="operator" checked={role === "operator"} onChange={() => setRole("operator")} /><Stethoscope size={15} /> Doctor / Operator</span>
                <small>Submit credentials for admin verification</small>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Dr. Jane Doe or Jane Doe"
              autoComplete="name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
            <span className="hint">At least 6 characters, one uppercase and one lowercase letter.</span>
          </div>
          <div className="form-group">
            <label htmlFor="signup-image">Profile image URL (optional)</label>
            <input
              id="signup-image"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <button className="btn btn-primary btn-block" disabled={loading || googleLoading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="divider">or</div>
        <button
          type="button"
          className="btn google-button"
          onClick={googleSignUp}
          disabled={loading || googleLoading}
        >
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <div className="callout" style={{ marginTop: 20 }}>
          <p style={{ margin: 0 }}>
            Doctor accounts are unverified until an administrator reviews your medical license and credentials.
            Admin accounts cannot be created through public registration.
          </p>
        </div>

        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          Already registered? <Link href="/sign-in" className="btn-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
