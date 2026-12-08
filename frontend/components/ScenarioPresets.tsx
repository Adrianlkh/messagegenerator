import React from 'react';
import { PresetScenario, AppLanguage } from '../types';

const PRESETS: PresetScenario[] = [
  {
    id: 'roommate-dishes',
    title: {
      en: 'Dishes in the sink',
      cantonese: '室友碗鑊積咗幾日',
      'zh-TW': '室友碗盤堆積未洗'
    },
    icon: 'Utensils',
    relationship: {
      en: 'Roommate',
      cantonese: '同屋住 / 室友',
      'zh-TW': '室友 / 房客'
    },
    channel: {
      en: 'Text Message',
      cantonese: 'WhatsApp',
      'zh-TW': 'LINE 訊息'
    },
    rawVent: {
      en: "Stop leaving your gross crusty pans in the sink for 3 straight days! It smells and I can't even wash my own coffee cup.",
      cantonese: "個鋅盆啲鑊同碗積咗成三日啦，又臭又惹蟻，我想斟水洗隻杯都冇位擺，可唔可以即刻洗晒佢啊！",
      'zh-TW': "洗手槽的鍋碗瓢盆已經堆了三天了！又臭又占空間，我連洗個水杯都沒位子，麻煩趕快處理乾淨好嗎？"
    },
    subtext: {
      en: 'Shared space hygiene',
      cantonese: '同住衛生界線',
      'zh-TW': '同住衛生界線'
    }
  },
  {
    id: 'unpaid-venmo',
    title: {
      en: 'Unpaid $85 split',
      cantonese: '追返墊咗嘅錢',
      'zh-TW': '追討代墊款項'
    },
    icon: 'DollarSign',
    relationship: {
      en: 'Close Friend',
      cantonese: '好朋友 / 老友',
      'zh-TW': '好友 / 閨蜜'
    },
    channel: {
      en: 'Text Message',
      cantonese: 'WhatsApp',
      'zh-TW': 'LINE 訊息'
    },
    rawVent: {
      en: "They forgot to pay me $85 for last weekend's concert tickets and Airbnb. It feels awkward to ask but I need my money.",
      cantonese: "上次幫佢買演唱會飛同訂酒店嗰千幾蚊，佢過咗成個星期都好似唔記得畀，開口問好尷尬但我真係要收返。",
      'zh-TW': "上週末幫他代墊的票錢和住宿費還沒給我，開口要錢很尷尬，但那是我的血汗錢。"
    },
    subtext: {
      en: 'Owed money',
      cantonese: '催夾錢唔尷尬',
      'zh-TW': '催帳不傷感情'
    }
  },
  {
    id: 'decline-invite',
    title: {
      en: 'Skip dinner plans',
      cantonese: '攰到唔想去飯局',
      'zh-TW': '婉拒晚上聚餐'
    },
    icon: 'CalendarX',
    relationship: {
      en: 'Casual Friend',
      cantonese: '普通朋友 / 飯腳',
      'zh-TW': '普通朋友 / 點頭之交'
    },
    channel: {
      en: 'Text Message',
      cantonese: 'WhatsApp',
      'zh-TW': 'LINE 訊息'
    },
    rawVent: {
      en: "I'm exhausted and I genuinely don't want to come to their dinner party tonight, but I don't want to make up a fake sickness lie.",
      cantonese: "今晚真係攰到仆街，純粹想留喺屋企靜下，根本唔想去個飯局，但我唔想講大話話自己病咗。",
      'zh-TW': "今天上班真的太累了，只想回家放空充電，完全不想參加晚上的聚餐，但又不想說謊裝病。"
    },
    subtext: {
      en: 'Decline without guilt',
      cantonese: '保護休息時間',
      'zh-TW': '保護休息時間'
    }
  },
  {
    id: 'weekend-boss',
    title: {
      en: 'Saturday text from boss',
      cantonese: '老細週末追問公事',
      'zh-TW': '休假收到主管訊息'
    },
    icon: 'Briefcase',
    relationship: {
      en: 'Manager / Boss',
      cantonese: '上司 / 老細 / Manager',
      'zh-TW': '主管 / 老闆'
    },
    channel: {
      en: 'Slack / Teams',
      cantonese: 'WhatsApp',
      'zh-TW': 'Slack / Teams 工作通訊'
    },
    rawVent: {
      en: "Boss texted me on Saturday afternoon asking for an urgent report review that isn't actually an emergency.",
      cantonese: "老細星期六下晝突然WhatsApp追問個下星期先用嘅report，明明唔急都要人即刻覆同做，破壞晒我放假。",
      'zh-TW': "主管在週六下午突然敲訊息要看報告，明明下週三才開會，到底為什麼休假也要待命？"
    },
    subtext: {
      en: 'Work-life boundary',
      cantonese: '放假職場界線',
      'zh-TW': '假日職場界線'
    }
  },
  {
    id: 'soft-rejection',
    title: {
      en: 'No spark after date 2',
      cantonese: '約會後禮貌收線',
      'zh-TW': '約會後溫和收線'
    },
    icon: 'HeartCrack',
    relationship: {
      en: 'Date / Romantic Match',
      cantonese: '約會對象 / 另一半',
      'zh-TW': '約會對象 / 伴侶'
    },
    channel: {
      en: 'Text Message',
      cantonese: 'IG / Dating App DM',
      'zh-TW': 'IG / 交友軟體私訊'
    },
    rawVent: {
      en: "They were nice enough on date 2 but there was zero chemistry. I don't want to ghost them but I don't want to lead them on.",
      cantonese: "出咗兩次街個人係幾好，但真係完全冇火花，我唔想已讀不回消失，但又絕對唔想畀假希望佢。",
      'zh-TW': "約會兩次覺得對方人不錯但沒有心動火花。不想冷淡已讀不回，但也不想浪費彼此青春拖拖拉拉。"
    },
    subtext: {
      en: 'Kind closure',
      cantonese: '唔Ghost大方交代',
      'zh-TW': '體面交代不拖延'
    }
  },
  {
    id: 'late-cancellation',
    title: {
      en: 'Last-minute cancel',
      cantonese: '臨時有急事改期',
      'zh-TW': '突發狀況臨時改期'
    },
    icon: 'Clock',
    relationship: {
      en: 'Close Friend',
      cantonese: '好朋友 / 老友',
      'zh-TW': '好友 / 閨蜜'
    },
    channel: {
      en: 'Text Message',
      cantonese: 'WhatsApp',
      'zh-TW': 'LINE 訊息'
    },
    rawVent: {
      en: "Something unexpected popped up and I simply cannot make our lunch in two hours. I feel terrible about the late notice.",
      cantonese: "屋企突然有急事，仲有兩個鐘就食飯，我真係去唔到，咁遲先通知佢我覺得自己好衰，唔知點開口。",
      'zh-TW': "臨時發生緊急突發狀況，兩小時後的午餐聚會我真的趕不過去，臨時取消很過意不去。"
    },
    subtext: {
      en: 'Accountable reschedule',
      cantonese: '誠懇補償改期',
      'zh-TW': '誠懇補償改期'
    }
  }
];

interface ScenarioPresetsProps {
  onSelect: (preset: PresetScenario) => void;
  currentVent: string;
  language: AppLanguage;
}

export const ScenarioPresets: React.FC<ScenarioPresetsProps> = ({ onSelect, currentVent, language }) => {
  const label = {
    cantonese: '常見難開口例子：',
    'zh-TW': '常見情境範例：',
    en: 'Try an example:'
  }[language];

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-4">
      <span className="text-xs font-medium text-stone-500 mr-1">{label}</span>
      {PRESETS.map((preset) => {
        const presetVent = preset.rawVent[language] || preset.rawVent.en;
        const isSelected = currentVent.trim() === presetVent.trim();
        return (
          <button
            key={preset.id}
            onClick={() => onSelect(preset)}
            type="button"
            className={`px-3 py-1.5 rounded-full text-xs transition-colors border ${
              isSelected
                ? 'bg-stone-900 text-stone-50 border-stone-900 font-medium'
                : 'bg-white text-stone-700 border-stone-200/90 hover:border-stone-400 hover:bg-stone-50'
            }`}
          >
            {preset.title[language] || preset.title.en}
          </button>
        );
      })}
    </div>
  );
};
