import type { PaperConfig, Question } from "./types/paper.js";

function shuffleArray<T>(array : readonly T[]):T[] {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i]!, copy[j]!] = [copy[j]!, copy[i]!];
    }
    return copy;
}

function selectQuestions(
    questions:readonly Question[], 
    numQuestions:number):Question[] {
        const bySource = new Map<string, Question[]>();
        for (const q of questions) {
            const group = bySource.get(q.sourceFile) ?? [];
            group.push(q);
            bySource.set(q.sourceFile, group);
        }

        const shuffledGroups = Array.from(bySource.values()).map(group => {
            if (group.length <= numQuestions) {
                return group;
            }
            return shuffleArray(group).slice(0, numQuestions);
        });

        const shuffledSelectedQuestions = shuffleArray(shuffledGroups);

        const selectedQuestions: Question[] = [];
        const leftovers: Question[] = [];
        
        // Phase 1: Take 1 random question from each source file until we reach the required number of questions
        for (const bucket of shuffledSelectedQuestions) {
            if(selectedQuestions.length < numQuestions && bucket.length > 0) {
                selectedQuestions.push(bucket[0]!);
                leftovers.push(...bucket.slice(1));
            }else{
                leftovers.push(...bucket);
            }
        }

        // Phase 2: If we still need more questions, take from the leftovers
        const remainingNeeded = numQuestions - selectedQuestions.length;
        if (remainingNeeded > 0) {
            selectedQuestions.push(...shuffleArray(leftovers).slice(0, remainingNeeded));
        }

        return shuffleArray(selectedQuestions);
}

export function generateQuestionPaper({questionPool, subjectName, totalMarks, marksPerQuestion=1}:PaperConfig):string {
    if (!questionPool || questionPool.length === 0) {
        throw new Error("No questions available to generate the paper");
    }

    if( !Number.isFinite(totalMarks) || totalMarks <= 0 || !Number.isFinite(marksPerQuestion) || marksPerQuestion <= 0) {
        throw new Error("Total marks and marks per question must be positive numbers");
    }

    if (marksPerQuestion > totalMarks || totalMarks % marksPerQuestion !== 0) {
        throw new Error("Invalid marks distribution");
    }

    const numQuestions = totalMarks / marksPerQuestion;
    if (numQuestions > questionPool.length) {
        throw new Error("Not enough questions to meet the total marks requirement");
    }

    const selectedQuestions = selectQuestions(questionPool, numQuestions);
    const header = [
    '============================================================',
    `SUBJECT: ${subjectName.toUpperCase()}`,
    `FULL MARKS: ${totalMarks}   |   EACH QUESTION CARRIES: ${marksPerQuestion} MARK(S)`,
    `DATE: ${new Date().toLocaleDateString('en-IN')}`,
    '============================================================',
    'Instructions: Answer all the questions below.',
    '',
  ].join('\n');

  const body = selectedQuestions.map((q, index) => `${index + 1}. ${q.text}`).join('\n\n');
  return `${header}\n\n${body}`;
}