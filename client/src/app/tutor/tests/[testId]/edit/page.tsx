import { EditTestScreen } from "../../_components/edit-test-screen";

type Props = {
  params: Promise<{ testId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function EditTestPage({ params, searchParams }: Props) {
  const { testId } = await params;
  const query = await searchParams;
  const idsParam = query.ids;
  const rawIds = Array.isArray(idsParam) ? idsParam[0] : idsParam;
  const selectedIds = rawIds
    ?.split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  return (
    <EditTestScreen
      key={`${testId}-${selectedIds?.join(",") ?? ""}`}
      testId={testId}
      selectedIds={selectedIds && selectedIds.length > 1 ? selectedIds : undefined}
    />
  );
}
