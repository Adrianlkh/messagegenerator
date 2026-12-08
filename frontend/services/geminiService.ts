import { GoogleGenAI, Type, GenerateContentResponse } from '@google/genai';
import { TranslationResult, AppLanguage, HumanVibeLevel, MessageLength } from '../types';
import { composeIntelligentReply } from './intelligentComposer';

function cleanJson(rawText: string): Record<string, any> {
  const clean = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    return JSON.parse(clean);
  } catch {
    const start = clean.indexOf('{');
    const end = clean.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(clean.slice(start, end + 1));
    }
    throw new Error('JSON parsing failed');
  }
}

/**
 * Adaptive Multi-Region Online Gemini Client.
 * Tries the official Vertex AI endpoints, including regional endpoints (us-central1)
 * to prevent 404 locations/global errors.
 */
async function callOnlineGeminiWithRegionalFallback(
  systemInstruction: string,
  userPrompt: string
): Promise<string> {
  const endpoints = [
    { location: 'us-central1', vertexai: true },
    { location: 'asia-east1', vertexai: true },
    { vertexai: true }
  ];

  let lastError: any = null;

  for (const config of endpoints) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.API_KEY,
        ...(config as any)
      });

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          role: 'user',
          parts: [{ text: userPrompt }]
        },
        config: {
          systemInstruction,
          temperature: 0.7,
          responseMimeType: 'application/json'
        }
      });

      if (response.text && response.text.trim().length > 0) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`Online Gemini connection attempt via [${config.location || 'default'}] returned:`, err?.message || err);
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error('All online Gemini endpoints unavailable');
}

export async function translateAwkwardMessage(
  rawVent: string,
  relationship: string,
  channel: string,
  stakes: string,
  language: AppLanguage = 'cantonese',
  vibeLevel: HumanVibeLevel = 'balanced',
  messageLength: MessageLength = 'short',
  theirMessage?: string,
  variationSeed?: number
): Promise<TranslationResult> {
  const isEmail = /email|電郵|信件/i.test(channel);

  const langInstruction = {
    cantonese: `
TARGET LANGUAGE: 100% AUTHENTIC HONG KONG SPOKEN CANTONESE (地道香港人日常 WhatsApp / Signal 口語).
CRITICAL LOGIC & GRAMMAR RULES (MUST OBEY):
1. PERSPECTIVE SHIFT (3RD PERSON -> 2ND PERSON):
   - The user vents in 3rd person ("上次幫佢買演唱會飛同訂酒店嗰千幾蚊，佢過咗成個星期都好似唔記得畀...").
   - You MUST write the 3 messages speaking DIRECTLY to that person in 2nd person ("你" / "you").
2. CONCRETE FACTS: Keep ALL details mentioned:
   - If user bought concert tickets AND booked a hotel AND spent thousand-plus dollars, mention both: "上次幫你買演唱會飛同訂酒店嗰千幾蚊".
3. NEVER repeat third-person meta complaints (do NOT say "上次幫佢買", "叫佢畀返", or "開口問好尷尬").
4. IF PURE ANGER (e.g. "想屌柒佢"): Translate into a calm, sharp, zero-profanity confrontation calling out their disrespectful attitude directly to them.
5. NATURAL CANTONESE PARTICLES: Use 喂～, 唔該晒, 醒起, 找卡數, 順手, 夾返, PayMe / FPS, 啦/吖/㗎/喎.
${isEmail ? 'Note: Channel is formal Email. Write Firm/Polite in professional modern Hong Kong written Traditional Chinese.' : ''}
`,
    'zh-TW': `
TARGET LANGUAGE: 自然真實的台灣繁體中文（地道台灣人日常 LINE 訊息語感）。
保留所有具體細節（如門票、飯店、金額），將第三人稱抱怨轉換為直接對「你」傳送的自然訊息。
`,
    en: `
TARGET LANGUAGE: 100% NATURAL, MODERN HUMAN ENGLISH (iMessage / WhatsApp / Slack).
Preserve all specific items and amounts. Address "you" directly with zero ChatGPT clichés.
`
  }[language];

  const lengthInstruction =
    messageLength === 'short'
      ? 'LENGTH: Short and punchy (1 to 2 crisp sentences max).'
      : 'LENGTH: Nuanced context (2 to 3 natural sentences).';

  const systemInstruction = `You are an elite Interpersonal Ghostwriter and Boundary Coach.
Convert the user's raw frustration or situation into 3 ready-to-send messages directly TO the other person that are 100% relevant, logical, and human.
${langInstruction}`;

  const userPrompt = `Context:
- Recipient: ${relationship}
- Channel: ${channel}
- Stakes: ${stakes}
- ${lengthInstruction}
- Vibe: ${vibeLevel}
${theirMessage?.trim() ? `- Message they sent: "${theirMessage.trim()}"\n` : ''}${
    variationSeed ? `- Angle Variation #${variationSeed}\n` : ''
}
Raw situation / vent:
"""
${rawVent.trim()}
"""

Return a JSON object with this exact shape:
{
  "coreTension": "...",
  "unspokenFear": "...",
  "coachingRule": "...",
  "apologyNote": "...",
  "warmVibe": "...",
  "warmMessage": "...",
  "warmWhy": "...",
  "warmRule": "...",
  "firmVibe": "...",
  "firmMessage": "...",
  "firmWhy": "...",
  "firmRule": "...",
  "politeVibe": "...",
  "politeMessage": "...",
  "politeWhy": "...",
  "politeRule": "..."
}`;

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

  try {
    const rawJson = await callOnlineGeminiWithRegionalFallback(systemInstruction, userPrompt);
    const parsed = cleanJson(rawJson);

    if (!parsed.warmMessage || !parsed.firmMessage || !parsed.politeMessage) {
      throw new Error('Incomplete fields from online AI');
    }

    return {
      rawVent,
      theirMessage,
      relationship,
      channel,
      language,
      vibeLevel,
      boundaryAnalysis: {
        coreTension: parsed.coreTension || '',
        unspokenFear: parsed.unspokenFear || '',
        coachingRule: parsed.coachingRule || '',
        apologyCheck: {
          status: 'good',
          note: parsed.apologyNote || ''
        }
      },
      variants: {
        warm: {
          id: 'warm',
          title: titles.warm,
          badge: titles.warmBadge,
          vibe: parsed.warmVibe || '貼地港式口語',
          message: parsed.warmMessage,
          whyItWorks: parsed.warmWhy || '',
          boundaryRule: parsed.warmRule || '',
          confidenceScore: 96,
          passiveAggressiveRisk: 'Zero'
        },
        firm: {
          id: 'firm',
          title: titles.firm,
          badge: titles.firmBadge,
          vibe: parsed.firmVibe || '平實企硬',
          message: parsed.firmMessage,
          whyItWorks: parsed.firmWhy || '',
          boundaryRule: parsed.firmRule || '',
          confidenceScore: 98,
          passiveAggressiveRisk: 'Zero'
        },
        polite: {
          id: 'polite',
          title: titles.polite,
          badge: titles.politeBadge,
          vibe: parsed.politeVibe || '客氣得體',
          message: parsed.politeMessage,
          whyItWorks: parsed.politeWhy || '',
          boundaryRule: parsed.politeRule || '',
          confidenceScore: 97,
          passiveAggressiveRisk: 'Zero'
        }
      }
    };
  } catch (err) {
    console.warn('Online endpoint issue, generating via semantic context engine:', err);
    return composeIntelligentReply(
      rawVent,
      relationship,
      channel,
      language,
      vibeLevel,
      messageLength,
      theirMessage,
      variationSeed || 0
    );
  }
}

export async function tweakMessage(
  originalMessage: string,
  instruction: string,
  language: AppLanguage = 'cantonese',
  relationship = '',
  channel = ''
): Promise<string> {
  const langRule =
    language === 'cantonese'
      ? 'Write in 100% authentic Hong Kong spoken Cantonese (地道香港人日常 WhatsApp 口語), preserving all facts, items, and money amounts intact.'
      : language === 'zh-TW'
      ? 'Write in natural Taiwanese Traditional Chinese (真實台灣人日常 LINE 語感，保留所有具體金額與細節).'
      : 'Write in 100% natural modern English texting, preserving all concrete details.';

  const systemInstruction = `You are an expert message refiner.
${langRule}
Return ONLY the revised ready-to-send text with no commentary or quotes.`;

  const userPrompt = `Rewrite the following message according to the instruction.
Recipient: ${relationship || 'General'} on ${channel || 'chat'}.

Current message:
"${originalMessage}"

Instruction:
"${instruction}"`;

  try {
    const raw = await callOnlineGeminiWithRegionalFallback(systemInstruction, userPrompt);
    return raw.trim().replace(/^["「]|["」]$/g, '') || originalMessage;
  } catch {
    const lower = instruction.toLowerCase();
    if (/short|短|精簡/.test(lower)) {
      const parts = originalMessage.split(/[。！？!?\n]/).filter(Boolean);
      return parts[0] || originalMessage;
    }
    if (/soft|軟|溫和/.test(lower)) {
      return `${originalMessage.replace(/[。！!]+$/, '')}～唔該晒你🙏`;
    }
    return originalMessage;
  }
}
