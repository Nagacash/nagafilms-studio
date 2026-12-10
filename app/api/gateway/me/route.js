import { NextResponse } from 'next/server';
import { authenticateGatewayToken, spentTodayCredits } from '@/lib/gateway-auth';
import { getBalance } from '@/lib/credits';

const noStore = { 'Cache-Control': 'no-store' };

export async function GET(request) {
  const token = await authenticateGatewayToken(request);
  if (!token) return NextResponse.json({ error: 'Invalid token' }, { status: 401, headers: noStore });
  const [balance, spent] = await Promise.all([getBalance(token.userId), spentTodayCredits(token.userId)]);
  return NextResponse.json(
    { user: { id: token.userId }, wallet: { balance }, token: { dailyCapCredits: token.dailyCapCredits, spentTodayCredits: spent } },
    { headers: noStore },
  );
}
