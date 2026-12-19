"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { apiRequest } from "@/lib/client";

// Close/reopen and delete buttons for one job in the employer dashboard.
export default function JobActions({ job }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isOpen = job.status === "open";

  async function runAction(method, body) {
    setError("");
    setIsLoading(true);
    try {
      await apiRequest(`/api/jobs/${job.id}`, method, body);
      router.refresh();
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleDelete() {
    // Deleting cannot be undone, so ask first.
    if (window.confirm(`Delete "${job.title}"? This cannot be undone.`)) {
      runAction("DELETE");
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => runAction("PATCH", { status: isOpen ? "closed" : "open" })}
        className="btn btn-secondary"
      >
        {isOpen ? "Close" : "Reopen"}
      </button>
      {/* Jobs with applications can only be closed, so the history is kept. */}
      {job.applicationCount === 0 && (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleDelete}
          className="btn btn-danger"
        >
          Delete
        </button>
      )}
      <ErrorMessage message={error} />
    </>
  );
}
