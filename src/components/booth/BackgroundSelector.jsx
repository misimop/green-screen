import React from 'react';
import { Check, Sparkles, Video } from 'lucide-react';
import { motion } from 'framer-motion';
import { getBackgrounds } from './backgrounds-config';
import { translations } from '../translations';

export default function BackgroundSelector({ selectedBackground, onSelect, disabled, language = 'nl' }) {
  const BACKGROUNDS = getBackgrounds();
  const t = translations[language];

  return (
    <div className="w-full py-6 px-8">
      <div className="flex items-center gap-3 mb-6">
        <Sparkles className="w-6 h-6 text-[#831f82]" />
        <h2 className="text-2xl font-bold text-white">{t.selectBackground}</h2>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        {BACKGROUNDS.map((bg) => (
          <motion.button
            key={bg.id}
            whileHover={{ scale: disabled ? 1 : 1.05 }}
            whileTap={{ scale: disabled ? 1 : 0.95 }}
            onClick={() => !disabled && onSelect(bg.url, bg)}
            disabled={disabled}
            className={`relative aspect-video rounded-xl overflow-hidden border-4 transition-all ${
              selectedBackground === bg.url
                ? 'border-[#831f82] shadow-lg shadow-[#831f82]/50'
                : 'border-gray-700 hover:border-[#8b6faf]'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {bg.thumbnail ? (
              <img
                src={bg.thumbnail}
                alt={bg.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                <span className="text-6xl">{bg.icon}</span>
              </div>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
              <div className="flex items-center gap-2">
                {bg.type === 'video' && (
                  <Video className="w-4 h-4 text-white" />
                )}
                <span className="text-white font-semibold text-sm">
                  {bg.id === 'none' ? t.noBackground : bg.name}
                </span>
              </div>
            </div>

            {selectedBackground === bg.url && (
              <div className="absolute top-3 right-3 bg-[#831f82] rounded-full p-2">
                <Check className="w-5 h-5 text-white" />
              </div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}