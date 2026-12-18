export type ObjectiveQuestionMode = "standard" | "gap" | "rich";

export type ObjectiveQuestion = {
  id: string;
  mode: ObjectiveQuestionMode;
  text: string;
  gapPrompt: string;
  underlineText: string;
  imageName: string;
  correctAnswer: string;
  option2: string;
  option3: string;
  option4: string;
};

export type ObjectiveQuestionField =
  | "text"
  | "gapPrompt"
  | "imageName"
  | "correctAnswer"
  | "option2"
  | "option3"
  | "option4";

export const PHYSICS_QUESTIONS: ObjectiveQuestion[] = [
  {
    id: "physics-1",
    mode: "standard",
    text: "Which law states induced EMF is proportional to rate of change of magnetic flux?",
    gapPrompt: "",
    underlineText: "",
    imageName: "",
    correctAnswer: "Faraday's Law",
    option2: "Coulomb's Law",
    option3: "Ohm's Law",
    option4: "Snell's Law",
  },
  {
    id: "physics-2",
    mode: "standard",
    text: "What resistance R balances the Wheatstone bridge shown?",
    gapPrompt: "",
    underlineText: "",
    imageName: "fig_02.png",
    correctAnswer: "12.0 Ω",
    option2: "4.0 Ω",
    option3: "8.0 Ω",
    option4: "16.0 Ω",
  },
  ...Array.from({ length: 6 }, (_, index) =>
    createBlankQuestion(index + 3, "standard"),
  ),
];

export const ENGLISH_QUESTIONS: ObjectiveQuestion[] = [
  {
    id: "english-1",
    mode: "gap",
    text: "",
    gapPrompt: "",
    underlineText: "",
    imageName: "",
    correctAnswer: "agronomist",
    option2: "archaeologist",
    option3: "astronomer",
    option4: "anthropologist",
  },
  {
    id: "english-2",
    mode: "gap",
    text: "",
    gapPrompt: "",
    underlineText: "",
    imageName: "",
    correctAnswer: "channels",
    option2: "chambers",
    option3: "charters",
    option4: "chancels",
  },
  {
    id: "english-3",
    mode: "gap",
    text: "",
    gapPrompt: "",
    underlineText: "",
    imageName: "",
    correctAnswer: "rainfall",
    option2: "harvest",
    option3: "drought",
    option4: "frost",
  },
  {
    id: "english-4",
    mode: "rich",
    text: "The loquacious guest spoke for hours.",
    gapPrompt: "",
    underlineText: "loquacious",
    imageName: "",
    correctAnswer: "talkative",
    option2: "taciturn",
    option3: "timid",
    option4: "tactful",
  },
  {
    id: "english-5",
    mode: "rich",
    text: "Her candid remarks surprised everyone.",
    gapPrompt: "",
    underlineText: "candid",
    imageName: "",
    correctAnswer: "evasive",
    option2: "frank",
    option3: "sincere",
    option4: "direct",
  },
  ...Array.from({ length: 1 }, (_, index) =>
    createBlankQuestion(index + 6, "rich"),
  ),
];

export function createBlankQuestion(
  number: number,
  mode: ObjectiveQuestionMode,
): ObjectiveQuestion {
  return {
    id: `new-${mode}-${number}`,
    mode,
    text: "",
    gapPrompt: "",
    underlineText: "",
    imageName: "",
    correctAnswer: "",
    option2: "",
    option3: "",
    option4: "",
  };
}

export function copyQuestions(questions: ObjectiveQuestion[]) {
  return questions.map((question) => ({ ...question }));
}
