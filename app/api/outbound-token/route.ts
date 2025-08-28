import { NextRequest, NextResponse } from 'next/server';

const DESCOPE_PROJECT_ID = process.env.DESCOPE_PROJECT_ID!;
const DESCOPE_MANAGEMENT_KEY = process.env.DESCOPE_MANAGEMENT_KEY!;

export async function POST(req: NextRequest) {
  try {
    const { appId, userId, scopes } = await req.json();
    if (!DESCOPE_PROJECT_ID || !DESCOPE_MANAGEMENT_KEY) {
      return NextResponse.json({ error: 'Missing Descope env' }, { status: 500 });
    }
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DESCOPE_PROJECT_ID}:${DESCOPE_MANAGEMENT_KEY}`,
    };
    const url = scopes && Array.isArray(scopes) && scopes.length
      ? 'https://api.descope.com/v1/mgmt/outbound/app/user/token'
      : 'https://api.descope.com/v1/mgmt/outbound/app/user/token/latest';
    const body: any = { appId, userId };
    if (scopes && Array.isArray(scopes) && scopes.length) body.scopes = scopes;

    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await resp.json();
    if (!resp.ok) {
      return NextResponse.json({ error: data?.message || 'Failed to fetch token', details: data }, { status: resp.status });
    }
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unexpected error' }, { status: 500 });
  }
}
