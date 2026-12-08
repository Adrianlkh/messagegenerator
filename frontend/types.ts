export type ToneCategory = 'warm' | 'firm' | 'polite';
export type AppLanguage = 'en' | 'cantonese' | 'zh-TW';
export type HumanVibeLevel = 'super-casual' | 'balanced' | 'tactful';
export type MessageLength = 'short' | 'medium';

export interface ToneVariant {
  id: ToneCategory;
  title: string;
  badge: string;
  vibe: string;
  message: string;
  whyItWorks: string;
  boundaryRule: string;
  confidenceScore: number;
  passiveAggressiveRisk: 'None' | 'Very Low' | 'Zero';
}

export interface BoundaryAnalysis {
  coreTension: string;
  unspokenFear: string;
  coachingRule: string;
  apologyCheck: {
    status: 'good' | 'warning';
    note: string;
  };
}

export interface TranslationResult {
  rawVent: string;
  theirMessage?: string;
  relationship: string;
  channel: string;
  language: AppLanguage;
  vibeLevel: HumanVibeLevel;
  boundaryAnalysis: BoundaryAnalysis;
  variants: {
    warm: ToneVariant;
    firm: ToneVariant;
    polite: ToneVariant;
  };
}

export interface SavedMessage {
  id: string;
  timestamp: number;
  rawVent: string;
  recipient: string;
  selectedTone: string;
  chosenText: string;
  language?: AppLanguage;
}

export interface PresetScenario {
  id: string;
  title: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
  icon: string;
  relationship: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
  channel: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
  theirMessage?: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
  rawVent: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
  subtext: {
    en: string;
    cantonese: string;
    'zh-TW': string;
  };
}
