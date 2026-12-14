import DashboardScreen from "../../DashboardScreen";

// Album management. Album ids are API UUIDs, rendered on demand.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DashboardScreen albumId={id} />;
}
