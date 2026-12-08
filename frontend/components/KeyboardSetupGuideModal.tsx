import React, { useState } from 'react';
import { X, Smartphone, Copy, Check, Apple, Terminal, ArrowRight, Share2, Sparkles } from 'lucide-react';
import { AppLanguage } from '../types';

interface KeyboardSetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
}

export const KeyboardSetupGuideModal: React.FC<KeyboardSetupGuideModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [activeTab, setActiveTab] = useState<'shortcut' | 'ios-swift' | 'android'>('shortcut');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const isCanto = language === 'cantonese' || language === 'zh-TW';

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const swiftCode = `import UIKit

class KeyboardViewController: UIInputViewController {
    let toneBar = UIStackView()
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupToneBar()
    }
    
    func setupToneBar() {
        toneBar.axis = .horizontal
        toneBar.distribution = .fillEqually
        toneBar.spacing = 8
        view.addSubview(toneBar)
        
        let tones = [("🌱 溫和", "warm"), ("🎯 堅定", "firm"), ("🎩 得體", "polite")]
        for (title, key) in tones {
            let btn = UIButton(type: .system)
            btn.setTitle(title, for: .normal)
            btn.addTarget(self, action: #selector(toneTapped(_:)), for: .touchUpInside)
            toneBar.addArrangedSubview(btn)
        }
    }
    
    @objc func toneTapped(_ sender: UIButton) {
        guard let text = textDocumentProxy.documentContextBeforeInput, !text.isEmpty else { return }
        
        // 1. Delete raw vent text from WhatsApp/iMessage input
        for _ in 0..<text.count {
            textDocumentProxy.deleteBackward()
        }
        
        // 2. Call local composer or Gemini API and insert calibrated text
        let calibratedText = DiplomaticComposer.compose(vent: text, tone: sender.currentTitle ?? "warm")
        textDocumentProxy.insertText(calibratedText)
    }
}`;

  const androidCode = `class DiplomaticInputService : InputMethodService() {
    override func onCreateInputView(): View {
        val layout = layoutInflater.inflate(R.layout.keyboard_view, null)
        
        val btnWarm = layout.findViewById<Button>(R.id.btn_warm)
        btnWarm.setOnClickListener {
            val ic = currentInputConnection
            val rawVent = ic.getTextBeforeCursor(1000, 0).toString()
            
            // Delete raw vent and commit calibrated text directly into chat
            ic.deleteSurroundingText(rawVent.length, 0)
            val calibrated = DiplomaticComposer.compose(rawVent, Tone.WARM)
            ic.commitText(calibrated, 1)
        }
        return layout
    }
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-900/40 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl bg-[#FAF9F6] border border-stone-200 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EEF3EF] border border-[#C6DAC9] flex items-center justify-center text-[#3B5944]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif font-medium text-lg text-stone-900">
                {isCanto ? '實體手機鍵盤使用方法' : 'How to Run as a Phone Keyboard'}
              </h2>
              <p className="text-xs text-stone-500">
                {isCanto
                  ? '點樣喺 WhatsApp / LINE 唔跳出 App 直接用呢個功能？'
                  : '3 methods to use Diplomatic without leaving WhatsApp or Slack'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="px-6 pt-3 bg-white border-b border-stone-200 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('shortcut')}
            className={`pb-2.5 px-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'shortcut'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isCanto ? '方法一：iOS 捷徑 (免寫Code即時用)' : '1. iOS Shortcut (Immediate)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ios-swift')}
            className={`pb-2.5 px-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'ios-swift'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>{isCanto ? '方法二：iOS 鍵盤擴充 (Swift)' : '2. iOS Keyboard App (Swift)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('android')}
            className={`pb-2.5 px-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'android'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>{isCanto ? '方法三：Android 輸入法 (Kotlin)' : '3. Android Keyboard (Kotlin)'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
          {activeTab === 'shortcut' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#EEF3EF] border border-[#C6DAC9] rounded-xl text-stone-800">
                <span className="font-semibold text-stone-900 block mb-1">
                  {isCanto ? '最快上手機方法：iOS「選取文字分享」捷徑' : 'Fastest No-Code Method: iOS Action Menu'}
                </span>
                <p className="text-xs text-stone-600">
                  {isCanto
                    ? '網頁瀏覽器因安全私隱限制不能直接偽裝成系統鍵盤。但你可以透過 Apple Shortcuts（捷徑），在 WhatsApp 打字選取後直接轉換，完全不用切換 App！'
                    : 'Web browsers cannot inject into the OS keyboard due to sandbox security. But an iOS Shortcut lets you select text in WhatsApp, tap Share, and replace it automatically.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-semibold text-stone-900">
                  {isCanto ? '操作流程（只需 30 秒設定）：' : '3-Step Setup:'}
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-stone-700 text-xs sm:text-sm">
                  <li>
                    <strong>{isCanto ? '打開 iPhone「捷徑」App' : 'Open Apple Shortcuts App'}</strong>：
                    {isCanto
                      ? '點擊右上角「+」新增捷徑，命名為「話中有話 Diplomatic」。'
                      : 'Create a new Shortcut named "Diplomatic Tone".'}
                  </li>
                  <li>
                    <strong>{isCanto ? '開啟「在分享表單中顯示」' : 'Enable "Show in Share Sheet"'}</strong>：
                    {isCanto
                      ? '接受類型選擇「文字 (Text)」。'
                      : 'Set input type to accept "Text".'}
                  </li>
                  <li>
                    <strong>{isCanto ? '加入 API 請求或貼上本地規則' : 'Add Action'}</strong>：
                    {isCanto
                      ? '加入動作「取得 URL 內容」發送至本系統，或直接將換算結果「複製到剪貼簿」或「傳回已替換文字」。'
                      : 'Add an action to call the API or run the prompt, then copy the result to clipboard.'}
                  </li>
                  <li>
                    <strong>{isCanto ? '日常喺 WhatsApp 使用' : 'Daily Usage in WhatsApp'}</strong>：
                    {isCanto
                      ? '喺 WhatsApp 打完火氣字句，直接「全選文字」→ 點擊選單「分享」→ 揀選「話中有話」，秒速換成得體文字！'
                      : 'Type your raw vent in WhatsApp, select text, tap Share -> "Diplomatic Tone", and paste the calibrated message!'}
                  </li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'ios-swift' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-stone-900 mb-1">
                  {isCanto ? '原生 iOS Custom Keyboard Extension 架構' : 'Native iOS Custom Keyboard Architecture'}
                </h4>
                <p className="text-xs text-stone-600">
                  {isCanto
                    ? '若你想將此專案打包為 App Store 的真正鍵盤 App，使用 Xcode 新增「Custom Keyboard Extension」，將本專案的 humanComposer.ts 邏輯轉換至 Swift 即可：'
                    : 'To deploy a genuine custom keyboard on the App Store, create an iOS project in Xcode with a "Custom Keyboard Extension" target:'}
                </p>
              </div>

              <div className="relative">
                <pre className="p-3.5 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {swiftCode}
                </pre>
                <button
                  type="button"
                  onClick={() => copyToClipboard(swiftCode, 'swift')}
                  className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded text-xs flex items-center gap-1 border border-stone-700"
                >
                  {copiedCode === 'swift' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode === 'swift' ? 'Copied' : 'Copy Swift'}</span>
                </button>
              </div>

              <div className="p-3 bg-stone-100 rounded-lg text-xs text-stone-600 space-y-1">
                <p>
                  <strong>關鍵技術：</strong>
                  <code>textDocumentProxy.deleteBackward()</code> 及 <code>insertText()</code>
                </p>
                <p>
                  可在 WhatsApp 輸入框內直接將剛打好的怒氣字句原位替換，用戶無須離開通訊軟件。
                </p>
              </div>
            </div>
          )}

          {activeTab === 'android' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-stone-900 mb-1">
                  {isCanto ? '原生 Android InputMethodService 實作' : 'Native Android InputMethodService'}
                </h4>
                <p className="text-xs text-stone-600">
                  {isCanto
                    ? 'Android 允許透過繼承 InputMethodService 建立系統全域輸入法（如 Gboard 或自訂鍵盤）：'
                    : 'Android allows system-wide keyboards by extending InputMethodService:'}
                </p>
              </div>

              <div className="relative">
                <pre className="p-3.5 bg-stone-900 text-stone-100 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {androidCode}
                </pre>
                <button
                  type="button"
                  onClick={() => copyToClipboard(androidCode, 'android')}
                  className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded text-xs flex items-center gap-1 border border-stone-700"
                >
                  {copiedCode === 'android' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode === 'android' ? 'Copied' : 'Copy Kotlin'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-stone-100 border-t border-stone-200 flex items-center justify-between text-xs">
          <span className="text-stone-500">
            {isCanto ? '本網頁版支援直接「點擊複製」貼到手機' : 'Web version supports 1-tap clipboard copying'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-900 text-white rounded-lg hover:bg-stone-800 font-medium"
          >
            {isCanto ? '知道了' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
