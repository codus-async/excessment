import { GradesScreen } from "./_components/grades-screen";
import { tutorGrades } from "./_data";

export default function GradesPage() {
  return <GradesScreen grades={tutorGrades} />;
}
