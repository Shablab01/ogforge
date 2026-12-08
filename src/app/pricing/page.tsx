import { PricingClient } from '@/components/PricingClient';

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>;
}) {
  const sp = await searchParams;
  return <PricingClient canceled={sp.canceled === '1'} />;
}
