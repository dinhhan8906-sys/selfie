import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Accessibility,
  Footprints,
  User,
  Zap
} from 'lucide-react';

interface ControlPanelProps {
  background: string;
  setBackground: (bg: string) => void;
  customBackground: string;
  setCustomBackground: (bg: string) => void;
  pose: string;
  setPose: (pose: string) => void;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  background,
  setBackground,
  customBackground,
  setCustomBackground,
  pose,
  setPose,
  aspectRatio,
  setAspectRatio,
}) => {
  const { t } = useLanguage();

  const backgrounds = [
    { id: 'original', label: t('bgOriginal'), emoji: '🖼️' },
    { id: 'paris', label: t('bgParis'), emoji: '🗼' },
    { id: 'tokyo', label: t('bgTokyo'), emoji: '⛩️' },
    { id: 'newyork', label: t('bgNewYork'), emoji: '🗽' },
    { id: 'london', label: t('bgLondon'), emoji: '🎡' },
    { id: 'santorini', label: t('bgSantorini'), emoji: '🏛️' },
    { id: 'beach', label: t('bgBeach'), emoji: '🏖️' },
    { id: 'cafe', label: t('bgCafe'), emoji: '☕' },
    { id: 'studio', label: t('bgStudio'), emoji: '📸' },
    { id: 'white', label: t('bgWhite'), emoji: '⬜' },
    { id: 'cyberpunk', label: t('bgCyberpunk'), emoji: '🌃' },
    { id: 'space', label: t('bgSpace'), emoji: '🌌' },
    { id: 'forest', label: t('bgForest'), emoji: '🌲' },
    { id: 'desert', label: t('bgDesert'), emoji: '🐪' },
    { id: 'snow', label: t('bgSnow'), emoji: '🏔️' },
    { id: 'castle', label: t('bgCastle'), emoji: '🏰' },
    { id: 'underwater', label: t('bgUnderwater'), emoji: '🐠' },
    { id: 'mars', label: t('bgMars'), emoji: '🪐' },
    { id: 'sunset', label: t('bgSunset'), emoji: '🌇' },
    { id: 'neon', label: t('bgNeon'), emoji: '🚥' },
    { id: 'library', label: t('bgLibrary'), emoji: '📚' },
    { id: 'garden', label: t('bgGarden'), emoji: '🎋' },
    { id: 'ruins', label: t('bgRuins'), emoji: '🗿' },
    { id: 'stadium', label: t('bgStadium'), emoji: '🏟️' },
    { id: 'concert', label: t('bgConcert'), emoji: '🎸' },
    { id: 'office', label: t('bgOffice'), emoji: '🏢' },
    { id: 'mansion', label: t('bgMansion'), emoji: '🏡' },
    { id: 'train', label: t('bgTrain'), emoji: '🚂' },
    { id: 'rooftop', label: t('bgRooftop'), emoji: '🏙️' },
    { id: 'artgallery', label: t('bgArtGallery'), emoji: '🖼️' },
    { id: 'custom', label: t('bgCustom'), emoji: '✨' },
  ];

  const poses = [
    { id: 'standing', label: t('poseStanding'), icon: Accessibility },
    { id: 'catwalk', label: t('poseCatwalk'), icon: Footprints },
    { id: 'sitting', label: t('poseSitting'), icon: User },
    { id: 'dynamic', label: t('poseDynamic'), icon: Zap },
  ];

  const aspectRatios = [
    { id: '9:16', label: '9:16', desc: 'TikTok/Reels' },
    { id: '1:1', label: '1:1', desc: 'Instagram' },
    { id: '16:9', label: '16:9', desc: 'YouTube/FB' },
    { id: '4:3', label: '4:3', desc: 'Standard' },
    { id: '3:4', label: '3:4', desc: 'Portrait' },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
      <h3 className="text-lg font-semibold text-slate-900">{t('settings')}</h3>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 block">{t('background')}</label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-[280px] overflow-y-auto pr-2">
          {backgrounds.map((bg) => {
            const isSelected = background === bg.id;
            return (
              <button
                key={bg.id}
                onClick={() => setBackground(bg.id)}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <span className="text-2xl">{bg.emoji}</span>
                <span className="text-[10px] font-medium text-center leading-tight">{bg.label}</span>
              </button>
            );
          })}
        </div>
        {background === 'custom' && (
          <div className="mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <input
              type="text"
              value={customBackground}
              onChange={(e) => setCustomBackground(e.target.value)}
              placeholder={t('customBgPlaceholder')}
              className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
            />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 block">{t('pose')}</label>
        <div className="grid grid-cols-2 gap-3">
          {poses.map((p) => {
            const Icon = p.icon;
            const isSelected = pose === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPose(p.id)}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <Icon className={`w-5 h-5 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`} />
                <span className="text-xs font-medium text-center leading-tight">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 block">{t('aspectRatio')}</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {aspectRatios.map((ratio) => (
            <button
              key={ratio.id}
              onClick={() => setAspectRatio(ratio.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border transition-all ${
                aspectRatio === ratio.id
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <span className="text-sm font-bold">{ratio.label}</span>
              <span className="text-[10px] text-slate-500">{ratio.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
