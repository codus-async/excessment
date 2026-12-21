import { TheoryBuilderScreen } from "./_components/theory-builder-screen";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function TheoryBuilderPage({ searchParams }: Props) {
  const params = await searchParams;
  const testIdParam = params.testId;
  const testId = Array.isArray(testIdParam) ? testIdParam[0] : testIdParam;

  return <TheoryBuilderScreen key={testId ?? "new"} testId={testId} />;
}
