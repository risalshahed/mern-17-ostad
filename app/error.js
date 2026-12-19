"use client"; // Next.js requires error pages to be Client Components

import { useEffect } from "react";

// Shown when a page crashes, so users never see a blank screen.
export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="py-16 text-center">
      <h1 className="page-title">Something went wrong</h1>
      <p className="mt-2 text-stone-600">This page could not be loaded.</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
