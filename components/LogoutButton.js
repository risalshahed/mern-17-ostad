"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/client";

export default function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      await apiRequest("/api/auth/logout", "POST");
      // A full reload clears old pages and form drafts from memory,
      // so the next person on this computer cannot see them.
      window.location.replace("/login");
    } catch (error) {
      window.alert(error.message);
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="btn btn-secondary"
    >
      {isLoading ? "Logging out…" : "Log out"}
    </button>
  );
}
