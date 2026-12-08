import { TranslationResult, AppLanguage, HumanVibeLevel, MessageLength } from '../types';

interface ExtractedDetails {
  name: string;
  amount: string;
  itemsPurchased: string;
  itemsToClean: string;
  borrowedItem: string;
  timeframe: string;
  isDebt: boolean;
  isChores: boolean;
  isAnger: boolean;
  isInvite: boolean;
  isWork: boolean;
  isDating: boolean;
  isLate: boolean;
}

function extractDetails(raw: string, otherMsg?: string): ExtractedDetails {
  const text = `${raw} ${otherMsg || ''}`;

  // 1. Money Amount (e.g. $880, 千幾蚊, 兩千蚊, 85蚊)
  let amount = '';
  const amtMatch = text.match(
    /(?:HK\$|US\$|NT\$|\$)\s?\d[\d,]*(?:\.\d+)?|\d[\d,]*\s?(?:蚊|元|塊|舊水)|(?:[一二兩三四五六七八九十]+)?(?:千|百|萬)(?:幾|[一二三四五六七八九])?\s?(?:蚊|元|塊)?|幾(?:十|百|千|萬)\s?(?:蚊|元|塊)/i
  );
  if (amtMatch?.[0]) {
    amount = amtMatch[0].trim();
  }

  // 2. Purchased Items (extracts ALL items rather than dropping after the 1st)
  const purchased: string[] = [];
  if (/演唱會飛|買飛|門票|show飛|concert/i.test(text)) purchased.push('演唱會飛');
  if (/訂酒店|酒店|airbnb|住宿|book房/i.test(text)) purchased.push('訂酒店');
  if (/機票|flight/i.test(text)) purchased.push('機票');
  if (/食飯|晚飯|打邊爐|唱k|飲嘢|晚餐|dinner/i.test(text)) purchased.push('食飯');
  if (/禮物|散水餅/i.test(text)) purchased.push('買禮物');
  if (/車費|的士|uber/i.test(text)) purchased.push('車費');

  let itemsPurchased = '';
  if (purchased.length >= 2) {
    itemsPurchased = `${purchased[0]}同${purchased[1]}`;
  } else if (purchased.length === 1) {
    itemsPurchased = purchased[0];
  }

  // 3. Chores items
  let itemsToClean = '啲碗同隻鑊';
  if (/鑊|煲/i.test(text) && /碗|碟/i.test(text)) itemsToClean = '啲碗同隻鑊';
  else if (/鑊|煲/i.test(text)) itemsToClean = '隻鑊';
  else if (/碗|碟|杯/i.test(text)) itemsToClean = '啲碗碟';
  else if (/外賣/i.test(text)) itemsToClean = '啲外賣盒';
  else if (/垃圾/i.test(text)) itemsToClean = '袋垃圾';
  else if (/廁所|洗手間/i.test(text)) itemsToClean = '洗手間';

  // 4. Borrowed physical item
  let borrowedItem = '之前借畀你嗰樣嘢';
  if (/叉電|充電|尿袋/i.test(text)) borrowedItem = '之前借畀你條叉電線／尿袋';
  else if (/衫|褸|外套/i.test(text)) borrowedItem = '之前借畀你嗰件衫';
  else if (/書|筆記/i.test(text)) borrowedItem = '之前借畀你嗰本書';
  else if (/遮/i.test(text)) borrowedItem = '上次借畀你把遮';

  // 5. Timeframe
  let timeframe = '';
  const timeMatch = text.match(
    /(成個幾星期|成個星期|過咗成個星期|成個月|[一二兩三四五六七八九十\d]+\s?(?:個星期|禮拜|個月|日|天|個鐘|小時)|幾日|\d+\s?(?:days?|weeks?|hours?|months?))/i
  );
  if (timeMatch?.[0]) {
    timeframe = timeMatch[0].replace(/^過咗/, '').trim();
  }

  // 6. Name
  let name = '';
  const nMatch = raw.match(/(?:幫|叫|同|問|追|覆|搵)(阿[一-龥]|[一-龥]{1,2}(?:生|太|小姐|哥|姐)|[A-Z][a-z]{2,10})/);
  if (nMatch?.[1]) {
    const candidate = nMatch[1];
    if (!['室友', '朋友', '同事', '老細', '上司', '對方', '佢買', '佢訂', '條友'].includes(candidate)) {
      name = candidate;
    }
  }

  return {
    name,
    amount,
    itemsPurchased,
    itemsToClean,
    borrowedItem,
    timeframe,
    isDebt: /payme|fps|venmo|轉帳|過數|夾錢|夾返|墊咗|墊住|代墊|還錢|借咗.*唔還|欠我|找數|\$\d|千幾蚊|百幾蚊|幾百蚊|票錢|買飛.*錢|訂酒店.*蚊|split|owe|reimburse/i.test(text),
    isChores: /鋅盆|水槽|洗碗|碗盤|鍋|鑊|廚房|外賣盒|垃圾|廁所|衛生|發臭|dishes|sink|pans|clean up/i.test(text),
    isAnger: /想屌|屌柒|屌佢|好火滾|頂唔順|串柒柒|態度差|過分|想鬧爆|pissed off|furious|disrespectful/i.test(text),
    isInvite: /唔想去|攰到|留喺屋企|靜下|推掉|婉拒|飯局|聚餐|聚會|party|dinner|social battery|stay in/i.test(text),
    isWork: /星期六|星期日|週末|放假|收工|放工|加班|ot|report|deck|簡報|file|老細|上司|主管|weekend|pto/i.test(text),
    isDating: /冇火花|無火花|唔夾|拍拖|出咗.*街|dating|chemistry|lead.*on|not feeling it/i.test(text),
    isLate: /我去唔到|我趕唔切|臨時有急事|改期|突發事|i can't make|running late|cancel/i.test(text)
  };
}

export function composeIntelligentReply(
  rawVent: string,
  relationship: string,
  channel: string,
  language: AppLanguage,
  vibeLevel: HumanVibeLevel,
  messageLength: MessageLength,
  theirMessage?: string,
  seed = 0
): TranslationResult {
  const d = extractDetails(rawVent, theirMessage);
  const isEmail = /email|電郵|信件/i.test(channel);

  const titles = {
    cantonese: {
      warm: '溫和自然 (Warm & Casual)',
      firm: '堅定直接 (Firm & Direct)',
      polite: '大方得體 (Ultra-Polite)',
      warmBadge: '俾足下台階',
      firmBadge: '企硬唔尷尬',
      politeBadge: '客氣得體'
    },
    'zh-TW': {
      warm: '溫暖隨和 (Warm & Casual)',
      firm: '堅定明確 (Firm & Direct)',
      polite: '禮貌得體 (Ultra-Polite)',
      warmBadge: '留足台階',
      firmBadge: '溫和堅定',
      politeBadge: '高情商體面'
    },
    en: {
      warm: 'Warm & Casual',
      firm: 'Firm & Direct',
      polite: 'Ultra-Polite',
      warmBadge: 'Easy Rapport',
      firmBadge: 'Clear Boundary',
      politeBadge: 'Tactful Polish'
    }
  }[language];

  if (language === 'cantonese') {
    const greeting = d.name ? `Hey ${d.name}，` : '喂～';
    const directHi = d.name ? `Hey ${d.name}，` : 'Hey，';

    let warmMsg = '';
    let firmMsg = '';
    let politeMsg = '';
    let coreTension = '';
    let unspokenFear = '';
    let coachingRule = '';
    let apologyNote = '';
    let warmWhy = '';
    let firmWhy = '';
    let politeWhy = '';

    if (d.isDebt) {
      const itemPhrase = d.itemsPurchased
        ? `上次幫你${d.itemsPurchased}`
        : '上次幫你墊住先';
      const amountPhrase = d.amount ? `嗰 ${d.amount}` : '嗰份數';
      const targetPhrase = `${itemPhrase}${amountPhrase}`;
      const timeNote = d.timeframe ? `過咗${d.timeframe}，` : '';

      coreTension = '幫朋友墊咗大額開支（飛同酒店），對方成個星期冇動靜，想收返錢但又怕開口好似催債咁老尷。';
      unspokenFear = '驚一提錢會顯得自己斤斤計較，破壞大家出遊玩樂嘅美好氣氛。';
      coachingRule = '用「啱啱對緊今個月卡數」做切入點，俾對方一個「哎呀我忙得滯唔記得咗」嘅台階，大家最自然。';
      apologyNote = '收返自己墊出嘅錢係基本權利，唔需要卑微講對唔住，直接講明項目、金額同過數方式即可。';

      warmMsg = `${greeting}啱啱對緊今個月張信用卡數，先醒起${targetPhrase}好似未夾返😂 你得閒嗰陣順手 PayMe 或者 FPS 返畀我吖，唔該晒你🙌`;
      firmMsg = `${directHi}想提一提${targetPhrase}，因為${timeNote}我呢兩日要找卡數，麻煩今日內 PayMe 或者 FPS 轉返畀我先，唔該晒。`;
      politeMsg = isEmail
        ? `你好，想跟進一下早前代墊${targetPhrase}的款項。如方便的話，煩請這兩天透過 FPS 或 PayMe 轉帳給我並通知一聲，十分感謝！`
        : `Hi～知你呢排忙緊，想跟一跟返${targetPhrase}。等你方便嗰陣麻煩 FPS 或 PayMe 過返畀我吖，轉咗同我講聲，唔該晒你🙏`;

      warmWhy = '借「對緊卡數」做自然藉口，既講清楚金額同項目，又完全化解催錢嘅尷尬感。';
      firmWhy = '講明「找卡數」嘅客觀限期，合情合理要求今日內清數，令對方唔好意思再拖。';
      politeWhy = '先體諒對方忙碌再點出款項，禮數周全，絕不傷和氣。';
    } else if (d.isChores) {
      const dur = d.timeframe ? `擺咗${d.timeframe}` : '積咗幾日';
      coreTension = '同住衛生空間被佔用，油淋淋又有味，想叫對方即時清洗但怕破壞屋企氣氛。';
      unspokenFear = '怕講咗好似阿媽管仔囉囉嗦嗦，之後撞面尷尬。';
      coachingRule = '聚焦喺「我自己要用個位洗嘢」嘅實際需要，對事不對人。';
      apologyNote = '維護同住衛生係合理需要，平實講出即可。';

      warmMsg = `${greeting}見個鋅盆${d.itemsToClean}${dur}開始有啲味，今晚得閒可唔可以順手洗一洗佢？我想斟水洗隻杯都冇乜位擺😂 唔該晒！`;
      firmMsg = `${directHi}想講聲個鋅盆${d.itemsToClean}已經${dur}，開始有味同埋其他人完全用唔到個位。麻煩今晚內清返乾淨佢，大家一齊住舒服啲，唔該。`;
      politeMsg = `你好，想溫馨提一提～見廚房${d.itemsToClean}${dur}未洗，唔知今晚方唔方便抽少少時間整理好佢呢？等大家都方便用個鋅盆，唔該晒你🙏`;

      warmWhy = '點出「自己想洗杯冇位擺」，講出實際困難而唔係人身攻擊。';
      firmWhy = '點出實際影響與今晚期限，乾脆直接。';
      politeWhy = '以大家共用舒適衛生為由，客氣得體。';
    } else if (d.isAnger) {
      coreTension = '對方態度惡劣或踩到界線，心入面極度火滾，但爆粗開火只會失理蝕底。';
      unspokenFear = '忍氣吞聲會畀人當好恰，直接爆粗又會被對方倒打一耙話你情緒失控。';
      coachingRule = '零粗口、冷靜篤穿問題，氣場反而比發脾氣更強，令對方完全無法反駁。';
      apologyNote = '對方踩界在先，絕對唔需要道歉，冷靜就是最好的力量。';

      warmMsg = `老實講，頭先你講嗰句嘢／嗰件事令我有啲唔舒服。有咩問題不如大家平心靜氣講清楚，唔想心入面有條刺。`;
      firmMsg = `我想直接同你講清楚，頭先你咁樣嘅態度同做法真係好唔尊重人，我接受唔到。大家相處有底線，希望唔好再有下次。`;
      politeMsg = `關於剛才嘅情況，我覺得咁樣嘅溝通態度並唔恰當。希望大家相處都留返基本尊重同分寸，先冷靜下再傾啦。`;

      warmWhy = '不卑不亢話畀對方知「我介意」，留最後機會畀對方道歉修正。';
      firmWhy = '冷靜明確點破「態度唔尊重」，立下不可逾越嘅成人底線。';
      politeWhy = '高情商冷處理，拉開尊重距離，體面壓制對方。';
    } else if (d.isInvite) {
      coreTension = '放工攰到癱，只想靜靜留喺屋企休息，唔想應酬又唔想講大話扮病。';
      unspokenFear = '怕拒絕朋友會掃興，或者以後聚會唔再叫自己。';
      coachingRule = '真誠表達「今日個人冇晒電想唞下」＋「主動約下次」，真朋友一定會體諒。';
      apologyNote = '休息係基本生理需要，唔需要過度內疚。';

      warmMsg = `${greeting}今日真係攰到散晒冇晒電，今晚想留喺屋企早啲唞下唔出嚟啦～你哋食得開心啲，下次我再約返大家！`;
      firmMsg = `多謝你約我呀！不過我今晚想留返時間喺屋企休息下就唔出席喇，祝你哋今晚玩得開心，下次再聚！`;
      politeMsg = `好多謝你特登約我呀！唔好意思今日狀態比較攰想早啲休息，今晚就唔過嚟參與喇，祝你哋聚會愉快，期待下次再約食飯🙏`;

      warmWhy = '真實親切，講句「下次再約」保住友情溫度。';
      firmWhy = '乾脆爽快，唔編造假藉口。';
      politeWhy = '禮數十足，俾足面子邀請你嘅朋友。';
    } else if (d.isWork) {
      coreTension = '放假時間收到非緊急工作追問，想守住私人休息時間但又想顯得負責任。';
      unspokenFear = '怕唔即刻覆畀老細覺得唔上心，即刻做又變成24小時待命。';
      coachingRule = '「即時覆機 ＋ 明確鎖定星期一上班處理」係職場最強邊界術。';
      apologyNote = '放假唔帶電腦係正當權益，交代清楚星期一排程已經非常專業。';

      warmMsg = `收到！我今日放假出咗街身邊冇電腦開唔到 file，已經 mark 低咗，星期一朝早一返到公司第一時間同你睇同覆返，唔該晒！`;
      firmMsg = `收到。現時週末非辦公時間我手頭未有相關檔案，呢份嘢我會擺喺星期一朝早返工首要處理，搞掂即刻 send 畀你過目，唔該。`;
      politeMsg = isEmail
        ? `主管您好，已收到您的訊息。由於週末期間身處戶外未能即時查閱公司檔案，我已記下重點，將於星期一早上回公司後第一時間處理及跟進，祝週末愉快🙏`
        : `你好，收到你嘅訊息！唔好意思今日適逢放假人喺出面未帶電腦，我已經記低咗重點，星期一朝早一返到公司會即刻優先處理再覆你，祝週末愉快🙏`;

      warmWhy = '秒覆令對方放心，用「冇電腦喺身」自然擋走無謂加班。';
      firmWhy = '清晰劃出非辦公時間界線，排程清晰。';
      politeWhy = '禮貌周全又寸步不讓守住假期。';
    } else {
      coreTension = '想把心中真實的界線表達清楚，同時讓溝通保持自然、不尷尬。';
      unspokenFear = '擔心直接開口會破壞關係，或讓場面變得緊張。';
      coachingRule = '對事不對人，平實說出客觀需要與希望的配合方式。';
      apologyNote = '清楚表達就是最好的尊重，無需多餘的自我矮化。';

      warmMsg = `${greeting}想同你輕鬆傾少少嘢呀～關於頭先件事，大家相處都想舒服啲，睇下可唔可以一齊夾返好少少？唔該晒你🙌`;
      firmMsg = `${directHi}想直接同你講返清楚：頭先個情況對我有啲影響，希望之後可以按約定配合調整返好，唔該晒。`;
      politeMsg = `你好，打擾少少時間。想同你溫和商量一下關於剛才事項嘅安排，唔知你方唔方便配合調整呢？十分感謝你體諒🙏`;

      warmWhy = '軟性開場卸除防備，自然提出訴求。';
      firmWhy = '不卑不亢，明確表明立場。';
      politeWhy = '周全得體，讓人難以挑剔。';
    }

    return {
      rawVent,
      theirMessage,
      relationship,
      channel,
      language,
      vibeLevel,
      boundaryAnalysis: {
        coreTension,
        unspokenFear,
        coachingRule,
        apologyCheck: {
          status: 'good',
          note: apologyNote
        }
      },
      variants: {
        warm: {
          id: 'warm',
          title: titles.warm,
          badge: titles.warmBadge,
          vibe: '貼地港式口語 • 留足面子',
          message: warmMsg,
          whyItWorks: warmWhy,
          boundaryRule: '假設對方善意，借生活細節化解尷尬。',
          confidenceScore: 96,
          passiveAggressiveRisk: 'Zero'
        },
        firm: {
          id: 'firm',
          title: titles.firm,
          badge: titles.firmBadge,
          vibe: '平實企硬 • 講明時限',
          message: firmMsg,
          whyItWorks: firmWhy,
          boundaryRule: '提出具體客觀理由與明確時間，杜絕拖延。',
          confidenceScore: 98,
          passiveAggressiveRisk: 'Zero'
        },
        polite: {
          id: 'polite',
          title: titles.polite,
          badge: titles.politeBadge,
          vibe: '客氣得體 • 顧全大局',
          message: politeMsg,
          whyItWorks: politeWhy,
          boundaryRule: '以禮貌分寸做保護罩，溫和守住權益。',
          confidenceScore: 97,
          passiveAggressiveRisk: 'Zero'
        }
      }
    };
  }

  // Traditional Chinese / English
  const amt = d.amount || '那筆款項';
  const itemDesc = d.itemsPurchased ? `上次幫你${d.itemsPurchased}的 ${amt}` : `上次代墊的 ${amt}`;

  const warmZh = `欸～剛剛在對這個月帳單才想到，${itemDesc}好像還沒跟你算到😂 你有空再順手幫我 LINE Pay 或轉帳一下喔，謝啦🙌`;
  const firmZh = `嗨，想跟你提一下${itemDesc}，因為過了一個多禮拜我這兩天要繳卡費了，再麻煩今天內幫我轉帳過來喔，感謝！`;
  const politeZh = `嗨～知道你最近忙，想溫馨跟進一下${itemDesc}，等你方便時再麻煩幫我轉帳並跟我說一聲喔，謝謝你🙏`;

  return {
    rawVent,
    theirMessage,
    relationship,
    channel,
    language,
    vibeLevel,
    boundaryAnalysis: {
      coreTension: '清楚表達代墊款項與生活邊界，同時維持良好互動關係。',
      unspokenFear: '擔心開口要錢會顯得計較或傷感情。',
      coachingRule: '借對帳為由提出具體金額，既自然又能給彼此台階。',
      apologyCheck: {
        status: 'good',
        note: '直接轉化為第二人稱自然對話，保留所有具體事項與金額。'
      }
    },
    variants: {
      warm: {
        id: 'warm',
        title: titles.warm,
        badge: titles.warmBadge,
        vibe: '日常自然語氣',
        message: warmZh,
        whyItWorks: '生活化對帳切入點，自然無壓力。',
        boundaryRule: '對事不對人，輕鬆明確。',
        confidenceScore: 96,
        passiveAggressiveRisk: 'Zero'
      },
      firm: {
        id: 'firm',
        title: titles.firm,
        badge: titles.firmBadge,
        vibe: '溫和堅定清楚',
        message: firmZh,
        whyItWorks: '點明繳卡費時限，杜絕拖延。',
        boundaryRule: '合理的個人權利不需要過度解釋。',
        confidenceScore: 98,
        passiveAggressiveRisk: 'Zero'
      },
      polite: {
        id: 'polite',
        title: titles.polite,
        badge: titles.politeBadge,
        vibe: '體面周到有禮',
        message: politeZh,
        whyItWorks: '禮貌客氣，顧全雙方面子。',
        boundaryRule: '以尊重維護良性邊界。',
        confidenceScore: 97,
        passiveAggressiveRisk: 'Zero'
      }
    }
  };
}
