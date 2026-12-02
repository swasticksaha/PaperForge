import {PDFParse} from 'pdf-parse';
import { randomUUID } from 'crypto';
import type { Question } from './types/paper.js';
const QUESTION_MARKER_REGEX = /(?:^|\n|\s+)(?=(?:Q\.?\s*\d+[\.\)\:\-]|(?:\(?\d+[\.\)\:\-]))\s+)/gi;

export async function extractQuestionsFromPDF(pdfBuffer: Buffer,sourceFile:string): Promise<Question[]> {
    const parser = new PDFParse({data: pdfBuffer});
    let rawText = "";

    try {
        const result = await parser.getText();
        rawText = result.text ?? '';
    }finally{
        await parser.destroy();
    }

    const lines = rawText
    .split(QUESTION_MARKER_REGEX)
    .map((chunk) => chunk.replace(/\s+/g, ' ').trim())
    .filter((chunk) => chunk.length > 0);

    const questions : Question[] = [];

    for(const line of lines){
        const match = line.match(/^(?:Q\.?\s*\d+[\.\)\:\-]|(?:\(?\d+[\.\)\:\-]))\s*(.+)$/i);
        if(!match) continue;

        const cleaned = match[1]?.replace(/\s*Page\s*\d+\s*$/i, '').trim() ?? '';

        if(cleaned.length > 8){
            questions.push({
                id: randomUUID(),
                text: cleaned,
                sourceFile,
            });
        }
    }
    console.log(questions);
    return questions;
}
