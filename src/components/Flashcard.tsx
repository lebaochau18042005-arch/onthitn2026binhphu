import { useState } from 'react';
import { motion } from 'motion/react';
import { Info, RotateCw } from 'lucide-react';

interface FlashcardProps {
  front: string;
  back: string;
  category: string;
  isFlipped: boolean;
  onFlip: () => void;
}

export default function Flashcard({ front, back, category, isFlipped, onFlip }: FlashcardProps) {
  return (
    <div className="w-full max-w-md mx-auto aspect-[3/4] cursor-pointer" onClick={onFlip}>
      <motion.div
        className="w-full h-full relative preserve-3d"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {/* Front */}
        <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 flex flex-col justify-between overflow-hidden group">
          <div className="flex items-center justify-between text-blue-500 font-medium text-sm">
            <span className="bg-blue-50 px-3 py-1 rounded-full border border-blue-100">{category}</span>
            <RotateCw className="w-5 h-5 text-slate-300 group-hover:text-blue-500 transition-colors" />
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <h3 className="text-2xl font-bold text-slate-800 leading-tight">
              {front}
            </h3>
          </div>
          
          <div className="text-center text-sm font-medium text-slate-400">
            Chạm để xem đáp án
          </div>
        </div>

        {/* Back */}
        <div 
          className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl shadow-xl border-2 border-blue-400 p-8 flex flex-col justify-between text-white"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="flex items-center justify-between text-blue-100 font-medium text-sm">
            <span>Đáp án</span>
            <RotateCw className="w-5 h-5 opacity-70" />
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-6 backdrop-blur-md">
              <Info className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-3xl font-bold leading-tight drop-shadow-sm">
              {back}
            </h3>
          </div>
          
          <div className="text-center text-sm font-medium text-blue-200">
            Hãy chọn Bạn có nhớ câu này không?
          </div>
        </div>
      </motion.div>
    </div>
  );
}
