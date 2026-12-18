import "server-only";
import type { AnswerKey, ExamQuestion } from "./examination-types";

export type MockExamQuestion = ExamQuestion & {
  correctAnswer: AnswerKey;
};

const optionKeys: AnswerKey[] = ["A", "B", "C", "D"];

function createQuestion(
  number: number,
  prompt: string,
  options: [string, string, string, string],
  correctAnswer: AnswerKey,
  imageUrl?: string,
): MockExamQuestion {
  return {
    id: `physics-${number}`,
    number,
    prompt,
    options: options.map((label, index) => ({
      key: optionKeys[index],
      label,
    })),
    imageUrl,
    imageAlt: imageUrl
      ? "Series-parallel resistor circuit between terminals X and Y"
      : undefined,
    imageCaption: imageUrl
      ? "Figure 7.1 — Series-parallel DC network (not drawn to scale)"
      : undefined,
    marks: 5,
    correctAnswer,
  };
}

export const MOCK_EXAM_ATTEMPT_ID = "phy-week-3";
export const MOCK_EXAM_DURATION_SECONDS = 30 * 60;

export const mockPhysicsQuestions: MockExamQuestion[] = [
  createQuestion(
    1,
    "Which equation expresses Ohm's law for a resistor?",
    ["P = I ÷ R", "V = I × R", "R = V × I", "I = V × R"],
    "B",
  ),
  createQuestion(
    2,
    "A 6 Ω resistor is connected to a 12 V supply. What current flows through it?",
    ["0.5 A", "2 A", "6 A", "72 A"],
    "B",
  ),
  createQuestion(
    3,
    "What is the total resistance of 2 Ω and 3 Ω resistors connected in series?",
    ["1.2 Ω", "2.5 Ω", "5 Ω", "6 Ω"],
    "C",
  ),
  createQuestion(
    4,
    "What is the equivalent resistance of 6 Ω and 3 Ω resistors connected in parallel?",
    ["2 Ω", "3 Ω", "9 Ω", "18 Ω"],
    "A",
  ),
  createQuestion(
    5,
    "In the external circuit, conventional current flows from the:",
    [
      "Positive terminal to the negative terminal",
      "Negative terminal to the positive terminal",
      "Higher resistance to the lower resistance only",
      "Centre of the cell toward both terminals",
    ],
    "A",
  ),
  createQuestion(
    6,
    "Which equation gives the electrical power transferred by a component?",
    ["P = V ÷ I", "P = R ÷ I", "P = V × I", "P = V + I"],
    "C",
  ),
  createQuestion(
    7,
    "A 12.0 V DC source is connected across the series-parallel resistor network shown. Find the total resistance between X and Y and the current through the 6.0 Ω resistor.",
    [
      "6.0 Ω and 2.00 A",
      "8.0 Ω and 1.00 A",
      "10.0 Ω and 1.20 A",
      "22.0 Ω and 0.55 A",
    ],
    "B",
    "/circuit-question.svg",
  ),
  createQuestion(
    8,
    "What is the SI unit of electric charge?",
    ["Ampere", "Volt", "Ohm", "Coulomb"],
    "D",
  ),
  createQuestion(
    9,
    "How should a fuse be connected to protect an electrical appliance?",
    [
      "In parallel with the appliance",
      "In series with the appliance",
      "Across the supply terminals only",
      "In parallel with the switch",
    ],
    "B",
  ),
  createQuestion(
    10,
    "How is an ammeter connected when measuring current through a component?",
    [
      "In series with the component",
      "In parallel with the component",
      "Across the power supply only",
      "It is not connected to the circuit",
    ],
    "A",
  ),
  createQuestion(
    11,
    "How is a voltmeter connected to measure the potential difference across a resistor?",
    [
      "In series with the resistor",
      "Between the resistor and the switch",
      "In series with the power supply",
      "In parallel with the resistor",
    ],
    "D",
  ),
  createQuestion(
    12,
    "How much energy is equal to one kilowatt-hour?",
    ["3.6 × 10³ J", "3.6 × 10⁴ J", "3.6 × 10⁶ J", "3.6 × 10⁹ J"],
    "C",
  ),
  createQuestion(
    13,
    "For a wire of the same material and cross-sectional area, what happens to its resistance if its length doubles?",
    [
      "It doubles",
      "It halves",
      "It becomes four times larger",
      "It remains unchanged",
    ],
    "A",
  ),
  createQuestion(
    14,
    "Why does a conventional transformer require an alternating current?",
    [
      "It keeps the primary coil resistance at zero",
      "It creates a changing magnetic flux in the core",
      "It prevents current from flowing in the secondary coil",
      "It changes the frequency to zero",
    ],
    "B",
  ),
  createQuestion(
    15,
    "What is the period of an alternating signal with a frequency of 50 Hz?",
    ["0.002 s", "0.01 s", "0.02 s", "50 s"],
    "C",
  ),
  createQuestion(
    16,
    "What happens when two like magnetic poles are brought close together?",
    [
      "They repel",
      "They attract",
      "They lose their magnetism immediately",
      "They produce an electric current in all cases",
    ],
    "A",
  ),
  createQuestion(
    17,
    "A 5 Ω resistor carries a current of 2 A. How much power does it dissipate?",
    ["2.5 W", "5 W", "10 W", "20 W"],
    "D",
  ),
  createQuestion(
    18,
    "A charge of 10 C passes a point in 2 s. What is the current?",
    ["0.2 A", "5 A", "12 A", "20 A"],
    "B",
  ),
  createQuestion(
    19,
    "Which quantity is the same through every component in a series circuit?",
    ["Potential difference", "Resistance", "Current", "Power"],
    "C",
  ),
  createQuestion(
    20,
    "Which quantity is the same across each branch of a parallel circuit?",
    ["Potential difference", "Current", "Resistance", "Charge"],
    "A",
  ),
];

export function getPublicMockQuestions(): ExamQuestion[] {
  return mockPhysicsQuestions.map((question) => ({
    id: question.id,
    number: question.number,
    prompt: question.prompt,
    options: question.options,
    imageUrl: question.imageUrl,
    imageAlt: question.imageAlt,
    imageCaption: question.imageCaption,
    marks: question.marks,
  }));
}
