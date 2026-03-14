import { useState, useEffect } from 'react';
import { X, Key, Cpu, ExternalLink } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash (Nhanh - Mặc định)' },
  { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro (Thông minh nhất)' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Dự phòng)' },
];

export default function SettingsModal({ isOpen, onClose, onSave }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const savedSettings = localStorage.getItem('examGeoSettings');
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          if (parsed.apiKey) setApiKey(parsed.apiKey);
          if (parsed.model) setSelectedModel(parsed.model);
        } catch (e) {}
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!apiKey.trim()) {
      setError('Vui lòng nhập API Key để tiếp tục sử dụng app.');
      return;
    }
    
    setError('');
    localStorage.setItem('examGeoSettings', JSON.stringify({
      apiKey: apiKey.trim(),
      model: selectedModel,
    }));
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-600" /> Cấu hình Hệ thống AI
          </h2>
          {apiKey.trim() && (
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        
        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Key className="w-4 h-4" /> Gemini API Key <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="Nhập API Key của bạn..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
            />
            <p className="mt-2 text-xs text-slate-500 -mb-2">
              Chưa có key? <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="text-emerald-600 font-medium inline-flex items-center gap-1 hover:underline">Lấy API Key tại đây <ExternalLink className="w-3 h-3" /></a>
            </p>
          </div>

          <div className="mb-2">
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4" /> Chọn Model AI
            </label>
            <div className="space-y-2">
              {MODELS.map((model) => (
                <label 
                  key={model.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedModel === model.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="model"
                    value={model.id}
                    checked={selectedModel === model.id}
                    onChange={() => setSelectedModel(model.id)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className={`font-medium ${selectedModel === model.id ? 'text-emerald-900' : 'text-slate-700'}`}>
                      {model.name}
                    </div>
                    <div className="text-xs text-slate-500">{model.id}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500 italic">
            * Hệ thống có cơ chế tự động chuyển đổi model dự phòng nếu model bạn chọn gặp lỗi quá tải.
          </p>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          {apiKey.trim() && (
            <button 
              onClick={onClose}
              className="px-5 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Hủy
            </button>
          )}
          <button 
            onClick={handleSave}
            className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-sm"
          >
            Lưu cấu hình
          </button>
        </div>
      </div>
    </div>
  );
}
