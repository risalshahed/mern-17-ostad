// Browser helpers used by the forms and buttons.
import { z } from "zod";

// Calls our API and returns data, or throws an error with a message to show.
export async function apiRequest(path, method, body) {
  let result;
  try {
    const response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    result = await response.json();
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }

  if (!result.success) throw new Error(result.message);
  return result.data;
}

// Checks a form with the same rules as the API, so users see mistakes instantly.
// Returns one message per field, or null when everything is valid.
export function getFormErrors(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return null;

  const { fieldErrors } = z.flattenError(result.error);
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]])
  );
}
