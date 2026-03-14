import { useState, useCallback } from 'react';
import { Play, CheckCircle2, XCircle, Loader2, ServerCrash, RefreshCcw } from 'lucide-react';
import { cn } from '../utils/cn';
import { step1_generateMatrix, step2_generateQuestions, step3_formatAndReview } from '../services/ai-exam';
import { Question } from '../types';

interface AiExamGeneratorProps {
  onSuccess: (questions: Question[]) => void;
  isGenerating: boolean;
  setIsGenerating: (status: boolean) => void;
}

type StepStatus = 'idle' | 'loading' | 'success' | 'error';

export default function AiExamGenerator({ onSuccess, isGenerating, setIsGenerating }: AiExamGeneratorProps) {
  const [step1State, setStep1State] = useState<StepStatus>('idle');
  const [step2State, setStep2State] = useState<StepStatus>('idle');
  const [step3State, setStep3State] = useState<StepStatus>('idle');
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  // Payload pipeline states
  const [matrixData, setMatrixData] = useState<any>(null);
  const [rawQuestionsData, setRawQuestionsData] = useState<any>(null);

  const startGeneration = useCallback(async () => {
    setIsGenerating(true);
    setStep1State('loading');
    setStep2State('idle');
    setStep3State('idle');
    setErrorDetails(null);

    let matrix = matrixData;
    let questionsData = rawQuestionsData;

    try {
      // Step 1: Matrix
      if (!matrix) {
        setStep1State('loading');
        matrix = await step1_generateMatrix();
        setMatrixData(matrix);
      }
      setStep1State('success');

      // Step 2: Content
      if (!questionsData) {
        setStep2State('loading');
        questionsData = await step2_generateQuestions(matrix);
        setRawQuestionsData(questionsData);
      }
      setStep2State('success');

      // Step 3: Format and Review
      setStep3State('loading');
      const finalQuestions = await step3_formatAndReview(questionsData);
      setStep3State('success');

      // Finish
      setTimeout(() => {
        onSuccess(finalQuestions);
        setIsGenerating(false);
      }, 500);

    } catch (e: any) {
      console.error(e);
      // Determine which step failed
      if (step1State === 'loading' || step1State === 'idle') setStep1State('error');
      else if (step2State === 'loading' || step2State === 'idle') setStep2State('error');
      else if (step3State === 'loading' || step3State === 'idle') setStep3State('error');
      
      setErrorDetails(e.message || "Đã xảy ra lỗi không phân loại.");
      setIsGenerating(false);
    }
  }, [setIsGenerating, onSuccess, matrixData, rawQuestionsData, step1State, step2State, step3State]);

  const renderStepIcon = (state: StepStatus) => {
    if (state === 'success') return <CheckCircle2 className="w-6 h-6 text-emerald-500" />;
    if (state === 'error') return <XCircle className="w-6 h-6 text-rose-500" />;
    if (state === 'loading') return <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />;
    return <div className="w-6 h-6 rounded-full border-2 border-slate-200" />;
  };

  const getStepClass = (state: StepStatus) => {
    if (state === 'success') return 'border-emerald-500 bg-emerald-50';
    if (state === 'error') return 'border-rose-500 bg-rose-50';
    if (state === 'loading') return 'border-blue-500 bg-blue-50';
    return 'border-slate-200 bg-white';
  };

  const getStatusText = (state: StepStatus, loadingText: string) => {
    if (state === 'success') return 'Hoàn tất';
    if (state === 'error') return 'Đã dừng do lỗi';
    if (state === 'loading') return loadingText;
    return 'Chờ thực hiện';
  };

  // If we had an error previously and we're not currently generating, we can retry from where we left off.
  const canRetry = !isGenerating && (step1State === 'error' || step2State === 'error' || step3State === 'error');

  return (
    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Play className="w-5 h-5 text-emerald-600" /> Cỗ máy AI tạo đề tự động
          </h3>
          <p className="text-slate-600 text-sm">Quá trình sinh đề thi chất lượng cao cần trải qua 3 bước tinh chỉnh.</p>
        </div>
        
        {!isGenerating && !canRetry && step1State !== 'success' && (
          <button 
            onClick={startGeneration}
            className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
          >
            Bắt đầu tạo
          </button>
        )}
        {!isGenerating && canRetry && (
           <button 
            onClick={startGeneration}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
          >
            <RefreshCcw className="w-5 h-5" /> Thử lại (Retry)
          </button>
        )}
      </div>

      {errorDetails && (
        <div className="mb-6 p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 flex items-start gap-3">
          <ServerCrash className="w-6 h-6 flex-shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h4 className="font-bold text-rose-900 mb-1">Cảnh báo hệ thống: Lỗi API / Limit Quota</h4>
            <div className="text-sm opacity-90 font-mono bg-rose-100/50 p-2 rounded block">{errorDetails}</div>
          </div>
        </div>
      )}

      {/* Progress Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step 1 */}
        <div className={cn("p-4 rounded-xl border-2 transition-all flex flex-col items-center text-center", getStepClass(step1State))}>
          <div className="mb-3">{renderStepIcon(step1State)}</div>
          <h4 className="font-bold text-slate-800 mb-1">Bước 1: Ma trận</h4>
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            step1State === 'error' ? "bg-rose-100 text-rose-700" : 
            step1State === 'success' ? "bg-emerald-100 text-emerald-700" : 
            step1State === 'loading' ? "bg-blue-100 text-blue-700 animate-pulse" : "bg-slate-100 text-slate-500"
          )}>
            {getStatusText(step1State, 'Đang lập ma trận...')}
          </span>
        </div>

        {/* Step 2 */}
        <div className={cn("p-4 rounded-xl border-2 transition-all flex flex-col items-center text-center", getStepClass(step2State))}>
          <div className="mb-3">{renderStepIcon(step2State)}</div>
          <h4 className="font-bold text-slate-800 mb-1">Bước 2: Nội dung gốc</h4>
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            step2State === 'error' ? "bg-rose-100 text-rose-700" : 
            step2State === 'success' ? "bg-emerald-100 text-emerald-700" : 
            step2State === 'loading' ? "bg-blue-100 text-blue-700 animate-pulse" : "bg-slate-100 text-slate-500"
          )}>
            {getStatusText(step2State, 'Đang gọi AI sinh câu hỏi...')}
          </span>
        </div>

        {/* Step 3 */}
        <div className={cn("p-4 rounded-xl border-2 transition-all flex flex-col items-center text-center", getStepClass(step3State))}>
          <div className="mb-3">{renderStepIcon(step3State)}</div>
          <h4 className="font-bold text-slate-800 mb-1">Bước 3: Định dạng</h4>
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            step3State === 'error' ? "bg-rose-100 text-rose-700" : 
            step3State === 'success' ? "bg-emerald-100 text-emerald-700" : 
            step3State === 'loading' ? "bg-blue-100 text-blue-700 animate-pulse" : "bg-slate-100 text-slate-500"
          )}>
            {getStatusText(step3State, 'Đang chuẩn hóa JSON...')}
          </span>
        </div>
      </div>
    </div>
  );
}
