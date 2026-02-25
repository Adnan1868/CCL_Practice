import * as fs from "fs";

export type Role = "admin" | "user";

export type Account = {
  id: number;
  role: Role;
  name: string;
  email: string;
  password: string;
  address: string;
};

const DB_FILE = "users.json";

function ensureFileExists(): void {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function loadAccounts(): Account[] {
  ensureFileExists();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const arr = JSON.parse(raw) as any[];

  return arr.map((u) => ({
    id: Number(u.id),
    role: u.role === "admin" ? "admin" : "user",
    name: String(u.name),
    email: String(u.email),
    password: String(u.password),
    address: String(u.address),
  })) as Account[];
}

export function saveAccounts(accounts: Account[]): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(accounts, null, 2), "utf-8");
}

export function getNextId(): number {
  const accounts = loadAccounts();
  if (accounts.length === 0) return 1;
  const maxId = Math.max(...accounts.map((a) => a.id));
  return maxId + 1;
}

export function findById(id: number): Account | null {
  const accounts = loadAccounts();
  return accounts.find((a) => a.id === id) ?? null;
}

export function findByEmail(email: string): Account | null {
  const accounts = loadAccounts();
  return (
    accounts.find((a) => a.email.toLowerCase() === email.toLowerCase()) ?? null
  );
}

export function addAccount(account: Account): void {
  const accounts = loadAccounts();
  accounts.push(account);
  saveAccounts(accounts);
}

export function deleteAccountById(id: number): boolean {
  const accounts = loadAccounts();
  const newList = accounts.filter((a) => a.id !== id);
  if (newList.length === accounts.length) return false;
  saveAccounts(newList);
  return true;
}

export function getAdmins(): Account[] {
  return loadAccounts().filter((a) => a.role === "admin");
}

export function getUsers(): Account[] {
  return loadAccounts().filter((a) => a.role === "user");
}
