import { tutorTests } from "./_data";
import { TutorTestsScreen } from "./_components/tutor-tests-screen";

export default function TestsPage() {
  return <TutorTestsScreen tests={tutorTests} />;
}
