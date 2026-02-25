import * as fs from "fs";

export type User = {
  id: number;
  name: string;
  email: string;
  address: string;
};

const DB_FILE = "users.json";

function ensureFileExists(): void {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function loadUsers(): User[] {
  ensureFileExists();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const arr = JSON.parse(raw) as any[];

  return arr.map((u) => ({
    id: Number(u.id),
    name: String(u.name),
    email: String(u.email),
    address: String(u.address),
  })) as User[];
}

export function getNextUserId(): number {
  const users = loadUsers();
  if (users.length === 0) return 1;

  const maxId = Math.max(...users.map((u) => u.id));
  return maxId + 1;
}

export function saveUsers(users: User[]): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), "utf-8");
}

export function addUser(user: User): void {
  const users = loadUsers();
  users.push(user);
  saveUsers(users);
}

export function findUserById(id: number): User | null {
  const users = loadUsers();
  return users.find((u) => u.id === id) ?? null;
}

export function deleteUserById(id: number): boolean {
  const users = loadUsers();
  const newUsers = users.filter((u) => u.id !== id);
  if (newUsers.length === users.length) return false;
  saveUsers(newUsers);
  return true;
}

export function updateUserById(
  id: number,
  updates: { name?: string; email?: string; address?: string },
): User | null {
  const users = loadUsers();
  const user = users.find((u) => u.id === id);
  if (!user) return null;

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.email !== undefined) user.email = updates.email;
  if (updates.address !== undefined) user.address = updates.address;

  saveUsers(users);
  return user;
}

export function searchUsers(query: string): User[] {
  const users = loadUsers();
  const q = query.trim().toLowerCase();

  return users.filter(
    (u) =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
  );
}
