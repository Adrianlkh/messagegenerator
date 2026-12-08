import React, { useState, useEffect } from 'react';
import { translateAwkwardMessage } from './services/geminiService';
import {
  TranslationResult,
  SavedMessage,
  PresetScenario,
  AppLanguage,
  HumanVibeLevel,
  MessageLength
} from './types';
import { ScenarioPresets } from './components/ScenarioPresets';
import { ToneCard } from './components/ToneCard';
import { BoundaryCoachPanel } from './components/BoundaryCoachPanel';
import { PhonePreviewModal } from './components/PhonePreviewModal';
import { MechanismDrawer } from './components/MechanismDrawer';
import { KeyboardExtensionModal } from './components/KeyboardExtensionModal';
import { KeyboardSetupGuideModal } from './components/KeyboardSetupGuideModal';
import {
  Clock,
  Trash2,
  RotateCw,
  Plus,
  Minus,
  BookOpen,
  Smartphone,
  Download
} from 'lucide-react';

export default function App() {
  const [language, setLanguage] = useState<AppLanguage>('cantonese');
  const [vibeLevel, setVibeLevel] = useState<HumanVibeLevel>('balanced');
  const [messageLength, setMessageLength] = useState<MessageLength>('short');
  const [rawVent, setRawVent] = useState('');
  const [theirMessage, setTheirMessage] = useState('');
  const [showTheirMessage, setShowTheirMessage] = useState(false);
  const [relationship, setRelationship] = useState('好朋友 / 老友');
  const [channel, setChannel] = useState('WhatsApp');
  const [stakes, setStakes] = useState('Moderate Stakes');
  const [variationCount, setVariationCount] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [history, setHistory] = useState<SavedMessage[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showMechanism, setShowMechanism] = useState(false);
  const [showKeyboardDemo, setShowKeyboardDemo] = useState(false);
  const [showKeyboardGuide, setShowKeyboardGuide] = useState(false);

  const [phonePreview, setPhonePreview] = useState<{
    isOpen: boolean;
    text: string;
    toneTitle: string;
  }>({
    isOpen: false,
    text: '',
    toneTitle: ''
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('awkward_translator_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      // storage exception handled
    }
  }, []);

  const handleLanguageChange = (newLang: AppLanguage) => {
    setLanguage(newLang);
    if (newLang === 'cantonese') {
      setRelationship('好朋友 / 老友');
      setChannel('WhatsApp');
    } else if (newLang === 'zh-TW') {
      setRelationship('好友 / 閨蜜');
      setChannel('LINE 訊息');
    } else {
      setRelationship('Close Friend');
      setChannel('Text Message');
    }
  };

  const saveToHistory = (toneTitle: string, chosenText: string) => {
    const newItem: SavedMessage = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      rawVent: rawVent || result?.rawVent || 'Custom message',
      recipient: relationship,
      selectedTone: toneTitle,
      chosenText,
      language
    };
    const updated = [newItem, ...history.slice(0, 19)];
    setHistory(updated);
    try {
      localStorage.setItem('awkward_translator_history', JSON.stringify(updated));
    } catch {
      // storage limit
    }
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('awkward_translator_history');
    } catch {
      // storage
    }
  };

  const runTranslation = async (isReroll = false) => {
    if (!rawVent.trim() || isLoading) return;
    setIsLoading(true);

    const nextSeed = isReroll ? variationCount + 1 : 0;
    if (isReroll) setVariationCount(nextSeed);

    try {
      const data = await translateAwkwardMessage(
        rawVent,
        relationship,
        channel,
        stakes,
        language,
        vibeLevel,
        messageLength,
        showTheirMessage ? theirMessage : undefined,
        isReroll ? nextSeed : undefined
      );
      setResult(data);
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runTranslation(false);
  };

  const handlePresetSelect = (preset: PresetScenario) => {
    setRawVent(preset.rawVent[language] || preset.rawVent.en);
    setRelationship(preset.relationship[language] || preset.relationship.en);
    setChannel(preset.channel[language] || preset.channel.en);
    if (preset.theirMessage) {
      setTheirMessage(preset.theirMessage[language] || preset.theirMessage.en);
      setShowTheirMessage(true);
    }
  };

  const t = {
    cantonese: {
      brand: '話中有話',
      subbrand: 'Diplomatic',
      headline: '難開口嘅事，幫你搵個舒服嘅講法。',
      lead: '寫低你真實想講嘅重點（追夾錢、室友衛生、推飯局、覆老細），針對你嘅具體情況即時擬定三種地道香港口語回覆。',
      onlineStatus: 'Gemini 2.5 Active',
      keyboardFeature: '鍵盤模擬',
      keyboardGuide: '安裝到手機鍵盤教學',
      theirMsgAdd: '附上對方傳嚟嘅訊息（選填）',
      theirMsgPlaceholder: '貼上對方頭先講嗰句，例如：「星期六下晝得唔得閒幫手睇睇份Deck？」',
      ventLabel: '你想表達嘅真實意思',
      ventPlaceholder: '照直寫低發生咩事、銀碼或時間就得。例如：上次幫佢買演唱會飛同訂酒店嗰千幾蚊，佢過咗成個星期都好似唔記得畀，開口問好尷尬但我真係要收返…',
      whoLabel: '對象',
      platformLabel: '渠道',
      vibeLabel: '風格',
      vibeCasual: '日常熟絡',
      vibeBalanced: '自然得體',
      vibeTactful: '客氣周到',
      lengthLabel: '篇幅',
      lengthShort: '精簡（1–2句）',
      lengthMedium: '完整（2–4句）',
      stakesLabel: '場合',
      btnGenerating: '撰寫緊…',
      btnGenerate: '擬定三種覆法',
      btnReroll: '換個講法',
      draftsTitle: '三種語氣草稿',
      howItWorks: '運作原理',
      emptyNote: '揀上面其中一個常見例子，或者直接喺上面寫低你想講嘅事。'
    },
    'zh-TW': {
      brand: '話中有話',
      subbrand: 'Diplomatic',
      headline: '難開口的話，替你找到恰當的分寸。',
      lead: '寫下你真正想說的重點（催帳、室友衛生、婉拒聚餐、回覆主管），針對你的具體情境即時擬定三種自然真人口吻。',
      onlineStatus: 'Gemini 2.5 Active',
      keyboardFeature: '鍵盤模擬',
      keyboardGuide: '安裝至手機鍵盤教學',
      theirMsgAdd: '附上對方傳來的訊息（選填）',
      theirMsgPlaceholder: '貼上對方剛傳來的話，例如：「週末有空幫我看一下簡報嗎？」',
      ventLabel: '你想表達的真實想法',
      ventPlaceholder: '直接寫下事件、金額或時間即可。例如：幫朋友代墊演唱會門票跟飯店一千多塊已經一週還沒轉帳…',
      whoLabel: '對象',
      platformLabel: '管道',
      vibeLabel: '語感',
      vibeCasual: '日常輕鬆',
      vibeBalanced: '自然得體',
      vibeTactful: '禮貌周全',
      lengthLabel: '長度',
      lengthShort: '簡短（1–2句）',
      lengthMedium: '完整（2–4句）',
      stakesLabel: '場合',
      btnGenerating: '撰寫中…',
      btnGenerate: '擬定三種回覆',
      btnReroll: '換個說法',
      draftsTitle: '三種語氣草稿',
      howItWorks: '運作原理',
      emptyNote: '點選上方範例，或直接在輸入框寫下你想開口處理的事。'
    },
    en: {
      brand: 'Diplomatic',
      subbrand: ' Correspondence Desk',
      headline: 'Say the hard thing without making it weird.',
      lead: 'Write what you actually mean—unpaid splits, messy sinks, skipping plans, weekend work texts—crafted live with sub-second EQ.',
      onlineStatus: 'Gemini 2.5 Active',
      keyboardFeature: 'Keyboard Demo',
      keyboardGuide: 'Install on Phone Keyboard',
      theirMsgAdd: 'Include what they sent you (optional)',
      theirMsgPlaceholder: 'Paste their message here, e.g. "Hey can you hop on and look at this deck real quick?"',
      ventLabel: 'What you want to say',
      ventPlaceholder: "Include concrete details like amounts or days. e.g. My friend still hasn't Venmo'd me $85 for last weekend's concert tickets and Airbnb...",
      whoLabel: 'To',
      platformLabel: 'Via',
      vibeLabel: 'Register',
      vibeCasual: 'Casual',
      vibeBalanced: 'Natural',
      vibeTactful: 'Measured',
      lengthLabel: 'Length',
      lengthShort: 'Brief (1–2 lines)',
      lengthMedium: 'Full (2–4 lines)',
      stakesLabel: 'Context',
      btnGenerating: 'Drafting…',
      btnGenerate: 'Draft 3 replies',
      btnReroll: 'Rewrite angles',
      draftsTitle: 'Calibrated Drafts',
      howItWorks: 'How it works',
      emptyNote: 'Pick one of the examples above or write your own situation in the pad.'
    }
  }[language];

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-stone-900 flex flex-col justify-between">
      {/* Minimal Editorial Masthead */}
      <header className="border-b border-stone-200/90 bg-[#F6F5F1]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-baseline gap-2">
              <span className="font-serif font-medium text-xl tracking-tight text-stone-900">
                {t.brand}
              </span>
              <span className="text-xs text-stone-400 hidden sm:inline">
                {t.subbrand}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t.onlineStatus}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowKeyboardGuide(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B5944] bg-[#EEF3EF] border border-[#C6DAC9] hover:bg-[#E3EBE4] px-2.5 py-1.5 rounded-md transition-colors"
              title="Step-by-step phone keyboard installation"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.keyboardGuide}</span>
              <span className="sm:hidden">鍵盤教學</span>
            </button>

            <button
              type="button"
              onClick={() => setShowKeyboardDemo(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 px-2 py-1.5 rounded-md hover:bg-stone-200/60 transition-colors"
              title="Show smartphone keyboard interactive simulation"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.keyboardFeature}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMechanism(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 px-2 py-1.5 rounded-md hover:bg-stone-200/60 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.howItWorks}</span>
            </button>

            <button
              onClick={() => setShowHistory(!showHistory)}
              type="button"
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-md transition-colors ${
                showHistory
                  ? 'bg-stone-900 text-stone-50'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">({history.length})</span>
            </button>

            <div className="h-4 w-px bg-stone-300 mx-0.5" />

            <div className="flex items-center text-xs bg-stone-200/70 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => handleLanguageChange('cantonese')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  language === 'cantonese'
                    ? 'bg-white text-stone-900 font-medium shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                粵
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('zh-TW')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  language === 'zh-TW'
                    ? 'bg-white text-stone-900 font-medium shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                繁
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  language === 'en'
                    ? 'bg-white text-stone-900 font-medium shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Desk Workspace */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-10 flex-1 w-full">
        <div className="max-w-2xl mb-7">
          <h1 className="font-serif text-2xl sm:text-4xl font-normal tracking-tight text-stone-900 leading-snug">
            {t.headline}
          </h1>
          <p className="text-stone-600 text-sm sm:text-[15px] mt-2 leading-relaxed">
            {t.lead}
          </p>
        </div>

        {/* Saved Drawer */}
        {showHistory && (
          <div className="mb-8 p-5 rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-xs font-mono uppercase tracking-wider text-stone-500">
                {language === 'cantonese' ? '複製記錄' : 'Copied Drafts'}
              </h3>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  type="button"
                  className="text-xs text-stone-500 hover:text-red-700 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{language === 'cantonese' ? '清除' : 'Clear'}</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-stone-400 py-6 text-center">
                {language === 'cantonese'
                  ? '暫時未有複製記錄。'
                  : 'Nothing saved yet. Texts you copy appear here.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 max-h-64 overflow-y-auto">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200/80 text-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1.5">
                        <span className="font-medium text-stone-800">
                          {item.selectedTone.replace(/\s*\([^)]*\)/, '')}
                        </span>
                        <span>{item.recipient}</span>
                      </div>
                      <p className="text-stone-700 line-clamp-3 leading-relaxed">
                        {item.chosenText}
                      </p>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-stone-200/60 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-stone-400">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPhonePreview({
                            isOpen: true,
                            text: item.chosenText,
                            toneTitle: item.selectedTone
                          });
                        }}
                        className="text-[11px] text-stone-700 hover:text-stone-950 underline underline-offset-2"
                      >
                        {language === 'cantonese' ? '預覽' : 'Preview'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Topic Chips */}
        <ScenarioPresets
          onSelect={handlePresetSelect}
          currentVent={rawVent}
          language={language}
        />

        {/* Stationery Writing Pad */}
        <div className="rounded-xl border border-stone-300/80 bg-white shadow-sm mb-10 overflow-hidden">
          <form onSubmit={handleSubmit}>
            {/* Optional Incoming Context Strip */}
            <div className="px-5 pt-4 pb-2 border-b border-stone-100 bg-[#FAF9F6]/60">
              <button
                type="button"
                onClick={() => setShowTheirMessage(!showTheirMessage)}
                className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors"
              >
                {showTheirMessage ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                <span>{t.theirMsgAdd}</span>
              </button>

              {showTheirMessage && (
                <div className="mt-2.5 pb-1">
                  <input
                    type="text"
                    value={theirMessage}
                    onChange={(e) => setTheirMessage(e.target.value)}
                    placeholder={t.theirMsgPlaceholder}
                    className="w-full rounded-lg bg-white border border-stone-200 px-3 py-2 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-500"
                  />
                </div>
              )}
            </div>

            {/* Main Draft Textarea */}
            <div className="p-5 sm:p-6">
              <label htmlFor="raw-vent" className="block text-xs font-medium text-stone-500 mb-2">
                {t.ventLabel}
              </label>
              <textarea
                id="raw-vent"
                rows={3}
                value={rawVent}
                onChange={(e) => setRawVent(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    runTranslation(false);
                  }
                }}
                placeholder={t.ventPlaceholder}
                className="w-full bg-transparent text-base text-stone-900 placeholder:text-stone-400 focus:outline-none leading-relaxed resize-y"
              />
            </div>

            {/* Bottom Metadata Toolbar */}
            <div className="px-5 py-3.5 bg-[#FAF9F6] border-t border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-1">
                {/* Recipient */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    {t.whoLabel}
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full rounded-md bg-white border border-stone-200/90 px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    {language === 'cantonese' ? (
                      <>
                        <option value="好朋友 / 老友">好朋友 / 老友</option>
                        <option value="普通朋友 / 飯腳">普通朋友 / 飯腳</option>
                        <option value="同屋住 / 室友">同屋住 / 室友</option>
                        <option value="上司 / 老細 / Manager">上司 / 老細</option>
                        <option value="同事 / 同組夥伴">同事</option>
                        <option value="客戶 / 合作夥伴">客戶 / 合作方</option>
                        <option value="約會對象 / 另一半">約會對象 / 伴侶</option>
                        <option value="屋企人 / 親戚長輩">屋企人 / 長輩</option>
                        <option value="業主 / 師傅 / 商戶">業主 / 商戶</option>
                      </>
                    ) : language === 'zh-TW' ? (
                      <>
                        <option value="好友 / 閨蜜">好友 / 閨蜜</option>
                        <option value="普通朋友 / 點頭之交">普通朋友</option>
                        <option value="室友 / 房客">室友 / 房客</option>
                        <option value="主管 / 老闆">主管 / 老闆</option>
                        <option value="同事 / 同仁">同事 / 同仁</option>
                        <option value="客戶 / 合作方">客戶 / 合作方</option>
                        <option value="約會對象 / 伴侶">約會對象 / 伴侶</option>
                        <option value="家人 / 長輩">家人 / 長輩</option>
                        <option value="房東 / 廠商">房東 / 廠商</option>
                      </>
                    ) : (
                      <>
                        <option value="Close Friend">Close friend</option>
                        <option value="Casual Friend">Acquaintance</option>
                        <option value="Roommate">Roommate</option>
                        <option value="Manager / Boss">Manager / Boss</option>
                        <option value="Colleague / Coworker">Coworker</option>
                        <option value="Client / Customer">Client</option>
                        <option value="Date / Romantic Match">Date / Partner</option>
                        <option value="Family Member">Family</option>
                        <option value="Landlord / Vendor">Landlord / Vendor</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Channel */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    {t.platformLabel}
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="w-full rounded-md bg-white border border-stone-200/90 px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    {language === 'cantonese' ? (
                      <>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Signal / 電話短訊">Signal / SMS</option>
                        <option value="Slack / Teams (公司Chat)">Slack / Teams</option>
                        <option value="IG / Dating App DM">IG / DM</option>
                        <option value="Email 正式電郵">Email 電郵</option>
                      </>
                    ) : language === 'zh-TW' ? (
                      <>
                        <option value="LINE 訊息">LINE</option>
                        <option value="Slack / Teams 工作通訊">Slack / Teams</option>
                        <option value="IG / 交友軟體私訊">IG / 私訊</option>
                        <option value="Email 正式信件">Email 信件</option>
                      </>
                    ) : (
                      <>
                        <option value="Text Message">iMessage / Text</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Slack / Teams">Slack / Teams</option>
                        <option value="Instagram / Dating App DM">Social DM</option>
                        <option value="Email">Email</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Vibe */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    {t.vibeLabel}
                  </label>
                  <select
                    value={vibeLevel}
                    onChange={(e) => setVibeLevel(e.target.value as HumanVibeLevel)}
                    className="w-full rounded-md bg-white border border-stone-200/90 px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    <option value="super-casual">{t.vibeCasual}</option>
                    <option value="balanced">{t.vibeBalanced}</option>
                    <option value="tactful">{t.vibeTactful}</option>
                  </select>
                </div>

                {/* Length */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    {t.lengthLabel}
                  </label>
                  <select
                    value={messageLength}
                    onChange={(e) => setMessageLength(e.target.value as MessageLength)}
                    className="w-full rounded-md bg-white border border-stone-200/90 px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    <option value="short">{t.lengthShort}</option>
                    <option value="medium">{t.lengthMedium}</option>
                  </select>
                </div>

                {/* Stakes */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    {t.stakesLabel}
                  </label>
                  <select
                    value={stakes}
                    onChange={(e) => setStakes(e.target.value)}
                    className="w-full rounded-md bg-white border border-stone-200/90 px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    {language === 'cantonese' ? (
                      <>
                        <option value="Moderate Stakes">一般日常</option>
                        <option value="High Stakes / Delicate">敏感要留面子</option>
                        <option value="Low Stakes / Urgent">急事快脆講</option>
                      </>
                    ) : language === 'zh-TW' ? (
                      <>
                        <option value="Moderate Stakes">一般日常</option>
                        <option value="High Stakes / Delicate">敏感留台階</option>
                        <option value="Low Stakes / Urgent">緊急直接</option>
                      </>
                    ) : (
                      <>
                        <option value="Moderate Stakes">Everyday</option>
                        <option value="High Stakes / Delicate">Delicate</option>
                        <option value="Low Stakes / Urgent">Urgent</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1 lg:pt-3">
                {result && (
                  <button
                    type="button"
                    onClick={() => runTranslation(true)}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white hover:bg-stone-100 text-stone-700 text-xs font-medium border border-stone-300 transition-colors disabled:opacity-50"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{t.btnReroll}</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !rawVent.trim()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-50 font-medium text-xs sm:text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-stone-300 border-t-transparent rounded-full animate-spin" />
                      <span>{t.btnGenerating}</span>
                    </>
                  ) : (
                    <span>{t.btnGenerate}</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Results Workspace */}
        {result ? (
          <div className="space-y-8">
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-serif text-xl text-stone-900">{t.draftsTitle}</h2>
                <span className="text-xs text-stone-500">
                  {relationship} · {channel}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <ToneCard
                  indexLabel="01"
                  variant={result.variants.warm}
                  language={language}
                  relationship={relationship}
                  channel={channel}
                  onPreviewPhone={(text, title) =>
                    setPhonePreview({ isOpen: true, text, toneTitle: title })
                  }
                  onSaveToHistory={saveToHistory}
                />
                <ToneCard
                  indexLabel="02"
                  variant={result.variants.firm}
                  language={language}
                  relationship={relationship}
                  channel={channel}
                  onPreviewPhone={(text, title) =>
                    setPhonePreview({ isOpen: true, text, toneTitle: title })
                  }
                  onSaveToHistory={saveToHistory}
                />
                <ToneCard
                  indexLabel="03"
                  variant={result.variants.polite}
                  language={language}
                  relationship={relationship}
                  channel={channel}
                  onPreviewPhone={(text, title) =>
                    setPhonePreview({ isOpen: true, text, toneTitle: title })
                  }
                  onSaveToHistory={saveToHistory}
                />
              </div>
            </div>

            <BoundaryCoachPanel analysis={result.boundaryAnalysis} language={language} />
          </div>
        ) : (
          !isLoading && (
            <div className="py-10 text-center border-t border-stone-200/80">
              <p className="text-xs text-stone-500">{t.emptyNote}</p>
            </div>
          )
        )}

        {/* Inline Architectural Summary Section */}
        <section className="mt-16 pt-10 border-t border-stone-200/90">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-stone-400">
                System Engine · 系統技術運作
              </p>
              <h2 className="font-serif text-lg text-stone-800 mt-0.5">
                {language === 'cantonese'
                  ? '純雲端 Google Gemini 深度推理'
                  : 'Pure Online Gemini Inference'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowKeyboardGuide(true)}
                className="text-xs font-medium text-[#3B5944] underline underline-offset-4"
              >
                {language === 'cantonese' ? '安裝到手機鍵盤教學 →' : 'Install on keyboard guide →'}
              </button>
              <button
                type="button"
                onClick={() => setShowKeyboardDemo(true)}
                className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
              >
                {language === 'cantonese' ? '鍵盤擴充模擬 →' : 'Keyboard extension demo →'}
              </button>
              <button
                type="button"
                onClick={() => setShowMechanism(true)}
                className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
              >
                {language === 'cantonese' ? '完整架構細節 →' : 'Full architecture details →'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-stone-600">
            <div className="p-4 rounded-lg bg-[#EFECE6]/70 border border-stone-200/80">
              <span className="font-mono text-[11px] text-stone-400 block mb-1">01 / ONLINE ONLY</span>
              <p className="font-medium text-stone-800 mb-1">
                {language === 'cantonese' ? '100% 雲端 AI 即時撰寫' : '100% Live Online AI'}
              </p>
              <p className="leading-relaxed">
                {language === 'cantonese'
                  ? '每次點擊均即時連線至 Google Gemini 深度推理，保留所有具體事項。'
                  : 'Every request connects live to Google Gemini to reason through the prompt.'}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#EFECE6]/70 border border-stone-200/80">
              <span className="font-mono text-[11px] text-stone-400 block mb-1">02 / PERSPECTIVE</span>
              <p className="font-medium text-stone-800 mb-1">
                {language === 'cantonese' ? '第三人稱轉第二人稱' : 'Direct 2nd-Person Voice'}
              </p>
              <p className="leading-relaxed">
                {language === 'cantonese'
                  ? '自動鎖定你所有具體細節（演唱會飛＋酒店＋金額），轉換為對「你」講嘅自然 WhatsApp 訊息。'
                  : 'Preserves all concrete facts while converting 3rd-person complaints into direct messages.'}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#EFECE6]/70 border border-stone-200/80">
              <span className="font-mono text-[11px] text-stone-400 block mb-1">03 / AUDIO & TWEAK</span>
              <p className="font-medium text-stone-800 mb-1">
                {language === 'cantonese' ? '即時 AI 改寫與語音' : 'Live Rewrites & TTS'}
              </p>
              <p className="leading-relaxed">
                {language === 'cantonese'
                  ? '支援卡片個別向 Gemini 提出自訂修改，並以瀏覽器原生語音試聽廣東話語調。'
                  : 'Individual tone cards can be rewritten via Gemini, plus native text-to-speech auditioning.'}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#EFECE6]/70 border border-stone-200/80">
              <span className="font-mono text-[11px] text-stone-400 block mb-1">04 / KEYBOARD</span>
              <p className="font-medium text-stone-800 mb-1">
                {language === 'cantonese' ? '手機鍵盤擴充整合' : 'Keyboard Embedding'}
              </p>
              <p className="leading-relaxed">
                {language === 'cantonese'
                  ? '可透過 iOS 捷徑或原生鍵盤 Extension，喺 WhatsApp 輸入框內直接呼叫。'
                  : 'Embeddable via iOS Shortcuts or native keyboard extensions directly in WhatsApp.'}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Modals & Drawers */}
      <PhonePreviewModal
        isOpen={phonePreview.isOpen}
        messageText={phonePreview.text}
        toneTitle={phonePreview.toneTitle}
        recipient={relationship}
        channel={channel}
        onClose={() => setPhonePreview({ isOpen: false, text: '', toneTitle: '' })}
      />

      <MechanismDrawer
        isOpen={showMechanism}
        onClose={() => setShowMechanism(false)}
        language={language}
      />

      <KeyboardExtensionModal
        isOpen={showKeyboardDemo}
        onClose={() => setShowKeyboardDemo(false)}
        language={language}
      />

      <KeyboardSetupGuideModal
        isOpen={showKeyboardGuide}
        onClose={() => setShowKeyboardGuide(false)}
        language={language}
      />

      <footer className="border-t border-stone-200/80 py-6 text-center text-xs text-stone-400">
        <p>
          {language === 'cantonese'
            ? '話中有話 Diplomatic — 溫和不委屈，堅定不傷和氣。'
            : 'Diplomatic — Say what you mean without collateral damage.'}
        </p>
      </footer>
    </div>
  );
}
