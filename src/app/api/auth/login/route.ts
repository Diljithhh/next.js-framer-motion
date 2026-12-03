import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { loginLimits, userDb } from '@/lib/db';
import { verifyPassword, generateToken, setAuthToken } from '@/lib/auth';
import { apiError, credentials, readJson } from '@/lib/api-validation';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = credentials(await readJson(request));
    const key = createHash('sha256').update(username.toLowerCase()).digest('hex');
    const retryAfter = loginLimits.consume(key);
    if (retryAfter) return NextResponse.json({ error: 'Too many login attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(retryAfter) } });

    const user = userDb.getByUsername(username);
    // Perform bcrypt work for missing users too, reducing username timing differences.
    const valid = await verifyPassword(password, user?.password_hash || '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');
    if (!user || !valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const token = generateToken({ userId: user.id, username: user.username });
    await setAuthToken(token);
    loginLimits.clear(key);
    return NextResponse.json({ success: true, user: { id: user.id, username: user.username } });
  } catch (error) {
    return apiError(error);
  }
}
