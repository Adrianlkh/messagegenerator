import React, { useState } from 'react';
import { X, Smartphone, Sparkles } from 'lucide-react';
import { AppLanguage, ToneCategory, TranslationResult } from '../types';
import { translateAwkwardMessage } from '../services/geminiService';

interface KeyboardExtensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
}

export const KeyboardExtensionModal: React.FC<KeyboardExtensionModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [rawText, setRawText] = useState(
    language === 'cantonese'
      ? '上次幫佢買演唱會飛同訂酒店嗰千幾蚊，佢過咗成個星期都好似唔記得畀，開口問好尷尬但我真係要收返'
      : language === 'zh-TW'
      ? '幫他代墊演唱會門票跟飯店一千多塊過了一週還沒轉給我'
      : "Forgot to pay me $85 for last weekend's concert tickets and Airbnb"
  );
  const [selectedTone, setSelectedTone] = useState<ToneCategory>('warm');
  const [injectedText, setInjectedText] = useState('');
  const [cachedResult, setCachedResult] = useState<TranslationResult | null>(null);
  const [lastTranslatedVent, setLastTranslatedVent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasConverted, setHasConverted] = useState(false);

  if (!isOpen) return null;

  const handleApplyTone = async (tone: ToneCategory) => {
    const sourceVent = rawText.trim();
    if (!sourceVent || isGenerating) return;
    setSelectedTone(tone);

    if (cachedResult && lastTranslatedVent === sourceVent) {
      setInjectedText(cachedResult.variants[tone].message);
      setHasConverted(true);
      return;
    }

    try {
      setIsGenerating(true);
      const result = await translateAwkwardMessage(
        sourceVent,
        language === 'cantonese' ? '好朋友 / 老友' : language === 'zh-TW' ? '好友 / 閨蜜' : 'Close Friend',
        'WhatsApp',
        'Moderate Stakes',
        language,
        'balanced',
        'short'
      );
      setCachedResult(result);
      setLastTranslatedVent(sourceVent);
      setInjectedText(result.variants[tone].message);
      setHasConverted(true);
    } catch (err) {
      console.error('Keyboard AI error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setHasConverted(false);
    setInjectedText('');
  };

  const isCanto = language === 'cantonese' || language === 'zh-TW';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/40 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-3xl bg-stone-100 border border-stone-300 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 bg-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-stone-600" />
            <div>
              <p className="text-xs font-semibold text-stone-900">
                {isCanto ? '手機鍵盤即時 AI 轉換模擬' : 'Live AI Keyboard Demo'}
              </p>
              <p className="text-[10px] text-stone-500">
                Google Gemini Live Online AI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Fake Chat Window Surface */}
        <div className="p-4 bg-[#EFEAE2] flex-1 flex flex-col justify-end min-h-[160px] text-xs">
          <div className="text-center text-[10px] text-stone-500 mb-3">
            WhatsApp
          </div>

          <div className="flex justify-start mb-2">
            <div className="bg-white rounded-lg p-2.5 max-w-[80%] text-stone-800 shadow-sm">
              {isCanto
                ? '喂，下禮拜食唔食飯呀？'
                : 'Hey, are we still on for dinner next week?'}
            </div>
          </div>

          {hasConverted && (
            <div className="flex justify-end">
              <div className="bg-[#D9FDD3] rounded-lg p-2.5 max-w-[88%] text-stone-900 shadow-sm">
                <p className="leading-relaxed">{injectedText}</p>
                <div className="text-[9px] text-stone-500 text-right mt-1">9:42 AM · Gemini Draft</div>
              </div>
            </div>
          )}
        </div>

        {/* Text Field directly inside chat app */}
        <div className="px-3 py-2 bg-white border-t border-stone-200 flex items-center gap-2">
          <input
            type="text"
            value={hasConverted ? injectedText : rawText}
            onChange={(e) => {
              if (hasConverted) {
                setHasConverted(false);
              }
              setRawText(e.target.value);
            }}
            placeholder={isCanto ? '喺 WhatsApp 輸入框隨手打你想講嘅嘢…' : 'Type inside WhatsApp...'}
            className="flex-1 bg-stone-100 border border-stone-200 rounded-full px-3 py-1.5 text-xs text-stone-900 focus:outline-none"
          />
          {hasConverted && (
            <button
              type="button"
              onClick={handleReset}
              className="text-[11px] text-stone-500 hover:text-stone-800 underline whitespace-nowrap"
            >
              {isCanto ? '改原話' : 'Edit raw'}
            </button>
          )}
        </div>

        {/* Keyboard Accessory Bar */}
        <div className="bg-[#E5E5EA] border-t border-stone-300 p-2">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-600 mb-1.5 px-1">
            <span className="flex items-center gap-1 font-serif text-stone-800 font-semibold">
              <Sparkles className="w-3 h-3 text-[#3B5944]" />
              Gemini Live
            </span>
            <span className="text-[10px] text-stone-500">
              {isGenerating
                ? isCanto
                  ? 'AI 雲端生成緊…'
                  : 'AI generating…'
                : isCanto
                ? '點選語氣即時轉換'
                : 'Tap tone to generate'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleApplyTone('warm')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border shadow-sm transition-all text-center disabled:opacity-50 ${
                hasConverted && selectedTone === 'warm'
                  ? 'bg-[#3B5944] text-white border-[#3B5944]'
                  : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
              }`}
            >
              {isCanto ? '🌱 溫和' : '🌱 Warm'}
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleApplyTone('firm')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border shadow-sm transition-all text-center disabled:opacity-50 ${
                hasConverted && selectedTone === 'firm'
                  ? 'bg-[#7C4021] text-white border-[#7C4021]'
                  : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
              }`}
            >
              {isCanto ? '🎯 堅定' : '🎯 Firm'}
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleApplyTone('polite')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border shadow-sm transition-all text-center disabled:opacity-50 ${
                hasConverted && selectedTone === 'polite'
                  ? 'bg-[#364559] text-white border-[#364559]'
                  : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
              }`}
            >
              {isCanto ? '🎩 得體' : '🎩 Polite'}
            </button>
          </div>
        </div>

        {/* Mock Native iOS QWERTY Keyboard Surface */}
        <div className="bg-[#D1D3D9] p-2 space-y-1 select-none">
          <div className="flex justify-center gap-1">
            {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((k) => (
              <span
                key={k}
                className="w-7 h-9 rounded bg-white text-stone-900 shadow-sm flex items-center justify-center text-xs font-medium"
              >
                {k}
              </span>
            ))}
          </div>
          <div className="flex justify-center gap-1">
            {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map((k) => (
              <span
                key={k}
                className="w-7 h-9 rounded bg-white text-stone-900 shadow-sm flex items-center justify-center text-xs font-medium"
              >
                {k}
              </span>
            ))}
          </div>
          <div className="flex justify-center gap-1">
            <span className="w-10 h-9 rounded bg-[#B4B7BE] text-stone-800 shadow-sm flex items-center justify-center text-[10px]">
              ⇧
            </span>
            {['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((k) => (
              <span
                key={k}
                className="w-7 h-9 rounded bg-white text-stone-900 shadow-sm flex items-center justify-center text-xs font-medium"
              >
                {k}
              </span>
            ))}
            <span className="w-10 h-9 rounded bg-[#B4B7BE] text-stone-800 shadow-sm flex items-center justify-center text-[10px]">
              ⌫
            </span>
          </div>
          <div className="flex justify-center gap-1.5 pt-1">
            <span className="w-16 h-9 rounded bg-[#B4B7BE] text-stone-800 shadow-sm flex items-center justify-center text-[11px]">
              123
            </span>
            <span className="flex-1 h-9 rounded bg-white text-stone-600 shadow-sm flex items-center justify-center text-xs">
              space
            </span>
            <span className="w-16 h-9 rounded bg-[#007AFF] text-white shadow-sm flex items-center justify-center text-xs font-medium">
              send
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
