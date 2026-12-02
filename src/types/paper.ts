export interface Question {
  id: string;
  text: string;
  sourceFile: string;
}

export interface PaperConfig {
  questionPool: Question[];
  subjectName: string;
  totalMarks: number;
  marksPerQuestion: number;
}