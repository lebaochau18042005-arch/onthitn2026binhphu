import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, ArrowLeft, RefreshCw, Layers, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { flashcards } from '../data/flashcards';
import Flashcard from '../components/Flashcard';
import { cn } from '../utils/cn';

export default function Games() {
  const navigate = useNavigate();
  // Shuffle cards on load
  const deck = useMemo(() => {
    return [...flashcards].sort(() => Math.random() - 0.5);
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [unknownCount, setUnknownCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentCard = deck[currentIndex];

  const handleNext = (knewIt: boolean) => {
    if (knewIt) setKnownCount(prev => prev + 1);
    else setUnknownCount(prev => prev + 1);

    if (currentIndex < deck.length - 1) {
       setIsFlipped(false);
       // Small delay for flip animation to finish before changing data
       setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    } else {
      setIsCompleted(true);
    }
  };

  const resetGame = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCount(0);
    setUnknownCount(0);
    setIsCompleted(false);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button 
            onClick={() => navigate('/')}
            className="text-slate-500 hover:text-slate-800 flex items-center gap-2 mb-2 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Trở về
          </button>
          <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
            <span className="bg-orange-100 text-orange-500 p-2 rounded-xl">
              <Layers className="w-8 h-8" />
            </span>
            Flashcard Khám Phá
          </h1>
          <p className="text-slate-500 mt-2">Củng cố kiến thức bằng phương pháp lặp lại gián đoạn.</p>
        </div>
      </div>

      {!isCompleted ? (
        <div className="flex flex-col items-center">
          {/* Progress Bar */}
          <div className="w-full max-w-md bg-slate-100 rounded-full h-3 mb-10 overflow-hidden flex shadow-inner">
             <div 
               className="bg-emerald-500 h-full transition-all duration-500"
               style={{ width: `${(knownCount / deck.length) * 100}%` }}
             />
             <div 
               className="bg-rose-400 h-full transition-all duration-500"
               style={{ width: `${(unknownCount / deck.length) * 100}%` }}
             />
          </div>

          <div className="flex items-center justify-between w-full max-w-md mb-6 font-bold text-sm">
             <div className="text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">Đã thuộc: {knownCount}</div>
             <div className="text-slate-400">Thẻ {currentIndex + 1} / {deck.length}</div>
             <div className="text-rose-500 bg-rose-50 px-3 py-1 rounded-lg">Chưa thuộc: {unknownCount}</div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentCard.id}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <Flashcard 
                front={currentCard.front}
                back={currentCard.back}
                category={currentCard.category}
                isFlipped={isFlipped}
                onFlip={() => setIsFlipped(!isFlipped)}
              />
            </motion.div>
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex items-center gap-6 mt-10">
             <button
               onClick={() => handleNext(false)}
               disabled={!isFlipped}
               className={cn(
                 "flex flex-col items-center justify-center w-20 h-20 rounded-2xl font-bold transition-all shadow-sm border-2",
                 isFlipped 
                    ? "bg-white border-rose-200 text-rose-500 hover:bg-rose-50 hover:border-rose-300 active:scale-95" 
                    : "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
               )}
             >
               <X className="w-8 h-8 mb-1" />
               <span className="text-xs">Quên</span>
             </button>

             <button
               onClick={() => handleNext(true)}
               disabled={!isFlipped}
               className={cn(
                 "flex flex-col items-center justify-center w-20 h-20 rounded-2xl font-bold transition-all shadow-sm border-2",
                 isFlipped 
                    ? "bg-white border-emerald-200 text-emerald-500 hover:bg-emerald-50 hover:border-emerald-300 active:scale-95" 
                    : "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
               )}
             >
               <Check className="w-8 h-8 mb-1" />
               <span className="text-xs">Đã nhớ</span>
             </button>
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 text-center max-w-lg mx-auto"
        >
          <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-12 h-12 text-orange-500" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Tuyệt vời!</h2>
          <p className="text-slate-600 mb-8 max-w-sm mx-auto">Bạn đã hoàn thành xấp thẻ bài. Giờ đây kiến thức của bạn đã vững hơn rất nhiều.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-emerald-50 rounded-2xl p-4">
               <div className="text-3xl font-black text-emerald-600 mb-1">{knownCount}</div>
               <div className="text-sm font-medium text-emerald-700">Đã Nhớ</div>
            </div>
            <div className="bg-rose-50 rounded-2xl p-4">
               <div className="text-3xl font-black text-rose-500 mb-1">{unknownCount}</div>
               <div className="text-sm font-medium text-rose-700">Chưa Nhớ</div>
            </div>
          </div>

          <button 
             onClick={resetGame}
             className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors w-full flex items-center justify-center gap-2"
          >
             <RefreshCw className="w-5 h-5" />
             Ôn tập lại
          </button>
        </motion.div>
      )}

    </div>
  );
}
