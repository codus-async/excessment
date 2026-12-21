export type ObjectiveQuestionMode = "standard" | "gap" | "rich";

export type ObjectiveQuestion = {
  id: string;
  mode: ObjectiveQuestionMode;
  text: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  imageName: string;
  marks: number;
  correctAnswer: string;
  option2: string;
  option3: string;
  option4: string;
};

export type ObjectiveQuestionField =
  | "text"
  | "gapPrompt"
  | "underlineText"
  | "imageUrl"
  | "imageName"
  | "correctAnswer"
  | "option2"
  | "option3"
  | "option4";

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
    imageUrl: "",
    imageName: "",
    marks: 1,
    correctAnswer: "",
    option2: "",
    option3: "",
    option4: "",
  };
}

export function imageNameFromUrl(imageUrl: string): string {
  if (!imageUrl) return "";
  const clean = imageUrl.split(/[?#]/)[0] ?? imageUrl;
  const lastSegment = clean.split("/").filter(Boolean).pop();
  if (!lastSegment) return "Image";
  try {
    return decodeURIComponent(lastSegment);
  } catch {
    return lastSegment;
  }
}
