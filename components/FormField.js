"use client";

import { useId } from "react";

// A label, an input, and its error message. Pass as="textarea" or as="select"
// to change the kind of input.
export default function FormField({ label, error, hint, as: Input = "input", ...props }) {
  // Next.js keeps old pages in memory, so fixed ids could clash between pages.
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        className="input"
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        {...props}
      />
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? "text-red-700" : "text-stone-500"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
