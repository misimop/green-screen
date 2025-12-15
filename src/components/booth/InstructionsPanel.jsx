import React from 'react';
import { Video, MousePointer, Clock, Mic, Play, Info } from 'lucide-react';
import { translations } from '../translations';

export default function InstructionsPanel({ language = 'nl' }) {
  const t = translations[language];

  const instructions = [
    { text: t.instruction1, icon: Video },
    { text: t.instruction2, icon: MousePointer },
    { text: t.instruction3, icon: Clock },
    { text: t.instruction4, icon: Mic },
    { text: t.instruction5, icon: Play },
    { text: t.instruction6, icon: Info }
  ];

  return (
    <div className="absolute left-8 top-1/2 -translate-y-1/2 max-w-md z-10">
      <div className="bg-gradient-to-br from-[#831f82]/90 to-[#8b6faf]/90 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/10">
        <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
          <Info className="w-8 h-8" />
          {t.instructionTitle}
        </h2>
        
        <div className="space-y-4">
          {instructions.map((instruction, index) => {
            const Icon = instruction.icon;
            return (
              <div key={index} className="flex items-start gap-4 text-white">
                <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-lg leading-relaxed pt-1.5">{instruction.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}