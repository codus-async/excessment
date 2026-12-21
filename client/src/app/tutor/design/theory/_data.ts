export type TheoryNestedQuestion = {
  id: string;
  text: string;
  imageUrl: string;
  imageName: string;
  marks: number;
};

export type TheorySubQuestion = {
  id: string;
  text: string;
  imageUrl: string;
  imageName: string;
  multiline?: boolean;
  marks: number;
  nestedQuestions: TheoryNestedQuestion[];
};

export type TheoryQuestion = {
  id: string;
  text: string;
  imageUrl: string;
  imageName: string;
  marks: number;
  subQuestions: TheorySubQuestion[];
};

export type TheoryQuestionPath = {
  rootId: string;
  subQuestionId?: string;
  nestedQuestionId?: string;
};

export type TheoryQuestionField =
  | "text"
  | "imageUrl"
  | "imageName"
  | "multiline";

export function createBlankTheoryQuestion(id: string): TheoryQuestion {
  return {
    id,
    text: "",
    imageUrl: "",
    imageName: "",
    marks: 1,
    subQuestions: [],
  };
}

export function createBlankTheorySubQuestion(id: string): TheorySubQuestion {
  return {
    id,
    text: "",
    imageUrl: "",
    imageName: "",
    marks: 1,
    nestedQuestions: [],
  };
}

export function createBlankTheoryNestedQuestion(
  id: string,
): TheoryNestedQuestion {
  return { id, text: "", imageUrl: "", imageName: "", marks: 1 };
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
