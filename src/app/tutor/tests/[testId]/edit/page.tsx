import { notFound } from "next/navigation";
import { EditTestScreen } from "../../_components/edit-test-screen";
import { tutorTests } from "../../_data";

type Props = {
  params: Promise<{ testId: string }>;
};

export function generateStaticParams() {
  return tutorTests.map((test) => ({ testId: test.id }));
}

export default async function EditTestPage({ params }: Props) {
  const { testId } = await params;
  const test = tutorTests.find((item) => item.id === testId);

  if (!test) notFound();

  return <EditTestScreen test={test} />;
}
