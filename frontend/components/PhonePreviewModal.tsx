import React, { useState } from 'react';
import { X, Copy, Check, CheckCheck } from 'lucide-react';

interface PhonePreviewModalProps {
  messageText: string;
  toneTitle: string;
  recipient: string;
  channel: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PhonePreviewModal: React.FC<PhonePreviewModalProps> = ({
  messageText,
  toneTitle,
  recipient,
  channel,
  isOpen,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // noop
    }
  };

  const isWhatsApp = /whatsapp/i.test(channel);
  const isSlack = /slack|teams/i.test(channel);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="px-4 py-3 bg-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-xs font-semibold text-stone-700">
              {recipient.charAt(0) || 'R'}
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-900">{recipient}</p>
              <p className="text-[11px] text-stone-500">
                {channel} · {toneTitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat canvas */}
        <div
          className={`p-5 min-h-[280px] max-h-[400px] overflow-y-auto flex flex-col justify-end ${
            isWhatsApp ? 'bg-[#EFEAE2]' : isSlack ? 'bg-white' : 'bg-[#F5F5F7]'
          }`}
        >
          <div className="text-center text-[11px] text-stone-400 mb-4">
            9:41 AM
          </div>

          <div className={`flex ${isSlack ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[88%] text-[14px] leading-relaxed px-3.5 py-2.5 shadow-sm ${
                isWhatsApp
                  ? 'bg-[#D9FDD3] text-stone-900 rounded-xl rounded-tr-none'
                  : isSlack
                  ? 'bg-stone-50 border border-stone-200 text-stone-900 rounded-lg w-full'
                  : 'bg-[#007AFF] text-white rounded-2xl rounded-br-sm'
              }`}
            >
              <p className="whitespace-pre-wrap">{messageText}</p>
              <div
                className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
                  isWhatsApp ? 'text-stone-500' : isSlack ? 'text-stone-400' : 'text-blue-100'
                }`}
              >
                <span>9:41</span>
                {isWhatsApp && <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-stone-500 hover:text-stone-800"
          >
            關閉 / Close
          </button>
          <button
            onClick={handleCopy}
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-lg bg-stone-900 text-white hover:bg-stone-800 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '已複製 / Copied' : '複製並傳送 / Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
