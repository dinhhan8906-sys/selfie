import React, { useState } from 'react';
import { X, Calendar, Trash2, Clock, Download } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export interface HistoryItem {
  id: string;
  url: string;
  timestamp: number;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  historyItems: HistoryItem[];
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  historyItems,
  onDelete,
  onClear
}) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'month' | 'week' | 'day'>('all');

  if (!isOpen) return null;

  const filteredItems = historyItems.filter(item => {
    const now = Date.now();
    const diff = now - item.timestamp;
    
    if (filter === 'day') return diff <= 24 * 60 * 60 * 1000;
    if (filter === 'week') return diff <= 7 * 24 * 60 * 60 * 1000;
    if (filter === 'month') return diff <= 30 * 24 * 60 * 60 * 1000;
    return true;
  });

  // Sort by newest first
  const sortedItems = [...filteredItems].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white z-10">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            {t('history')}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-2">
          {[
            { id: 'all', label: t('filterAll') },
            { id: 'month', label: t('filterMonth') },
            { id: 'week', label: t('filterWeek') },
            { id: 'day', label: t('filterDay') },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === f.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {sortedItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {sortedItems.map((item) => (
                <div key={item.id} className="group relative aspect-[3/4] rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
                  <img 
                    src={item.url} 
                    alt="History item" 
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                    <div className="text-white text-xs mb-2 font-medium">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <a 
                        href={item.url} 
                        download={`history-${item.timestamp}.jpg`}
                        className="flex-1 bg-white/20 hover:bg-white/40 text-white text-xs py-1.5 rounded text-center backdrop-blur-sm transition-colors flex items-center justify-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                      </a>
                      <button 
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded backdrop-blur-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
              <Clock className="w-12 h-12 mb-3 text-slate-300" />
              <p>{t('noHistory')}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center">
           <button 
            onClick={onClear}
            className="text-red-500 text-sm font-medium hover:text-red-600 flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            {t('clearHistory')}
          </button>
          <div className="text-xs text-slate-400">
            {sortedItems.length} items
          </div>
        </div>
      </div>
    </div>
  );
};
