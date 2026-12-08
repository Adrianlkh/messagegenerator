import React from 'react';
import { AppLanguage } from '../types';
import { X, Smartphone } from 'lucide-react';

interface MechanismDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
}

export const MechanismDrawer: React.FC<MechanismDrawerProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;

  const isCanto = language === 'cantonese' || language === 'zh-TW';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/30 backdrop-blur-[2px]">
      <div className="w-full max-w-xl bg-[#FAF9F6] border-l border-stone-200 h-full overflow-y-auto p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between border-b border-stone-200 pb-4 mb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">
              System Architecture · 運作原理與鍵盤整合
            </p>
            <h2 className="font-serif text-2xl text-stone-900 mt-1">
              {isCanto ? '呢個 App 背後係點樣運作？' : 'How Diplomatic Works Under the Hood'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 text-sm text-stone-700 leading-relaxed">
          <div className="p-4 bg-[#EEF3EF] border border-[#C6DAC9] rounded-xl text-stone-800">
            <div className="flex items-center gap-1.5 font-mono text-xs text-[#3B5944] font-semibold mb-1">
              <Smartphone className="w-3.5 h-3.5" />
              KEYBOARD EXTENSION (可否嵌入手機鍵盤？)
            </div>
            <h3 className="font-semibold text-stone-900 mb-1.5">
              {isCanto ? '答案係：絕對可以，而且係最理想嘅產品形態！' : 'Yes: Native Mobile Keyboard Embedding'}
            </h3>
            <p className="text-xs sm:text-sm text-stone-700 mb-2">
              {isCanto
                ? '用戶在 WhatsApp、Signal 或 Slack 聊天時，不必跳出應用程式切換至瀏覽器。'
                : 'Users do not need to switch out of WhatsApp, Slack, or iMessage to open a browser.'}
            </p>
            <ul className="text-xs space-y-1.5 text-stone-700 list-disc list-inside">
              <li>
                <strong>iOS (UIInputViewController):</strong>{' '}
                {isCanto
                  ? '透過 textDocumentProxy 讀取聊天輸入框中的草稿，在鍵盤頂部提供 [溫和]、[堅定]、[得體] 三個按鈕，即時呼叫雲端 Gemini AI 並原位替換訊息。'
                  : 'Uses textDocumentProxy to read text directly from the active chat input, calling Gemini AI to replace the raw vent in place.'}
              </li>
              <li>
                <strong>Android (InputMethodService):</strong>{' '}
                {isCanto
                  ? '透過 InputConnection.commitText() 實現無縫替換。'
                  : 'Seamlessly replaces text in any app via InputConnection.commitText().'}
              </li>
            </ul>
          </div>

          <div className="p-4 bg-white border border-stone-200 rounded-xl">
            <div className="font-mono text-xs text-stone-400 mb-1">STAGE 01</div>
            <h3 className="font-semibold text-stone-900 mb-1.5">
              {isCanto
                ? '語境、人稱轉換與細節鎖定 (Perspective & Detail Extraction)'
                : '1. Perspective Shift & Concrete Detail Locking'}
            </h3>
            <p>
              {isCanto
                ? '系統會深度閱讀你輸入嘅每一個細節（例如「演唱會飛＋訂酒店＋千幾蚊＋過咗成個星期」），自動將第三人稱抱怨（「佢」）轉化為直接對收件人講嘅第二人稱（「你」），絕不遺漏重點或套用無關罐頭句。'
                : 'Reads every concrete detail in your vent (exact items, dollar amounts, timeframes) and shifts 3rd-person rants ("they/he/she") into natural 2nd-person messages ("you") with zero generic filler.'}
            </p>
          </div>

          <div className="p-4 bg-white border border-stone-200 rounded-xl">
            <div className="font-mono text-xs text-stone-400 mb-1">STAGE 02</div>
            <h3 className="font-semibold text-stone-900 mb-1.5">
              {isCanto
                ? '雲端 Gemini 2.5 深度推理引擎 (Live Online AI Reasoning)'
                : '2. Live Gemini 2.5 Flash Thinking Engine'}
            </h3>
            <p>
              {isCanto
                ? '每次生成均即時連線至 Google Vertex AI (gemini-2.5-flash) 進行深度語境推理，配合香港日常 WhatsApp 口語規範與反翻譯腔約束，度身撰寫「溫和、堅定、得體」三種截然不同社交能量嘅真人訊息。'
                : 'Every request runs live against Google Vertex AI (gemini-2.5-flash) with native thinking enabled, enforcing authentic Cantonese, Taiwanese Chinese, or modern English texting cadence.'}
            </p>
          </div>

          <div className="p-4 bg-white border border-stone-200 rounded-xl">
            <div className="font-mono text-xs text-stone-400 mb-1">STAGE 03</div>
            <h3 className="font-semibold text-stone-900 mb-1.5">
              {isCanto
                ? '雙重雲端 JSON 容錯與自動重試 (Two-Tier Online Retry)'
                : '3. Two-Tier Online JSON Resilience & Exponential Backoff'}
            </h3>
            <p>
              {isCanto
                ? '配備指數退避自動重試（Exponential Backoff）與雙模式 JSON 解析，確保每次都由真正嘅雲端 AI 針對你嘅原話度身生成，絕不使用答非所問嘅離線死板模板。'
                : 'Uses automatic exponential backoff and two-tier JSON extraction so every response is genuinely written by live online AI for your exact prompt.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
