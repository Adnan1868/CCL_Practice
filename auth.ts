import { Account, findByEmail } from "./store";

export type LoginResult =
  | { ok: true; role: "superadmin"; account: null }
  | { ok: true; role: "admin" | "user"; account: Account }
  | { ok: false; message: string };

const SUPER_ADMIN_EMAIL = "superadmin@gmail.com";
const SUPER_ADMIN_PASSWORD = "super123";

export function login(email: string, password: string): LoginResult {
  if (
    email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() &&
    password === SUPER_ADMIN_PASSWORD
  ) {
    return { ok: true, role: "superadmin", account: null };
  }

  const account = findByEmail(email);
  if (!account) return { ok: false, message: "Account not found." };

  if (account.password !== password) {
    return { ok: false, message: "Wrong password." };
  }

  return { ok: true, role: account.role, account };
}
