import express, { type Request,type Response } from "express";
import multer from "multer";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extractQuestionsFromPDF } from "./parser.js";
import {generateQuestionPaper} from "./generator.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (_req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed"));
        }
    },
});

app.use(express.static(path.join(__dirname, "../public")));

app.post("/api/generate", upload.array("pdfs",20), async (req:Request, res:Response):Promise<void> => {
    try {
        const files = req.files as Express.Multer.File[] | undefined;
        if (!files || files.length === 0) {
            res.status(400).json({ error: "No files uploaded" });
            return;
        }

        const subject = String(req.body.subjectName || 'Unnamed Subject');
        const totalMarks = Number(req.body.totalMarks);
        const marksPerQuestions = Number(req.body.marksPerQuestions) || 1;

        if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
            res.status(400).json({ error: "Invalid total marks" });
            return; 
        }

        const extractedArrays = await Promise.all(
            files.map((file)=> extractQuestionsFromPDF(file.buffer,file.originalname))
        );

        const questions = extractedArrays.flat();
        // Log the number of questions extracted from each PDF
        // console.log(questions);

        const generatedPaper = generateQuestionPaper({questionPool: questions, subjectName: subject, totalMarks, marksPerQuestion: marksPerQuestions});

        const fileName = `Question_Paper_${Date.now()}.txt`;
        const outputFilePath = path.join(__dirname, "../output",fileName);
        await fs.writeFile(outputFilePath, generatedPaper, "utf-8");

        res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.send(generatedPaper);

    }catch(err){
        console.error(err);
        const statusCode = err instanceof Error && err.message === "No questions available to generate the paper" ? 400 : 500;
        res.status(statusCode).json({ error: err instanceof Error ? err.message : "An unexpected error occurred" });        
    }
})

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});