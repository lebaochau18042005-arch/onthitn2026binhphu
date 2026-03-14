import { GoogleGenAI } from '@google/genai';
import { Question, UserProfile } from '../types';

const FALLBACK_MODELS = [
  'gemini-3-pro-preview',
  'gemini-3-flash-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-flash'
];

export async function getExplanation(question: Question, userAnswer: any, isCorrect: boolean, profile?: UserProfile) {
  try {
    let customKey = '';
    let customModel = '';
    
    if (typeof window !== 'undefined') {
      const rawSettings = localStorage.getItem('examGeoSettings');
      if (rawSettings) {
        try {
          const settings = JSON.parse(rawSettings);
          customKey = settings.apiKey || '';
          customModel = settings.model || '';
        } catch (e) {}
      }
    }

    // Workaround for TypeScript complaining about import.meta.env and process.env
    const viteEnv = (import.meta as any).env?.VITE_GEMINI_API_KEY;
    const processEnv = (globalThis as any).process?.env?.GEMINI_API_KEY;
    const apiKeyToUse = customKey || viteEnv || processEnv || '';
    
    if (!apiKeyToUse) {
      return "❗ Lỗi: Hệ thống chưa được cấu hình API Key. Hãy chọn [Settings] ở góc trên màn hình để cài đặt Gemini API Key nhé!";
    }

    const ai = new GoogleGenAI({ apiKey: apiKeyToUse });

    const greeting = profile?.name ? `Chào em **${profile.name}**, ` : 'Chào em, ';
    const encouragement = profile?.targetScore ? `Cố gắng ôn luyện để đạt mục tiêu **${profile.targetScore} điểm** nhé!` : 'Chúc em ôn tập thật tốt và đạt điểm cao!';
    
    let questionContext = `Câu hỏi: "${question.text}"\n`;
    
    if (question.type === 'multiple_choice') {
      questionContext += `Các đáp án:\n`;
      question.options.forEach((opt, i) => {
        questionContext += `${String.fromCharCode(65 + i)}. ${opt}\n`;
      });
      questionContext += `Học sinh đã chọn đáp án: "${question.options[userAnswer as number]}".\n`;
      questionContext += `Đáp án đúng là: "${question.options[question.correctAnswerIndex]}".\n`;
    } else if (question.type === 'true_false') {
      questionContext += `Các ý:\n`;
      question.statements.forEach(stmt => {
        questionContext += `- ${stmt.text} (Đúng/Sai)\n`;
      });
      // Check undefined answer to avoid JSON.stringify breaking
      questionContext += `Học sinh đã trả lời: ${userAnswer ? JSON.stringify(userAnswer) : 'Chưa trả lời'}.\n`;
      questionContext += `Đáp án đúng là:\n`;
      question.statements.forEach(stmt => {
        questionContext += `- ${stmt.text}: ${stmt.isTrue ? 'ĐÚNG' : 'SAI'}\n`;
      });
    } else if (question.type === 'short_answer') {
      questionContext += `Học sinh đã điền đáp án: "${userAnswer || ''}".\n`;
      questionContext += `Đáp án đúng là: "${question.correctAnswer}".\n`;
    }

    const performanceStatus = isCorrect ? 'làm ĐÚNG' : 'làm SAI';

    const prompt = `Học sinh đang ôn thi THPT Quốc gia môn Địa lí (theo cấu trúc đề tham khảo 2025 mới nhất) và vừa ${performanceStatus} câu hỏi sau:
${questionContext}

Hãy đóng vai một giáo viên Địa lí nhiệt tình. Bắt đầu bằng "${greeting}".
YÊU CẦU BẮT BUỘC (Trình bày bằng Markdown, SỬ DỤNG GẠCH ĐẦU DÒNG (bullet points) cho TẤT CẢ các phần để dễ đọc):
${isCorrect ? '- **Lời khen:** Khen ngợi học sinh vì đã trả lời đúng.' : '- **Phân tích lỗi sai của em:** Giải thích thật chi tiết TẠI SAO đáp án em chọn lại sai. Em đang bị nhầm lẫn ở khái niệm hay hiện tượng địa lí nào?'}
- **Giải thích chi tiết kiến thức:** Phân tích cặn kẽ TẠI SAO đáp án đúng lại là đáp án chính xác. Trích dẫn kiến thức Địa lí 12 (hoặc 11) liên quan.
- **💡 Mẹo ghi nhớ / Lưu ý:** Cung cấp mẹo ghi nhớ ngắn gọn, dễ hiểu hoặc từ khóa quan trọng để lần sau không sai nữa.
- **Lời khuyên:** Dành một lời khuyên ngắn gọn và kết thúc bằng câu: "${encouragement}"

Trình bày bằng tiếng Việt, thân thiện, dễ hiểu và khích lệ.`;

    const modelsToTry = customModel ? [customModel, ...FALLBACK_MODELS.filter(m => m !== customModel)] : FALLBACK_MODELS;
    
    let lastError = null;
    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        return response.text;
      } catch (e: any) {
        console.warn(`[AI Fallback] Model ${model} failed:`, e?.message);
        lastError = e;
        // Continue to the next fallback model
      }
    }
    
    // If we reach here, all models failed
    throw lastError;

  } catch (error: any) {
    console.error("Error fetching AI explanation:", error);
    // As per AI_INSTRUCTIONS: "Nếu tất cả các model đều thất bại -> Hiện thông báo lỗi màu đỏ, hiển thị nguyên văn lỗi từ API (VD: 429 RESOURCE_EXHAUSTED)."
    return `**Lỗi API AI:** ${error?.message || '429 RESOURCE_EXHAUSTED hoặc Lỗi kết nối'}\n\nHệ thống AI đang gặp sự cố. Em (hoặc Giáo viên) vui lòng kiểm tra lại API Key trong Settings hoặc thử xem lại sách giáo khoa nhé!`;
  }
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export async function chatWithTutor(
  question: Question,
  userAnswer: any,
  isCorrect: boolean,
  message: string,
  history: ChatMessage[] = []
): Promise<string> {
  let customKey = '';
  let customModel = '';
  
  if (typeof window !== 'undefined') {
    const rawSettings = localStorage.getItem('examGeoSettings');
    if (rawSettings) {
      try {
        const settings = JSON.parse(rawSettings);
        customKey = settings.apiKey || '';
        customModel = settings.model || '';
      } catch (e) {}
    }
  }

  const viteEnv = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  const processEnv = (globalThis as any).process?.env?.GEMINI_API_KEY;
  const apiKeyToUse = customKey || viteEnv || processEnv || '';
  
  if (!apiKeyToUse) {
    throw new Error('MISSING_API_KEY');
  }

  const ai = new GoogleGenAI({ apiKey: apiKeyToUse });
  const modelsToTry = customModel ? [customModel, ...FALLBACK_MODELS.filter(m => m !== customModel)] : FALLBACK_MODELS;

  // Build context
  let questionContext = `BỐI CẢNH CÂU HỎI:\nNội dung câu hỏi: "${question.text}"\n`;
  if (question.type === 'multiple_choice') {
    questionContext += `Các đáp án:\n`;
    question.options.forEach((opt, i) => {
      questionContext += `${String.fromCharCode(65 + i)}. ${opt}\n`;
    });
    questionContext += `Học sinh chọn: "${question.options[userAnswer as number]}".\n`;
    questionContext += `Đáp án đúng là: "${question.options[question.correctAnswerIndex]}".\n`;
  } else if (question.type === 'true_false') {
    questionContext += `Ý đúng/sai: ${JSON.stringify(question.statements)}\n`;
    questionContext += `Học sinh chọn: ${JSON.stringify(userAnswer)}\n`;
  } else {
    questionContext += `Đáp án đúng là: "${question.correctAnswer}". Học sinh trả lời: "${userAnswer}".\n`;
  }
  
  const systemInstruction = `Bạn là Gia sư Địa Lí AI vui tính, thân thiện. 
${questionContext}
Học sinh đã trả lời ${isCorrect ? 'ĐÚNG' : 'SAI'} câu này.
Nhiệm vụ của bạn là giải đáp chính xác, RẤT NGẮN GỌN (dưới 100 chữ) câu hỏi thắc mắc của học sinh về câu hỏi này.
HÃY TRẢ LỜI NHƯ ĐANG CHAT VỚI HỌC SINH (Dùng xưng hô Thầy/Cô và Em). 
Đây là lịch sử trò chuyện:
${history.map(msg => `${msg.role === 'user' ? 'Học sinh' : 'Gia sư'}: ${msg.content}`).join('\n')}

Học sinh vừa hỏi: "${message}"`;

  let lastError = null;
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: systemInstruction,
      });
      return response.text || "Xin lỗi em, thầy/cô không có phản hồi cho câu hỏi này.";
    } catch (e: any) {
      console.warn(`[AI Chat Fallback] Model ${model} failed:`, e?.message);
      lastError = e;
    }
  }
  
  throw new Error(lastError?.message || "Lỗi kết nối API");
}
