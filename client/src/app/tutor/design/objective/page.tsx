import { ObjectiveBuilderScreen } from "./_components/objective-builder-screen";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ObjectiveBuilderPage({ searchParams }: Props) {
  const params = await searchParams;
  const testIdParam = params.testId;
  const testId = Array.isArray(testIdParam) ? testIdParam[0] : testIdParam;

  return <ObjectiveBuilderScreen key={testId ?? "new"} testId={testId} />;
}
