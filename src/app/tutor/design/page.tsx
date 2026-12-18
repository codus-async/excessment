import { designTests } from "./_data";
import { TestsDesignScreen } from "./_components/tests-design-screen";

export default function TestDesignPage() {
  return <TestsDesignScreen tests={designTests} />;
}
