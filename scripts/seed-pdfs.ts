import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '../sample-pdfs');

interface TeacherSample {
  filename: string;
  teacherName: string;
  questions: string[];
}

const SAMPLES: TeacherSample[] = [
  {
    filename: 'teacher_1_os.pdf',
    teacherName: 'Prof. A. Sen',
    questions: [
      '1. Define thrashing in virtual memory management.',
      '2. What is the primary role of the Translation Lookaside Buffer (TLB)?',
      '3. State the four necessary conditions for a deadlock to occur.',
      '4. Differentiate between preemptive and non-preemptive CPU scheduling.',
    ],
  },
  {
    filename: 'teacher_2_os.pdf',
    teacherName: 'Prof. R. Das',
    questions: [
      'Q1. Explain the concept of Belady’s Anomaly in page replacement.',
      'Q2. What is a critical section in concurrent process execution?',
      'Q3. Define context switching and mention one overhead associated with it.',
      'Q4. What is the difference between a process and a thread?',
    ],
  },
  {
    filename: 'teacher_3_os.pdf',
    teacherName: 'Prof. S. Mukherjee',
    questions: [
      '1) State the function of a semaphore in process synchronization.',
      '2) What is internal fragmentation in contiguous memory allocation?',
      '3) Name two disk scheduling algorithms designed to reduce seek time.',
      '4) Define race condition with a brief example.',
    ],
  },
  {
    filename: 'teacher_4_os.pdf',
    teacherName: 'Prof. K. Roy',
    questions: [
      '(1) What is demand paging in modern operating systems?',
      '(2) State the purpose of the Process Control Block (PCB).',
      '(3) Explain the aging technique used to prevent starvation.',
      '(4) What is a zombie process in UNIX-like systems?',
    ],
  },
  {
    filename: 'teacher_5_os.pdf',
    teacherName: 'Prof. M. Chatterjee',
    questions: [
      'Q.1: Define spooling and give one practical use case.',
      'Q.2: What is the Banker’s Algorithm used for?',
      'Q.3: Differentiate between logical address and physical address.',
      'Q.4: State the role of the bootstrap loader during system startup.',
    ],
  },
];

function createPdf(sample: TeacherSample): Promise<void> {
  return new Promise((resolve, reject) => {
    const filePath = path.join(OUTPUT_DIR, sample.filename);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Simulate realistic university header noise that the parser should ignore
    doc.fontSize(14).text('Department of Computer Science - Question Bank', { align: 'center' });
    doc.fontSize(10).text(`Submitted by: ${sample.teacherName} | Subject: Operating Systems`, {
      align: 'center',
    });
    doc.moveDown(1.5);

    doc.fontSize(11);
    for (const q of sample.questions) {
      doc.text(q);
      doc.moveDown(0.8);
    }

    // Simulate footer noise
    doc.moveDown(2);
    doc.fontSize(9).text('Page 1', { align: 'right' });

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

async function main(): Promise<void> {
  await fs.promises.mkdir(OUTPUT_DIR, { recursive: true });
  await Promise.all(SAMPLES.map(createPdf));
  console.log(`Generated ${SAMPLES.length} sample PDFs in: ${OUTPUT_DIR}`);
}

main().catch((err) => {
  console.error('Failed to generate sample PDFs:', err);
  process.exit(1);
});