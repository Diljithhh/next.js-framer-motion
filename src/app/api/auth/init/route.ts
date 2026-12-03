import { NextResponse } from 'next/server';

// Admin provisioning is local-only via scripts/init-admin.ts.
export async function POST() {
  return NextResponse.json({ error: 'Create admin accounts using the local setup script' }, { status: 403 });
}
