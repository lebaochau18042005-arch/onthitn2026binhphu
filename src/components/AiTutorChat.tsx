import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Bot, User, Loader2, AlertCircle } from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from '../utils/cn';
import { chatWithTutor, ChatMessage } from '../services/ai';
import { Question } from '../types';

interface AiTutorChatProps {
  question: Question;
  userAnswer: any;
  isCorrect: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export default function AiTutorChat({ question, userAnswer, isCorrect, isOpen, onClose }: AiTutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        { 
          role: 'model', 
          content: isCorrect 
            ? 'Chào em! Em trả lời đúng rồi đó. Em có muốn thầy/cô giải thích sâu hơn về phần nào không?'
            : 'Chào em! Câu này hơi tiếc một chút nè. Em chưa hiểu rõ ở đoạn nào? Cứ hỏi thầy/cô nhé!'
        }
      ]);
    }
  }, [isOpen, messages.length, isCorrect]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setError(null);
    
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const responseText = await chatWithTutor(
        question,
        userAnswer,
        isCorrect,
        userMsg,
        messages // send history
      );
      
      setMessages([...newMessages, { role: 'model', content: responseText }]);
    } catch (err: any) {
      setError(err.message === 'MISSING_API_KEY' 
        ? 'Thiếu API Key. Vui lòng cài đặt trong Settings.' 
        : `Lỗi AI: ${err.message}`
      );
      // Remove the user message if it failed, or let them see the error. Let's keep it but show error.
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 right-4 md:bottom-8 md:right-8 w-[90vw] md:w-[400px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col z-50 h-[500px] max-h-[80vh]"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Gia sư AI</h3>
                <span className="text-xs text-blue-100 font-medium flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Trực tuyến
                </span>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "flex gap-3 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 outline outline-2 outline-white shadow-sm",
                  msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-blue-100 text-blue-600"
                )}>
                  {msg.role === 'user' ? <User className="w-5 h-5"/> : <Bot className="w-5 h-5"/>}
                </div>
                <div className={cn(
                  "px-4 py-3 rounded-2xl shadow-sm",
                  msg.role === 'user' 
                    ? "bg-blue-600 text-white rounded-tr-sm" 
                    : "bg-white border border-slate-100 text-slate-700 rounded-tl-sm prose prose-sm prose-slate max-w-none prose-p:my-1"
                )}>
                 {msg.role === 'model' ? <Markdown>{msg.content}</Markdown> : msg.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 bg-blue-100 text-blue-600 outline outline-2 outline-white shadow-sm">
                  <Bot className="w-5 h-5"/>
                </div>
                <div className="px-4 py-4 rounded-2xl bg-white border border-slate-100 rounded-tl-sm flex items-center gap-2 shadow-sm">
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                  <span className="text-sm text-slate-500 font-medium">Đang suy nghĩ...</span>
                </div>
              </div>
            )}
            
            {error && (
              <div className="mx-auto bg-rose-50 text-rose-600 text-xs px-3 py-2 rounded-xl flex items-start gap-2 border border-rose-100 w-[90%]">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100 z-10 w-full">
            <div className="relative flex items-center">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Hỏi thêm lý thuyết..."
                className="w-full bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm rounded-2xl pl-4 pr-12 py-3 outline-none resize-none transition-all shadow-sm max-h-32"
                rows={1}
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 bottom-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
              >
                <Send className="w-4 h-4 -ml-0.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
