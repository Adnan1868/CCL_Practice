import readline from "readline";
import { login } from "./auth";
import {
  Account,
  addAccount,
  deleteAccountById,
  getAdmins,
  getNextId,
  getUsers,
  loadAccounts,
} from "./store";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(q: string): Promise<string> {
  return new Promise((resolve) => rl.question(q, resolve));
}

function isValidName(name: string): boolean {
  return /^[A-Za-z ]+$/.test(name);
}

async function loginPage() {
  console.log("\n=== LOGIN ===");
  const email = (await ask("Email: ")).trim();
  const password = (await ask("Password: ")).trim();

  const res = login(email, password);
  if (!res.ok) {
    console.log(`${res.message}`);
    return;
  }

  if (res.role === "superadmin") {
    await superAdminDashboard();
  } else if (res.role === "admin") {
    await adminDashboard(res.account);
  } else {
    await userDashboard(res.account);
  }
}

async function superAdminDashboard() {
  while (true) {
    console.log("\n=== SUPER ADMIN DASHBOARD ===");
    console.log("1) View all Admins");
    console.log("2) View all Users");
    console.log("3) Add Admin");
    console.log("4) Add User");
    console.log("5) Delete Admin/User by ID");
    console.log("0) Logout");

    const choice = (await ask("Choose: ")).trim();

    if (choice === "1") printList(getAdmins());
    else if (choice === "2") printList(getUsers());
    else if (choice === "3") await addNewAccount("admin");
    else if (choice === "4") await addNewAccount("user");
    else if (choice === "5") await deleteById();
    else if (choice === "0") break;
    else console.log("Invalid option.");
  }
}

async function adminDashboard(admin: Account) {
  console.log(`\nWelcome Admin: ${admin.name}`);
  while (true) {
    console.log("\n=== ADMIN DASHBOARD ===");
    console.log("1) View Users");
    console.log("2) Add User");
    console.log("3) Delete User by ID");
    console.log("0) Logout");

    const choice = (await ask("Choose: ")).trim();

    if (choice === "1") printList(getUsers());
    else if (choice === "2") await addNewAccount("user");
    else if (choice === "3") await deleteUserOnly();
    else if (choice === "0") break;
    else console.log("Invalid option.");
  }
}

async function userDashboard(user: Account) {
  console.log("\n=== USER DASHBOARD ===");
  console.log(`ID: ${user.id}`);
  console.log(`Name: ${user.name}`);
  console.log(`Email: ${user.email}`);
  console.log(`Address: ${user.address}`);
  console.log(`Password: ${user.password}`);
  await ask("\nPress Enter to logout...");
}

function printList(list: Account[]) {
  if (list.length === 0) {
    console.log("No data found.");
    return;
  }
  console.log("\n--- List ---");
  for (const a of list) {
    console.log(
      `ID:${a.id} | Role:${a.role} | Name:${a.name} | Email:${a.email} | Address:${a.address}`,
    );
  }
}

async function addNewAccount(role: "admin" | "user") {
  const id = getNextId();
  console.log(`Generated ID: ${id}`);

  const name = (await ask("Name: ")).trim();
  const email = (await ask("Email: ")).trim();
  const password = (await ask("Password: ")).trim();
  const address = (await ask("Address: ")).trim();

  if (!name || !email || !password || !address) {
    console.log("All fields are required.");
    return;
  }
  if (!isValidName(name)) {
    console.log("Invalid name. Only letters and spaces allowed.");
    return;
  }

  const exists = loadAccounts().some(
    (a) => a.email.toLowerCase() === email.toLowerCase(),
  );
  if (exists) {
    console.log("This email already exists.");
    return;
  }

  const account: Account = { id, role, name, email, password, address };
  addAccount(account);
  console.log(`${role} created.`);
}

async function deleteById() {
  const id = Number((await ask("Enter ID to delete: ")).trim());
  if (!Number.isInteger(id)) {
    console.log("Invalid ID.");
    return;
  }

  const ok = deleteAccountById(id);
  console.log(ok ? " Deleted." : "ID not found.");
}

async function deleteUserOnly() {
  const id = Number((await ask("Enter User ID to delete: ")).trim());
  if (!Number.isInteger(id)) {
    console.log("Invalid ID.");
    return;
  }

  const all = loadAccounts();
  const target = all.find((a) => a.id === id);

  if (!target) {
    console.log("User not found.");
    return;
  }
  if (target.role !== "user") {
    console.log("Admin cannot delete Admin. Only Users.");
    return;
  }

  const ok = deleteAccountById(id);
  console.log(ok ? " User deleted." : "Delete failed.");
}

async function main() {
  while (true) {
    await loginPage();
    const again = (await ask("\nLogin again? (y/n): ")).trim().toLowerCase();
    if (again !== "y") break;
  }

  rl.close();
  console.log("Bye");
}

main();
