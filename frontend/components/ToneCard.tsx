import React, { useState } from 'react';
import { ToneVariant, AppLanguage } from '../types';
import { Copy, Check, Volume2, Pencil, Smartphone, CornerDownLeft } from 'lucide-react';
import { tweakMessage } from '../services/geminiService';

interface ToneCardProps {
  indexLabel: string;
  variant: ToneVariant;
  language: AppLanguage;
  relationship: string;
  channel: string;
  onPreviewPhone: (text: string, toneTitle: string) => void;
  onSaveToHistory: (toneTitle: string, text: string) => void;
}

export const ToneCard: React.FC<ToneCardProps> = ({
  indexLabel,
  variant,
  language,
  relationship,
  channel,
  onPreviewPhone,
  onSaveToHistory
}) => {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [currentText, setCurrentText] = useState(variant.message);
  const [isEditing, setIsEditing] = useState(false);
  const [tweaking, setTweaking] = useState(false);
  const [customTweak, setCustomTweak] = useState('');

  React.useEffect(() => {
    setCurrentText(variant.message);
    setIsEditing(false);
    setCustomTweak('');
  }, [variant.message]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentText);
      setCopied(true);
      onSaveToHistory(variant.title, currentText);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(currentText);
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    if (language === 'cantonese') {
      const cantoneseVoice = voices.find(
        (v) => v.lang.includes('zh-HK') || v.lang.includes('yue') || v.name.toLowerCase().includes('cantonese')
      );
      if (cantoneseVoice) utterance.voice = cantoneseVoice;
      utterance.lang = 'zh-HK';
    } else if (language === 'zh-TW') {
      const twVoice = voices.find((v) => v.lang.includes('zh-TW'));
      if (twVoice) utterance.voice = twVoice;
      utterance.lang = 'zh-TW';
    }

    utterance.pitch = variant.id === 'warm' ? 1.04 : variant.id === 'firm' ? 0.94 : 1.0;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleQuickTweak = async (instruction: string) => {
    if (!instruction.trim()) return;
    try {
      setTweaking(true);
      const revised = await tweakMessage(currentText, instruction, language, relationship, channel);
      setCurrentText(revised);
      setCustomTweak('');
    } catch (err) {
      console.error(err);
    } finally {
      setTweaking(false);
    }
  };

  const topRuleColor = {
    warm: 'border-t-[#5A7D65]',
    firm: 'border-t-[#9E5834]',
    polite: 'border-t-[#47586E]'
  }[variant.id];

  const pillAccent = {
    warm: 'bg-[#EEF3EF] text-[#3B5944]',
    firm: 'bg-[#F7EFEA] text-[#7C4021]',
    polite: 'bg-[#EEF1F5] text-[#364559]'
  }[variant.id];

  const cleanTitle = variant.title.replace(/\s*\([^)]*\)/, '');

  const microTweaks = language === 'cantonese'
    ? [
        { label: '更口語', prompt: '改到100%似香港人平時WhatsApp隨手打字咁自然流暢，完全清走書面語或AI味。' },
        { label: '再短啲', prompt: '濃縮到一至兩句極精簡短訊，乾淨利落，唔好長篇大論。' },
        { label: '軟化語氣', prompt: '語氣再柔和輕鬆少少，俾足下台階對方，但保留核心要求。' },
        { label: '去Emoji', prompt: '刪走所有 emoji，只用純文字自然表達。' }
      ]
    : language === 'zh-TW'
    ? [
        { label: '更日常口語', prompt: '改得100%像台灣人平常傳 LINE 的自然隨興口氣，徹底去除 AI 翻譯感。' },
        { label: '再簡短一點', prompt: '濃縮成一兩句精簡短訊，不要長篇大論。' },
        { label: '語氣柔和些', prompt: '語氣再軟化一點、留點台階，但核心訴求不變。' },
        { label: '去Emoji', prompt: '拿掉所有表情符號，保持純文字自然感。' }
      ]
    : [
        { label: 'More casual', prompt: 'Rewrite so it reads 100% like a real, chill person texting on iMessage—zero AI stiffness.' },
        { label: 'Shorter', prompt: 'Cut it down to 1 short, crisp sentence without losing the point.' },
        { label: 'Softer', prompt: 'Make the tone 20% warmer and softer while keeping the exact boundary.' },
        { label: 'No emojis', prompt: 'Strip all emojis and exclamation marks so it feels calm and grounded.' }
      ];

  const whyLabel =
    language === 'cantonese' ? '點解咁講好' : language === 'zh-TW' ? '為何有效' : 'Why it works';

  const customPlaceholder =
    language === 'cantonese'
      ? '自訂修改，按 Enter（例：加句下週二見）'
      : language === 'zh-TW'
      ? '自訂修改，按 Enter（例：補一句週二見）'
      : 'Custom edit + Enter (e.g. mention Tuesday)';

  return (
    <article
      className={`bg-white border border-stone-200/90 border-t-4 ${topRuleColor} rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-sm`}
    >
      <div>
        {/* Editorial Header */}
        <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-stone-400">{indexLabel}</span>
              <h3 className="font-semibold text-base text-stone-900 tracking-tight">
                {cleanTitle}
              </h3>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${pillAccent}`}>
                {variant.badge}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">{variant.vibe}</p>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleSpeak}
              title="試聽語氣 / Listen"
              className={`p-1.5 rounded-md transition-colors ${
                speaking
                  ? 'text-stone-900 bg-stone-200/70'
                  : 'text-stone-400 hover:text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              title="直接修改文字 / Edit text"
              className={`p-1.5 rounded-md transition-colors ${
                isEditing
                  ? 'text-stone-900 bg-stone-200/70'
                  : 'text-stone-400 hover:text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Draft Message Surface */}
        <div className="my-4">
          {isEditing ? (
            <textarea
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              className="w-full text-[15px] leading-relaxed p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-300 text-stone-900 focus:outline-none focus:border-stone-700 min-h-[120px] resize-y"
            />
          ) : (
            <div
              className={`text-[15px] leading-relaxed py-3 px-4 rounded-lg bg-[#FAF9F6] border border-stone-200/70 text-stone-900 whitespace-pre-wrap select-all transition-opacity ${
                tweaking ? 'opacity-40' : 'opacity-100'
              }`}
            >
              {currentText}
            </div>
          )}
        </div>

        {/* Subtle Quick Adjustments */}
        <div className="mb-4 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {microTweaks.map((tweak) => (
              <button
                key={tweak.label}
                disabled={tweaking}
                onClick={() => handleQuickTweak(tweak.prompt)}
                type="button"
                className="text-[11px] px-2.5 py-1 rounded-md bg-stone-100 hover:bg-stone-200/80 text-stone-600 hover:text-stone-900 transition-colors disabled:opacity-40"
              >
                {tweak.label}
              </button>
            ))}
            {tweaking && (
              <span className="text-[11px] text-stone-400 ml-auto">
                {language === 'cantonese' ? '修改緊…' : 'Updating…'}
              </span>
            )}
          </div>

          <div className="relative flex items-center">
            <input
              type="text"
              value={customTweak}
              disabled={tweaking}
              onChange={(e) => setCustomTweak(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleQuickTweak(customTweak);
                }
              }}
              placeholder={customPlaceholder}
              className="w-full text-xs bg-white border border-stone-200 rounded-md pl-2.5 pr-8 py-1.5 text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-500"
            />
            <button
              type="button"
              disabled={tweaking || !customTweak.trim()}
              onClick={() => handleQuickTweak(customTweak)}
              className="absolute right-1.5 p-1 text-stone-400 hover:text-stone-900 disabled:opacity-30"
              title="Enter"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Editorial Footnote */}
        <div className="pt-3 border-t border-stone-100 text-xs text-stone-600 space-y-1">
          <p className="leading-relaxed">
            <span className="font-semibold text-stone-800">{whyLabel}：</span>
            {variant.whyItWorks}
          </p>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onPreviewPhone(currentText, cleanTitle)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 py-1.5 px-2 rounded-md hover:bg-stone-100 transition-colors"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{language === 'cantonese' ? '對話預覽' : language === 'zh-TW' ? '對話預覽' : 'Chat preview'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center justify-center gap-1.5 text-xs font-medium px-4 py-2 rounded-lg transition-colors ${
            copied
              ? 'bg-[#3B5944] text-white'
              : 'bg-stone-900 hover:bg-stone-800 text-stone-50'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{language === 'cantonese' ? '已複製' : language === 'zh-TW' ? '已複製' : 'Copied'}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{language === 'cantonese' ? '複製文字' : language === 'zh-TW' ? '複製文字' : 'Copy text'}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
