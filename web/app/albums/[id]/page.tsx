import GalleryScreen from "../../gallery/GalleryScreen";

// Public album gallery. Album ids are API UUIDs, rendered on demand.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GalleryScreen albumId={id} />;
}
