// Login helpers: password hashing, JWT, auth cookie, and role checks.
import "server-only";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/response";
import { findById } from "@/lib/store";

// demo only, use an environment variable in production
const JWT_SECRET = new TextEncoder().encode("job-portal-class-demo-secret-key-123456");

const COOKIE_NAME = "token";
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

// Use before sending a user anywhere, so the password hash never leaks.
export function removePassword(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
}

// Call after a successful login. Works in Route Handlers only,
// because pages cannot set cookies.
export async function setAuthCookie(user) {
  // Only the id goes in the token. Role and isActive are read from the store
  // on every request, so blocking a user takes effect immediately.
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${ONE_DAY_IN_SECONDS}s`)
    .sign(JWT_SECRET);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // browser JavaScript cannot read the token
    sameSite: "lax", // helps protect against cross-site requests
    // "secure" is left out so the demo also works on plain http.
    path: "/",
    maxAge: ONE_DAY_IN_SECONDS,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

async function getUserFromToken(token) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, { algorithms: ["HS256"] });
    const user = findById("users", payload.sub);
    // The user can be missing after a server restart, because ids are new.
    return user ? removePassword(user) : null;
  } catch {
    // Expired or changed tokens simply count as "not logged in".
    return null;
  }
}

// For pages: returns the logged-in user, or null if logged out or blocked.
// Call it inside a <Suspense> boundary, because it reads cookies.
export async function getCurrentUser() {
  // Next.js may prepare pages before they are opened. This makes it wait for
  // the real visit, so pages never show old data from our in-memory store.
  await io();
  const cookieStore = await cookies();
  const user = await getUserFromToken(cookieStore.get(COOKIE_NAME)?.value);
  return user?.isActive ? user : null;
}

// For API routes: returns the user or throws, so handleError sends 401/403.
// Example: const user = await requireUser(request, ["employer"]);
export async function requireUser(request, roles = []) {
  const user = await getUserFromToken(request.cookies.get(COOKIE_NAME)?.value);

  if (!user) {
    throw new ApiError("Please log in first", 401);
  }
  if (!user.isActive) {
    throw new ApiError("Your account has been blocked", 403);
  }
  // An empty list means any logged-in user is allowed.
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw new ApiError("You do not have permission to do this", 403);
  }

  return user;
}

// For protected pages: returns the user, or sends them to a page they may see.
// Example: const user = await requirePageUser(["employer"]);
export async function requirePageUser(roles) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect("/");
  return user;
}
