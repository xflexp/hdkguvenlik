#!/usr/bin/env node
/**
 * HDK Güvenlik - Yönetici Parola Hash Oluşturucu
 * Kullanım: node scripts/hash-admin-password.mjs "GucluParolaniz123!"
 * (Argüman verilmezse etkileşimli olarak sorar.)
 */
import crypto from "crypto";
import readline from "readline";

function hashPassword(password) {
  if (typeof password !== "string" || password.length < 10) {
    console.error("Hata: Parola en az 10 karakter uzunluğunda olmalıdır.");
    process.exit(1);
  }
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt:${salt.toString("hex")}:${derived.toString("hex")}`;
}

const argPassword = process.argv[2];

if (argPassword) {
  const hash = hashPassword(argPassword);
  console.log("\nAşağıdaki satırı .env.local ve Vercel Environment Variables alanına ekleyin:\n");
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  process.exit(0);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Yeni yönetici parolası (en az 10 karakter): ", (answer) => {
  rl.close();
  const hash = hashPassword(answer.trim());
  console.log("\nAşağıdaki satırı .env.local ve Vercel Environment Variables alanına ekleyin:\n");
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
});
