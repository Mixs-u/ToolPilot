"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { ArrowLeft, LogIn, LockKeyhole, Mail, UserPlus } from "lucide-react";

type AuthMode = "login" | "signup" | "reset";

const authCopy: Record<AuthMode, {
  icon: typeof LogIn;
  title: string;
  subtitle: string;
  submit: string;
  busy: string;
}> = {
  login: {
    icon: LogIn,
    title: "Welcome back",
    subtitle: "Log in to your account",
    submit: "Log in",
    busy: "Logging in..."
  },
  signup: {
    icon: UserPlus,
    title: "Create your account",
    subtitle: "Sign up to get started",
    submit: "Create account",
    busy: "Creating account..."
  },
  reset: {
    icon: Mail,
    title: "Reset password",
    subtitle: "We'll send you a link to reset it",
    submit: "Send reset link",
    busy: "Sending..."
  }
};

function GoogleMark() {
  return (
    <span className="text-lg font-black" aria-hidden="true">
      <span className="text-blue-600">G</span>
    </span>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
  value,
  onChange
}: {
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const Icon = type === "password" ? LockKeyhole : Mail;

  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-950">{label}</span>
      <span className="mt-2 flex h-14 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 transition focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600">
        <Icon className="h-5 w-5 text-slate-500" />
        <input
          className="h-full min-w-0 flex-1 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-500"
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </label>
  );
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && supabaseKey);
  const supabase = configured ? createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, supabaseKey!) : null;
  const copy = authCopy[mode];
  const HeaderIcon = copy.icon;

  async function google() {
    if (!supabase) return;
    setBusy(true);
    setErrorMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + "/auth/callback?next=/dashboard" }
    });
    if (error) {
      setBusy(false);
      setErrorMessage(error.message);
    }
  }

  async function submit() {
    if (!supabase) return;
    setMessage("");
    setErrorMessage("");

    if (mode !== "reset" && password.length < 6) {
      setErrorMessage("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setErrorMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setBusy(true);
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/auth/login" });
      setBusy(false);
      if (error) setErrorMessage(error.message);
      else setMessage("Reset email sent. Check your inbox.");
      return;
    }
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: location.origin + "/auth/callback?next=/dashboard",
          data: {}
        }
      });
      setBusy(false);
      if (error) setErrorMessage(error.message);
      else setMessage("Account created. Check your email to confirm your account.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setErrorMessage(error.message);
    else location.href = "/dashboard";
  }

  return (
    <main className="min-h-screen bg-white px-4 py-16">
      <section className="mx-auto flex w-full max-w-[520px] flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_12px_24px_rgba(37,99,235,.24)]">
          <HeaderIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl font-black leading-tight text-slate-950">{copy.title}</h1>
        <p className="mt-2 text-base text-slate-500">{copy.subtitle}</p>

        {!configured ? (
          <p className="mt-10 w-full rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm font-semibold leading-6 text-amber-700">
            Supabase Auth non configuré. Ajoutez les variables Supabase pour activer connexion, inscription et Google OAuth.
          </p>
        ) : (
          <div className="mt-10 w-full rounded-2xl border border-slate-200 bg-white p-8 text-left shadow-[0_12px_28px_rgba(15,23,42,.05)]">
            {mode !== "reset" && (
              <>
                <button
                  className="flex h-12 w-full items-center justify-center gap-4 rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-950 shadow-[0_8px_18px_rgba(15,23,42,.04)] transition hover:bg-slate-50"
                  onClick={google}
                  disabled={busy}
                  type="button"
                >
                  <GoogleMark />
                  Continue with Google
                </button>
                <div className="my-8 flex items-center gap-4">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs font-medium uppercase text-slate-500">or</span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
              </>
            )}

            <div className="space-y-5">
              <Field label={mode === "reset" ? "Email address" : "Email"} placeholder="you@example.com" value={email} onChange={setEmail} />

              {mode !== "reset" && (
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-950">Password</span>
                    {mode === "login" && <Link className="text-xs font-semibold text-blue-600" href="/auth/reset-password">Forgot password?</Link>}
                  </div>
                  <span className="flex h-14 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 transition focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600">
                    <LockKeyhole className="h-5 w-5 text-slate-500" />
                    <input
                      className="h-full min-w-0 flex-1 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-500"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </span>
                </div>
              )}

              {mode === "signup" && (
                <Field label="Confirm Password" type="password" placeholder="••••••••" value={confirmPassword} onChange={setConfirmPassword} />
              )}
            </div>

            <button className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-blue-600 text-sm font-black text-white shadow-[0_12px_22px_rgba(37,99,235,.24)] transition hover:bg-blue-700" onClick={submit} disabled={busy} type="button">
              {busy ? copy.busy : copy.submit}
            </button>

            {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}
            {errorMessage && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{errorMessage}</p>}
          </div>
        )}

        {mode === "login" && (
          <p className="mt-7 text-sm text-slate-500">
            Don't have an account? <Link className="font-bold text-blue-600" href="/auth/signup">Create one</Link>
          </p>
        )}
        {mode === "signup" && (
          <p className="mt-7 text-sm text-slate-500">
            Already have an account? <Link className="font-bold text-blue-600" href="/auth/login">Log in</Link>
          </p>
        )}
        {mode === "reset" && (
          <Link className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-600" href="/auth/login">
            <ArrowLeft className="h-4 w-4" />
            Back to log in
          </Link>
        )}
      </section>
    </main>
  );
}
