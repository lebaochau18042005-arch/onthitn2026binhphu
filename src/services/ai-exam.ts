import { GoogleGenAI } from '@google/genai';
import { Question } from '../types';

const FALLBACK_MODELS = [
  'gemini-3-pro-preview',
  'gemini-3-flash-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-flash'
];

interface GenAIResponse {
  text: string;
}

// Helper: Try to generate content using fallback models
async function promptWithFallback(prompt: string, stepName: string): Promise<string> {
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
    throw new Error('MISSING_API_KEY: Hệ thống chưa được cấu hình API Key. Vui lòng cài đặt trong Settings.');
  }

  const ai = new GoogleGenAI({ apiKey: apiKeyToUse });
  const modelsToTry = customModel ? [customModel, ...FALLBACK_MODELS.filter(m => m !== customModel)] : FALLBACK_MODELS;
  
  let lastError = null;
  
  for (const model of modelsToTry) {
    try {
      console.log(`[${stepName}] Trying model: ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      return response.text as string;
    } catch (e: any) {
      console.warn(`[${stepName}] Model ${model} failed:`, e?.message);
      lastError = e;
      // Continue to next fallback...
    }
  }
  
  // All failed
  throw new Error(`AI_API_ERROR: API gặp lỗi khi thử tất cả ${modelsToTry.length} models. Chi tiết: ${lastError?.message || 'Unknown error'}`);
}

// --- The 3 Steps ---

export async function step1_generateMatrix(): Promise<any> {
  const prompt = `Bạn là chuyên gia ra đề thi THPT Quốc gia môn Địa lí (theo chuẩn định hướng 2025). 
Nhiệm vụ Bước 1: Lập một ma trận chung cho đề thi gồm 28 câu: 
- 18 câu Trắc nghiệm khách quan (Nhiều lựa chọn).
- 4 câu Trắc nghiệm Đúng/Sai (Mỗi câu có 4 ý).
- 6 câu Trả lời ngắn.

Hãy trả lời định dạng chuẩn JSON duy nhất, MỚI NHẤT, không có text dư thừa, markdown (không bọc trong \`\`\`json).
Ví dụ cấu trúc JSON trả về:
{
  "matrix": {
    "totalQuestions": 28,
    "mcq": 18,
    "true_false": 4,
    "short_answer": 6,
    "topics": ["Địa lí tự nhiên", "Địa lí dân cư", "Địa lí kinh tế", "Địa lí vùng"]
  },
  "status": "Matrix ready"
}`;

  const resText = await promptWithFallback(prompt, 'Step 1 - Matrix');
  
  try {
    // try clean block if it was wrapped in markdown
    const cleaned = resText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Step 1 Parse Error", resText);
    throw new Error("LỖI PHÂN TÍCH STEP 1: AI không trả lời đúng định dạng JSON.");
  }
}

export async function step2_generateQuestions(matrix: any): Promise<any> {
  const prompt = `Dựa vào ma trận sau: ${JSON.stringify(matrix)}, hãy tạo nội dung chi tiết cho đề thi THPT.
Chỉ tạo 5 câu minh họa TỐT NHẤT thay vì 28 câu để tránh quá tải context (3 câu hỏi trắc nghiệm MCQ, 1 câu Đúng/Sai, 1 câu trả lời ngắn).

Yêu cầu định dạng CHỈ TRẢ VỀ JSON HỢP LỆ (Không thêm text, không Markdown \`\`\`json):
{
  "questions": [
    {
      "id": "1",
      "type": "multiple_choice",
      "text": "Nội dung câu hỏi...",
      "options": ["A", "B", "C", "D"],
      "correctAnswerIndex": 0,
      "cognitiveLevel": "Vận dụng"
    },
    ...
  ]
}
Chú ý với câu true_false (Đúng/Sai), cần cấu trúc statement: { "id": "a", "text": "...", "isTrue": true }.
Với câu short_answer: cần field "correctAnswer".
`;

  const resText = await promptWithFallback(prompt, 'Step 2 - Details');
  
  try {
    const cleaned = resText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Step 2 Parse Error", resText);
    throw new Error("LỖI PHÂN TÍCH STEP 2: Sinh câu hỏi thất bại hoặc định dạng sai.");
  }
}

export async function step3_formatAndReview(questionsList: any): Promise<Question[]> {
  const prompt = `Tôi có danh sách câu hỏi sơ bộ sau: ${JSON.stringify(questionsList)}
Nhiệm vụ Bước 3: Đóng vai Ban Giám Khảo, hãy kiểm duyệt, sửa lỗi chính tả, làm mịn câu văn và đảm bảo cấu trúc trả về chuẩn 100% JSON Array dạng danh sách câu hỏi.
Trả về nguyên khối JSON Array, KHÔNG kèm text giải thích, KHÔNG có markdown, KHÔNG BỌC TRONG \`\`\`json.
`;
  
  const resText = await promptWithFallback(prompt, 'Step 3 - Review');
  
  try {
    const cleaned = resText.replace(/```json/g, '').replace(/```/g, '').trim();
    let finalData = JSON.parse(cleaned);
    
    // Safety check - if it returned { questions: [...] } instead of array
    if (finalData && typeof finalData === 'object' && !Array.isArray(finalData) && finalData.questions) {
      finalData = finalData.questions;
    }
    
    if (!Array.isArray(finalData)) {
      throw new Error("Dữ liệu sau khi format không phải là một danh sách CÂU HỎI (Array).");
    }
    
    return finalData as Question[];
  } catch (e: any) {
    console.error("Step 3 Parse Error", resText);
    throw new Error("LỖI PHÂN TÍCH STEP 3: " + e.message);
  }
}
