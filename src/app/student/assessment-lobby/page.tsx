import { AssessmentLobby } from "./_components/assessment-lobby";
import {
  activeAssessment,
  nextSession,
  studentSummary,
  todaySchedule,
} from "./_data";

export default function AssessmentLobbyPage() {
  return (
    <div className="flex w-full flex-col gap-xl bg-slate-canvas p-md font-body text-ink antialiased lg:p-xl">
      <AssessmentLobby
        student={studentSummary}
        schedule={todaySchedule}
        active={activeAssessment}
        nextSession={nextSession}
      />
    </div>
  );
}
