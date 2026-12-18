import { ExaminationRunner } from "./_components/examination-runner";

export default async function ExaminationPage({
  params,
}: {
  params: Promise<{ attempt_id: string }>;
}) {
  const { attempt_id: attemptId } = await params;

  return <ExaminationRunner attemptId={attemptId} />;
}