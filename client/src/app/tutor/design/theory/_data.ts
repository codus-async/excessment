export type TheoryNestedQuestion = {
  id: string;
  text: string;
  imageName: string;
};

export type TheorySubQuestion = {
  id: string;
  text: string;
  imageName: string;
  multiline?: boolean;
  nestedQuestions: TheoryNestedQuestion[];
};

export type TheoryQuestion = {
  id: string;
  text: string;
  imageName: string;
  subQuestions: TheorySubQuestion[];
};

export type TheoryQuestionPath = {
  rootId: string;
  subQuestionId?: string;
  nestedQuestionId?: string;
};

export type TheoryQuestionField = "text" | "imageName";

export const INITIAL_THEORY_QUESTIONS: TheoryQuestion[] = [
  {
    id: "root-1",
    text: "State Faraday's laws of electromagnetic induction and explain the factors affecting induced EMF.",
    imageName: "",
    subQuestions: [
      {
        id: "root-1-sub-a",
        text: "Derive the expression for induced EMF in a straight conductor moving perpendicular to a magnetic field.",
        imageName: "fig_01a.png",
        multiline: true,
        nestedQuestions: [
          {
            id: "root-1-sub-a-nested-i",
            text: "Calculate the induced EMF when a 0.4 m rod moves at 5 m/s in a 0.25 T field.",
            imageName: "",
          },
          {
            id: "root-1-sub-a-nested-ii",
            text: "State the direction of the induced current using Fleming's Right-Hand Rule.",
            imageName: "",
          },
        ],
      },
      {
        id: "root-1-sub-b",
        text: "Explain two practical applications of eddy currents in electrical braking systems.",
        imageName: "",
        nestedQuestions: [],
      },
    ],
  },
  { id: "root-2", text: "", imageName: "", subQuestions: [] },
  { id: "root-3", text: "", imageName: "", subQuestions: [] },
];

export function copyTheoryQuestions(questions: TheoryQuestion[]) {
  return questions.map((question) => ({
    ...question,
    subQuestions: question.subQuestions.map((subQuestion) => ({
      ...subQuestion,
      nestedQuestions: subQuestion.nestedQuestions.map((nestedQuestion) => ({
        ...nestedQuestion,
      })),
    })),
  }));
}

export function createBlankTheoryQuestion(id: string): TheoryQuestion {
  return { id, text: "", imageName: "", subQuestions: [] };
}

export function createBlankTheorySubQuestion(id: string): TheorySubQuestion {
  return {
    id,
    text: "",
    imageName: "",
    nestedQuestions: [],
  };
}

export function createBlankTheoryNestedQuestion(
  id: string,
): TheoryNestedQuestion {
  return { id, text: "", imageName: "" };
}
