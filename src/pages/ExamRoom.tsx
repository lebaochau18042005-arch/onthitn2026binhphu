import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  Clock, 
  LayoutGrid, 
  Send, 
  Home,
  RefreshCcw,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { questions } from '../data';
import { Question, QuestionType, QuizAttempt, UserProfile } from '../types';
import { cn } from '../utils/cn';

export default function ExamRoom() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const examId = searchParams.get('examId');
  
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Answers state: key is question index, value is the answer
  const [answers, setAnswers] = useState<Record<number, any>>({});
  
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(3000); // 50 minutes
  const [timeRanOut, setTimeRanOut] = useState(false);
  const [showQuestionMap, setShowQuestionMap] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [maxPossibleScore, setMaxPossibleScore] = useState(0);

  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('examGeoProfile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    if (examId) {
      try {
        const res = await fetch(`/api/exam/${examId}`);
        const data = await res.json();
        if (data.success) {
          setExamQuestions(data.exam.questions);
        } else {
          alert(data.error || 'Không tìm thấy đề thi!');
          navigate('/exam');
          return;
        }
      } catch (err) {
        console.error('Lỗi khi tải đề thi:', err);
        // Fallback to random if API fails (useful for dev)
        generateRandomExam();
      }
    } else {
      generateRandomExam();
    }
    
    setStartTime(Date.now());
    setTimeLeft(3000);
  }, [examId, navigate]);

  const generateRandomExam = () => {
    const getQuestions = (type: QuestionType, count: number) => {
      let selected = questions.filter(q => q.type === type);
      selected = selected.sort(() => 0.5 - Math.random());
      return selected.slice(0, count);
    };

    const finalQuestions: Question[] = [
      ...getQuestions('multiple_choice', 18),
      ...getQuestions('true_false', 4),
      ...getQuestions('short_answer', 6)
    ];
    setExamQuestions(finalQuestions);
  };

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    if (isFinished || examQuestions.length === 0) return;
    
    if (timeLeft <= 0) {
      setTimeRanOut(true);
      handleSubmitExam();
      return;
    }
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft, isFinished, examQuestions.length]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = examQuestions[currentIndex];

  const handleAnswer = (answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: answer
    }));
  };

  const calculateScore = () => {
    let totalPoints = 0;
    let maxPoints = 0;

    examQuestions.forEach((q, idx) => {
      const answer = answers[idx];
      
      if (q.type === 'multiple_choice') {
        maxPoints += 0.25;
        if (answer === q.correctAnswerIndex) totalPoints += 0.25;
      } else if (q.type === 'true_false') {
        maxPoints += 1.0;
        if (answer) {
          let correctCount = 0;
          q.statements.forEach(stmt => {
            if (answer[stmt.id] === stmt.isTrue) correctCount++;
          });
          
          if (correctCount === 1) totalPoints += 0.1;
          else if (correctCount === 2) totalPoints += 0.25;
          else if (correctCount === 3) totalPoints += 0.5;
          else if (correctCount === 4) totalPoints += 1.0;
        }
      } else if (q.type === 'short_answer') {
        maxPoints += 0.25;
        if (answer && answer.trim() === q.correctAnswer.toString()) totalPoints += 0.25;
      }
    });

    return { totalPoints, maxPoints };
  };

  const handleSubmitExam = () => {
    const { totalPoints, maxPoints } = calculateScore();
    setFinalScore(totalPoints);
    setMaxPossibleScore(maxPoints);
    setIsFinished(true);
    
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    
    const attempt: QuizAttempt = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      mode: 'exam',
      title: 'Đề thi tham khảo 2025',
      score: Number(totalPoints.toFixed(2)),
      totalQuestions: examQuestions.length,
      timeSpent
    };

    const history = JSON.parse(localStorage.getItem('examGeoHistory') || '[]');
    localStorage.setItem('examGeoHistory', JSON.stringify([attempt, ...history]));
  };

  const isQuestionAnswered = (index: number) => {
    const ans = answers[index];
    if (ans === undefined || ans === null) return false;
    
    const q = examQuestions[index];
    if (q.type === 'multiple_choice') return true;
    if (q.type === 'true_false') return Object.keys(ans).length === q.statements.length;
    if (q.type === 'short_answer') return ans.trim() !== '';
    
    return false;
  };

  if (examQuestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
        <p className="text-slate-600 font-medium">Đang chuẩn bị đề thi...</p>
      </div>
    );
  }

  if (isFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center"
      >
        {timeRanOut && (
          <div className="mb-6 inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-full font-medium">
            <AlertCircle className="w-5 h-5" />
            Đã hết thời gian làm bài!
          </div>
        )}
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Hoàn thành bài thi!</h2>
        <p className="text-slate-600 mb-8">Hệ thống đã ghi nhận kết quả của bạn.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8 text-left">
          <div className="bg-slate-50 p-6 rounded-2xl">
            <div className="text-sm text-slate-500 mb-1">Điểm số</div>
            <div className="text-4xl font-bold text-emerald-600">{finalScore.toFixed(2)}</div>
            <div className="text-xs text-slate-400 mt-1">trên tối đa {maxPossibleScore.toFixed(2)}</div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl">
            <div className="text-sm text-slate-500 mb-1">Thời gian làm bài</div>
            <div className="text-4xl font-bold text-blue-600">
              {Math.floor(((Date.now() - startTime) / 1000) / 60)}p
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {Math.floor(((Date.now() - startTime) / 1000) % 60)} giây
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate(0)}
            className="px-6 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-semibold hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-5 h-5" />
            Làm đề khác
          </button>
          <button 
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Về trang chủ
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 pb-24">
      {/* Header Sticky */}
      <div className="sticky top-0 z-20 bg-slate-50/80 backdrop-blur-md py-4 mb-6 border-b border-slate-200 -mx-4 px-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <h1 className="text-lg font-bold text-slate-800">Đề thi tham khảo 2025</h1>
              <p className="text-xs text-slate-500">Môn: Địa lí</p>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100">
              <span className="text-sm font-bold text-emerald-600">Câu {currentIndex + 1}</span>
              <span className="text-slate-300">/</span>
              <span className="text-sm text-slate-500">{examQuestions.length}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-full shadow-sm border font-mono font-bold transition-all",
              timeLeft < 300 ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse" : "bg-white text-slate-700 border-slate-200"
            )}>
              <Clock className="w-4 h-4" />
              {formatTime(timeLeft)}
            </div>
            
            <button 
              onClick={() => setShowQuestionMap(!showQuestionMap)}
              className="p-2 bg-white rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Sơ đồ câu hỏi"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            <button 
              onClick={() => {
                if (confirm('Bạn có chắc chắn muốn nộp bài thi ngay bây giờ?')) {
                  handleSubmitExam();
                }
              }}
              className="hidden md:flex items-center gap-2 bg-emerald-600 text-white px-5 py-1.5 rounded-full font-bold hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
              Nộp bài
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Question Area */}
        <div className="lg:col-span-3">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
          >
            <div className="p-6 md:p-10">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-md">
                  {currentQuestion.type === 'multiple_choice' ? 'Phần I: Trắc nghiệm' : 
                   currentQuestion.type === 'true_false' ? 'Phần II: Đúng/Sai' : 
                   'Phần III: Trả lời ngắn'}
                </span>
                {currentQuestion.cognitiveLevel && (
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md uppercase">
                    {currentQuestion.cognitiveLevel}
                  </span>
                )}
              </div>

              <h2 className="text-xl md:text-2xl font-medium text-slate-800 leading-relaxed mb-8">
                {currentQuestion.text}
              </h2>

              {currentQuestion.context && (
                <div className="mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-200 text-slate-700 italic">
                  {currentQuestion.context}
                </div>
              )}

              <div className="space-y-4">
                {currentQuestion.type === 'multiple_choice' && currentQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className={cn(
                      "w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 group",
                      answers[currentIndex] === idx 
                        ? "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm" 
                        : "border-slate-100 hover:border-emerald-200 hover:bg-slate-50 text-slate-700"
                    )}
                  >
                    <span className={cn(
                      "flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold transition-colors",
                      answers[currentIndex] === idx 
                        ? "border-emerald-500 bg-emerald-500 text-white" 
                        : "border-slate-200 text-slate-400 group-hover:border-emerald-300"
                    )}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-lg">{option}</span>
                  </button>
                ))}

                {currentQuestion.type === 'true_false' && (
                  <div className="space-y-6">
                    {currentQuestion.statements.map((stmt) => (
                      <div key={stmt.id} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50">
                        <p className="text-lg font-medium text-slate-800 mb-4">{stmt.text}</p>
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleAnswer({ ...answers[currentIndex], [stmt.id]: true })}
                            className={cn(
                              "flex-1 py-3 rounded-xl border-2 font-bold transition-all",
                              answers[currentIndex]?.[stmt.id] === true
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200"
                            )}
                          >
                            Đúng
                          </button>
                          <button
                            onClick={() => handleAnswer({ ...answers[currentIndex], [stmt.id]: false })}
                            className={cn(
                              "flex-1 py-3 rounded-xl border-2 font-bold transition-all",
                              answers[currentIndex]?.[stmt.id] === false
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200"
                            )}
                          >
                            Sai
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {currentQuestion.type === 'short_answer' && (
                  <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200">
                    <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                      Đáp án của bạn
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="text"
                        value={answers[currentIndex] || ''}
                        onChange={(e) => handleAnswer(e.target.value)}
                        placeholder="Nhập kết quả số..."
                        className="flex-1 p-5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all text-2xl font-bold text-slate-800"
                      />
                      {currentQuestion.unit && (
                        <span className="text-xl font-bold text-slate-400">{currentQuestion.unit}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-6 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-white disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
                Câu trước
              </button>
              
              <div className="hidden md:flex gap-1">
                {examQuestions.map((_, idx) => (
                  <div 
                    key={idx}
                    className={cn(
                      "w-1.5 h-1.5 rounded-full transition-all",
                      idx === currentIndex ? "w-6 bg-emerald-500" : 
                      isQuestionAnswered(idx) ? "bg-emerald-200" : "bg-slate-200"
                    )}
                  />
                ))}
              </div>

              <button
                onClick={() => {
                  if (currentIndex < examQuestions.length - 1) {
                    setCurrentIndex(prev => prev + 1);
                  } else {
                    setShowQuestionMap(true);
                  }
                }}
                className="flex items-center gap-2 px-8 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-all shadow-md"
              >
                {currentIndex < examQuestions.length - 1 ? 'Tiếp theo' : 'Kiểm tra lại'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Sidebar: Question Map */}
        <div className={cn(
          "lg:block",
          showQuestionMap ? "fixed inset-0 z-30 bg-white lg:relative lg:bg-transparent p-6 lg:p-0" : "hidden"
        )}>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sticky top-28">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-emerald-600" />
                Sơ đồ câu hỏi
              </h3>
              <button 
                onClick={() => setShowQuestionMap(false)}
                className="lg:hidden p-2 text-slate-400"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 mb-8">
              {examQuestions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setShowQuestionMap(false);
                  }}
                  className={cn(
                    "aspect-square rounded-lg text-xs font-bold transition-all flex items-center justify-center border-2",
                    idx === currentIndex ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-100" :
                    isQuestionAnswered(idx) ? "border-emerald-100 bg-emerald-50 text-emerald-600" :
                    "border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200"
                  )}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span>Đang làm</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                <div className="w-3 h-3 rounded-full bg-emerald-100 border border-emerald-200"></div>
                <span>Đã trả lời</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                <div className="w-3 h-3 rounded-full bg-slate-100"></div>
                <span>Chưa làm</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm('Bạn có chắc chắn muốn nộp bài thi ngay bây giờ?')) {
                  handleSubmitExam();
                }
              }}
              className="w-full mt-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              Nộp bài thi
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:hidden z-10">
        <button
          onClick={() => {
            if (confirm('Bạn có chắc chắn muốn nộp bài thi ngay bây giờ?')) {
              handleSubmitExam();
            }
          }}
          className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg"
        >
          <Send className="w-5 h-5" />
          Nộp bài thi
        </button>
      </div>
    </div>
  );
}

const Loader2 = ({ className }: { className?: string }) => (
  <svg className={cn("animate-spin", className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);
