import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { Question } from '../types';

export const exportExamToWord = async (questions: Question[], examId: string) => {
  // Separate questions by type
  const mcq = questions.filter(q => q.type === 'multiple_choice');
  const tf = questions.filter(q => q.type === 'true_false');
  const sa = questions.filter(q => q.type === 'short_answer');

  // Helper to create empty lines
  const emptyLine = () => new Paragraph({ text: "" });

  const documentChildren: any[] = [
    // Header
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "SỞ GIÁO DỤC VÀ ĐÀO TẠO ...", bold: true, size: 24 }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "TRƯỜNG THPT ....................", bold: true, size: 24 }),
      ],
    }),
    emptyLine(),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "KỲ THI KHẢO SÁT CHẤT LƯỢNG", bold: true, size: 28 }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "Môn: LỊCH SỬ VÀ ĐỊA LÍ (Phần Địa lí)", bold: true, size: 28 }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: `Mã đề: ${examId}`, italics: true, size: 24 }),
      ],
    }),
    emptyLine(),
    new Paragraph({
      children: [
        new TextRun({ text: "Họ và tên thí sinh: .....................................................", size: 24 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Lớp: .........................................................................", size: 24 }),
      ],
    }),
    emptyLine(),
    new Paragraph({
      text: "---------------------------------------------------------",
      alignment: AlignmentType.CENTER,
    }),
    emptyLine(),
  ];

  // Part I: Multiple Choice
  if (mcq.length > 0) {
    documentChildren.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({ text: "PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.", bold: true }),
        ],
      })
    );
    documentChildren.push(
      new Paragraph({
        children: [new TextRun({ text: "Thí sinh trả lời từ câu 1 đến câu " + mcq.length + ". Mỗi câu hỏi thí sinh chỉ chọn một phương án.", italics: true })]
      })
    );
    emptyLine();

    mcq.forEach((q, index) => {
      documentChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
            new TextRun({ text: q.text })
          ]
        })
      );
      if (q.context) {
        documentChildren.push(new Paragraph({ children: [new TextRun({ text: q.context, italics: true })] }));
      }

      q.options.forEach((opt, optIndex) => {
        documentChildren.push(
          new Paragraph({
            indent: { left: 720 }, // roughly 0.5 inch
            children: [
              new TextRun({ text: `${String.fromCharCode(65 + optIndex)}. `, bold: true }),
              new TextRun({ text: opt })
            ]
          })
        );
      });
      documentChildren.push(emptyLine());
    });
  }

  // Part II: True / False
  if (tf.length > 0) {
    documentChildren.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({ text: "PHẦN II. Câu trắc nghiệm đúng sai.", bold: true }),
        ],
      })
    );
    documentChildren.push(
      new Paragraph({
        children: [new TextRun({ text: `Thí sinh trả lời từ câu 1 đến câu ${tf.length}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.`, italics: true })]
      })
    );
    documentChildren.push(emptyLine());

    tf.forEach((q, index) => {
      documentChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
            new TextRun({ text: q.text })
          ]
        })
      );
      if (q.context) {
        documentChildren.push(new Paragraph({ children: [new TextRun({ text: q.context, italics: true })] }));
      }

      q.statements?.forEach((stmt, stmtIndex) => {
        documentChildren.push(
          new Paragraph({
            indent: { left: 720 },
            children: [
              new TextRun({ text: `${['a', 'b', 'c', 'd'][stmtIndex] || '?'}) `, bold: true }),
              new TextRun({ text: stmt.text })
            ]
          })
        );
      });
      documentChildren.push(emptyLine());
    });
  }

  // Part III: Short Answer
  if (sa.length > 0) {
    documentChildren.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({ text: "PHẦN III. Câu trắc nghiệm trả lời ngắn.", bold: true }),
        ],
      })
    );
    documentChildren.push(
      new Paragraph({
        children: [new TextRun({ text: `Thí sinh trả lời từ câu 1 đến câu ${sa.length}.`, italics: true })]
      })
    );
    documentChildren.push(emptyLine());

    sa.forEach((q, index) => {
      documentChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
            new TextRun({ text: q.text })
          ]
        })
      );
      if (q.context) {
        documentChildren.push(new Paragraph({ children: [new TextRun({ text: q.context, italics: true })] }));
      }

      documentChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Đáp án: ........................................................`, italics: true })
          ]
        })
      );
      documentChildren.push(emptyLine());
    });
  }

  // Answer Key Page
  documentChildren.push(
    new Paragraph({
      text: "--- PHỤ LỤC ĐÁP ÁN (DÀNH CHO GIÁO VIÊN) ---",
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      pageBreakBefore: true,
    })
  );
  
  if (mcq.length > 0) {
    documentChildren.push(new Paragraph({ children: [new TextRun({ text: "PHẦN I", bold: true })] }));
    mcq.forEach((q, i) => {
      documentChildren.push(new Paragraph({ text: `Câu ${i + 1}: ${String.fromCharCode(65 + q.correctAnswerIndex)}` }));
    });
    documentChildren.push(emptyLine());
  }

  if (tf.length > 0) {
    documentChildren.push(new Paragraph({ children: [new TextRun({ text: "PHẦN II", bold: true })] }));
    tf.forEach((q, i) => {
      documentChildren.push(new Paragraph({ text: `Câu ${i + 1}:` }));
      q.statements?.forEach((stmt, sIdx) => {
        documentChildren.push(new Paragraph({ 
          indent: { left: 720 },
          text: `${['a', 'b', 'c', 'd'][sIdx]}) ${stmt.isTrue ? "Đúng" : "Sai"}` 
        }));
      });
    });
    documentChildren.push(emptyLine());
  }

  if (sa.length > 0) {
    documentChildren.push(new Paragraph({ children: [new TextRun({ text: "PHẦN III", bold: true })] }));
    sa.forEach((q, i) => {
      documentChildren.push(new Paragraph({ text: `Câu ${i + 1}: ${q.correctAnswer} ${q.unit ? `(${q.unit})` : ''}` }));
    });
  }

  const doc = new Document({
    sections: [{
      properties: {},
      children: documentChildren
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `De_Thi_Dia_Li_${examId}.docx`);
};
