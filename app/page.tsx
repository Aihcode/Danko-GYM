import DankoGymLanding from '@/components/DankoGymLanding';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  return <DankoGymLanding initialEditMode={params.edit === '1'} />;
}
