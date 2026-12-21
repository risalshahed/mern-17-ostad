"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { safeNext } from "@/lib/format";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(mode, form) {
  if (mode === "register" && form.name.trim().length < 2)
    return "Name must be at least 2 characters";
  if (!EMAIL_RE.test(form.email.trim())) return "Invalid email";
  if (mode === "register" && form.password.length < 6)
    return "Password must be at least 6 characters";
  if (!form.password) return "Password is required";
  return "";
}

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { setUser } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(mode, form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const body = isRegister ? form : { email: form.email, password: form.password };
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setUser(json.data);
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSubmitting(false);
    }
  }

  const otherHref = `${isRegister ? "/login" : "/register"}${next !== "/" ? `?next=${next}` : ""}`;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm space-y-4 rounded-lg border border-gray-200 bg-white p-6"
    >
      <h1 className="text-xl font-bold">{isRegister ? "Create account" : "Login"}</h1>

      {isRegister && (
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded-md border border-gray-300 px-3 py-2"
          required
        />
      )}
      <input
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="w-full rounded-md border border-gray-300 px-3 py-2"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        className="w-full rounded-md border border-gray-300 px-3 py-2"
        required
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        disabled={submitting}
        className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "Please wait..." : isRegister ? "Register" : "Login"}
      </button>

      <p className="text-center text-sm text-gray-600">
        {isRegister ? "Already have an account? " : "No account yet? "}
        <Link href={otherHref} className="text-blue-600 hover:underline">
          {isRegister ? "Login" : "Register"}
        </Link>
      </p>
    </form>
  );
}
