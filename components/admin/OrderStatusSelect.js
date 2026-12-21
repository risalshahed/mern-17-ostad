"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

export default function OrderStatusSelect({ id, status }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const locked = value === "cancelled";

  async function handleChange(e) {
    const next = e.target.value;
    if (next === "cancelled" && !confirm("Cancel this order? Stock will be returned and it cannot be changed again.")) {
      return;
    }

    const prev = value;
    setValue(next);
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      router.refresh();
    } catch (err) {
      setValue(prev);
      setError(err.message || "Failed to update status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select
        value={value}
        onChange={handleChange}
        disabled={saving || locked}
        className="rounded-md border border-gray-300 px-2 py-1 text-sm capitalize disabled:bg-gray-100"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
