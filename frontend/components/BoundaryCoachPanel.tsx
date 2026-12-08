import React from 'react';
import { BoundaryAnalysis, AppLanguage } from '../types';

interface BoundaryCoachPanelProps {
  analysis: BoundaryAnalysis;
  language?: AppLanguage;
}

export const BoundaryCoachPanel: React.FC<BoundaryCoachPanelProps> = ({ analysis, language = 'en' }) => {
  const labels = {
    cantonese: {
      kicker: '溝通拆解筆記',
      tension: '卡住嘅位',
      fear: '點解難開口',
      rule: '拿捏分寸重點',
      apologyAudit: '語氣提醒：'
    },
    'zh-TW': {
      kicker: '溝通拆解筆記',
      tension: '核心矛盾',
      fear: '猶豫的原因',
      rule: '拿捏分寸原則',
      apologyAudit: '語氣提醒：'
    },
    en: {
      kicker: 'Situation Read',
      tension: 'The friction',
      fear: 'Why you hesitated',
      rule: ' Principle to hold',
      apologyAudit: 'Tone check:'
    }
  }[language];

  return (
    <section className="bg-[#EFECE6] border border-stone-300/70 rounded-xl p-5 sm:p-6">
      <div className="flex items-baseline justify-between border-b border-stone-300/60 pb-3 mb-4">
        <h3 className="text-xs font-mono uppercase tracking-widest text-stone-600">
          {labels.kicker}
        </h3>
        <p className="text-xs text-stone-600">
          <span className="font-medium text-stone-800">{labels.apologyAudit}</span>
          {analysis.apologyCheck.note}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <span className="block text-[11px] font-medium text-stone-500 mb-1">
            {labels.tension}
          </span>
          <p className="text-sm text-stone-800 leading-relaxed">
            {analysis.coreTension}
          </p>
        </div>

        <div className="md:border-l md:border-stone-300/60 md:pl-5">
          <span className="block text-[11px] font-medium text-stone-500 mb-1">
            {labels.fear}
          </span>
          <p className="text-sm text-stone-800 leading-relaxed">
            {analysis.unspokenFear}
          </p>
        </div>

        <div className="md:border-l md:border-stone-300/60 md:pl-5">
          <span className="block text-[11px] font-medium text-stone-500 mb-1">
            {labels.rule}
          </span>
          <p className="text-sm font-medium text-stone-900 leading-relaxed">
            {analysis.coachingRule}
          </p>
        </div>
      </div>
    </section>
  );
};
