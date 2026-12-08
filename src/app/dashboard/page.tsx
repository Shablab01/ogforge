import { redirect } from 'next/navigation';
import { getCurrentUser, toPublicUser } from '@/lib/auth';
import { listTemplatesByUser } from '@/lib/store';
import { DashboardClient } from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const sp = await searchParams;
  const templates = listTemplatesByUser(user.id);

  return (
    <DashboardClient
      initialUser={toPublicUser(user)}
      initialTemplates={templates}
      upgraded={sp.upgraded === '1'}
    />
  );
}
