import React, { useState } from 'react';
import { Download, Image as ImageIcon, Settings2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ResultGalleryProps {
  results: string[];
  isLoading: boolean;
  loadingMessage: string;
}

export const ResultGallery: React.FC<ResultGalleryProps> = ({ results, isLoading, loadingMessage }) => {
  const { t } = useLanguage();
  const [resolution, setResolution] = useState<'2k' | '4k' | '8k'>('2k');

  const handleDownload = async (url: string) => {
    try {
      // Create an image element
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Determine target dimensions
      let targetWidth = 2048; // 2K
      if (resolution === '4k') targetWidth = 3840;
      if (resolution === '8k') targetWidth = 7680;

      // Calculate height maintaining aspect ratio
      const aspectRatio = img.height / img.width;
      const targetHeight = Math.round(targetWidth * aspectRatio);

      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
          // High quality scaling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
          
          // Download
          const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `try-on-${resolution}-${Date.now()}.jpg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Error downloading image:", error);
      // Fallback to direct download if canvas fails
      const a = document.createElement('a');
      a.href = url;
      a.download = `try-on-original-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-indigo-500" />
          {t('generatedResults')}
        </h2>
        <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          {results.length} {t('items')}
        </span>
      </div>

      {/* Download Settings Section */}
      <div className="px-6 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Settings2 className="w-4 h-4 text-slate-500" />
          {t('saveDownload')}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500">{t('resolution')}:</label>
          <select 
            value={resolution} 
            onChange={(e) => setResolution(e.target.value as any)}
            className="text-sm bg-white border border-slate-200 rounded-lg py-1 px-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="2k">{t('res2k')}</option>
            <option value="4k">{t('res4k')}</option>
            <option value="8k">{t('res8k')}</option>
          </select>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 min-h-[400px]">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-lg font-medium text-slate-700">{loadingMessage}</p>
            <p className="text-sm text-slate-400 mt-2">This may take up to 10 seconds...</p>
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {results.map((url, index) => (
              <div key={index} className="group relative rounded-2xl overflow-hidden shadow-sm bg-white border border-slate-200 aspect-[3/4]">
                <img
                  src={url}
                  alt={`Generated Try-On ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                  <button
                    onClick={() => handleDownload(url)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-full font-medium shadow-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300"
                  >
                    <Download className="w-4 h-4" />
                    {t('download')} ({resolution.toUpperCase()})
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[400px] border-2 border-dashed border-slate-200 rounded-2xl">
            <ImageIcon className="w-12 h-12 mb-4 text-slate-300" />
            <p className="text-base font-medium">{t('noResultsYet')}</p>
            <p className="text-sm mt-1">{t('uploadAndClick')}</p>
          </div>
        )}
      </div>
    </div>
  );
};
