import { NextResponse } from 'next/server';
import { getCurrentUser, toPublicUser } from '@/lib/auth';
import { rotateUserSecret } from '@/lib/store';

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const updated = rotateUserSecret(user.id);
  if (!updated) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ user: toPublicUser(updated) });
}
