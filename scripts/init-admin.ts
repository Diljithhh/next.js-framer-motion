// Run this script to create your initial admin user
// Usage: node --import tsx scripts/init-admin.ts <username> <password> (12+ characters, up to 72 UTF-8 bytes)

import { userDb } from '../src/lib/db';
import { hashPassword } from '../src/lib/auth';

const username = process.argv[2];
const password = process.argv[3];

if (!username || username.length > 64 || !password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
  console.error('Usage: node --import tsx scripts/init-admin.ts <username> <password> (12+ characters, up to 72 UTF-8 bytes)');
  process.exit(1);
}

async function initAdmin() {
  try {
    // Check if user already exists
    const existing = userDb.getByUsername(username);
    if (existing) {
      console.error(`User "${username}" already exists!`);
      process.exit(1);
    }

    const passwordHash = await hashPassword(password);
    userDb.create(username, passwordHash);

    console.log(`✅ Admin user "${username}" created successfully!`);
    console.log('You can now log in at /admin/login');
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

initAdmin();

