import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ControlPanel } from './components/ControlPanel';
import { ResultGallery } from './components/ResultGallery';
import { HistoryModal, HistoryItem } from './components/HistoryModal';
import { extractClothing, virtualTryOn } from './services/geminiService';
import { compressImage } from './utils/imageUtils';
import { Wand2, Sparkles, AlertCircle, Settings, Shirt, Clock } from 'lucide-react';
import { useLanguage } from './contexts/LanguageContext';

export default function App() {
  const { t, language, setLanguage } = useLanguage();

  const [clothingImage, setClothingImage] = useState<File | null>(null);
  const [clothingPreview, setClothingPreview] = useState<string | null>(null);
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [modelPreview, setModelPreview] = useState<string | null>(null);
  const [accessoryImages, setAccessoryImages] = useState<File[]>([]);
  const [accessoryPreviews, setAccessoryPreviews] = useState<string[]>([]);

  const [background, setBackground] = useState('original');
  const [customBackground, setCustomBackground] = useState('');
  const [pose, setPose] = useState('standing');
  const [aspectRatio, setAspectRatio] = useState('9:16');

  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // History State
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('tryon_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load history", e);
      return [];
    }
  });
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('tryon_history', JSON.stringify(historyItems));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  }, [historyItems]);

  const backgroundMap: Record<string, string> = {
    original: 'giữ nguyên bối cảnh gốc của người mẫu ở Ảnh 2',
    paris: 'đường phố Paris',
    studio: 'studio chụp ảnh chuyên nghiệp',
    beach: 'bãi biển nhiệt đới',
    cafe: 'quán cà phê vintage',
    white: 'nền trắng trơn',
    tokyo: 'đường phố Tokyo, Nhật Bản',
    newyork: 'Quảng trường Thời Đại, New York',
    london: 'Tháp đồng hồ Big Ben, London',
    santorini: 'Đảo Santorini, Hy Lạp',
    cyberpunk: 'thành phố Cyberpunk tương lai',
    space: 'ngoài vũ trụ bao la',
    forest: 'rừng nhiệt đới huyền bí',
    desert: 'sa mạc Sahara',
    snow: 'đỉnh núi tuyết',
    castle: 'lâu đài cổ kính thời trung cổ',
    underwater: 'dưới đáy đại dương',
    mars: 'bề mặt sao Hỏa',
    sunset: 'đại lộ lúc hoàng hôn',
    neon: 'con hẻm ngập tràn ánh đèn neon',
    library: 'thư viện khổng lồ cổ kính',
    garden: 'vườn thiền Nhật Bản',
    ruins: 'tàn tích cổ đại',
    stadium: 'sân vận động bóng đá đông đúc',
    concert: 'buổi hòa nhạc rock sôi động',
    office: 'văn phòng làm việc hiện đại',
    mansion: 'biệt thự sang trọng',
    train: 'toa tàu hỏa cổ điển',
    rooftop: 'sân thượng tòa nhà chọc trời',
    artgallery: 'phòng trưng bày nghệ thuật đương đại'
  };

  const poseMap: Record<string, string> = {
    standing: 'đứng thẳng tự nhiên',
    catwalk: 'đang bước đi trên sàn catwalk',
    sitting: 'ngồi trên ghế',
    dynamic: 'tạo dáng năng động'
  };

  const handleClothingImageSelected = (file: File | null) => {
    setClothingImage(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setClothingPreview(url);
    } else {
      setClothingPreview(null);
    }
  };

  const handleModelImageSelected = (file: File | null) => {
    setModelImage(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setModelPreview(url);
    } else {
      setModelPreview(null);
    }
  };

  const handleAccessoryImagesSelected = (files: File[]) => {
    setAccessoryImages(files);
    // Revoke old URLs to avoid memory leaks
    accessoryPreviews.forEach(url => URL.revokeObjectURL(url));
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setAccessoryPreviews(newPreviews);
  };

  const handleGenerate = async () => {
    if (!modelImage) {
      setError(t('errorModelImage'));
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      setLoadingMessage(t('compressing'));
      const modelBase64 = await compressImage(modelImage);
      
      let extractedClothingBase64: string | null = null;
      if (clothingImage) {
        const clothingBase64 = await compressImage(clothingImage);
        setLoadingMessage(t('extracting'));
        extractedClothingBase64 = await extractClothing(clothingBase64);
      }

      const accessoryBase64s = await Promise.all(
        accessoryImages.map(img => compressImage(img))
      );

      setLoadingMessage(t('generating'));
      const finalBackground = background === 'custom' ? customBackground : backgroundMap[background];
      const finalImage = await virtualTryOn(
        extractedClothingBase64,
        modelBase64,
        finalBackground,
        poseMap[pose],
        aspectRatio,
        accessoryBase64s
      );

      setResults([finalImage]);

      // Save to history
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        url: finalImage,
        timestamp: Date.now()
      };
      setHistoryItems(prev => [newHistoryItem, ...prev]);

    } catch (err: any) {
      console.error(err);
      setError(err.message || t('errorGeneration'));
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      setHistoryItems([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 bg-gradient-to-br from-violet-400 via-fuchsia-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-[0_8px_15px_rgba(217,70,239,0.3),inset_0_4px_6px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(0,0,0,0.1)] transform hover:-translate-y-0.5 hover:scale-105 transition-all duration-300">
              <Shirt className="w-5 h-5 text-white drop-shadow-md" />
              <Sparkles className="w-3 h-3 text-white absolute top-2 right-2 animate-pulse drop-shadow-md" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {t('appTitle')}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              {t('poweredBy')}
            </span>
            
            {/* Settings Dropdown */}
            <div className="relative group">
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors focus:outline-none">
                <Settings className="w-5 h-5" />
              </button>
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="p-2 space-y-1">
                  {/* Language Section */}
                  <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('language')}
                  </div>
                  <button
                    onClick={() => setLanguage('vi')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${language === 'vi' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    Tiếng Việt
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${language === 'en' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    English
                  </button>

                  <div className="h-px bg-slate-100 my-2"></div>

                  {/* History Section */}
                  <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t('history')}
                  </div>
                  <button
                    onClick={() => setIsHistoryOpen(true)}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-slate-400" />
                    {t('viewHistory')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs & Controls */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Upload Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">1</span>
                {t('uploadImages')}
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <ImageUploader
                  label={t('targetModel')}
                  onImageSelected={handleModelImageSelected}
                  previewUrl={modelPreview}
                />
                <ImageUploader
                  label={t('originalClothing')}
                  onImageSelected={handleClothingImageSelected}
                  previewUrl={clothingPreview}
                />
              </div>

              {/* Accessories Upload */}
              <div className="pt-2 border-t border-slate-100">
                <ImageUploader
                  label={t('accessories')}
                  onImagesSelected={handleAccessoryImagesSelected}
                  previewUrls={accessoryPreviews}
                  multiple={true}
                  maxFiles={5}
                />
              </div>
            </div>

            {/* Settings Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">2</span>
                {t('configureTryOn')}
              </h2>
              <ControlPanel
                background={background}
                setBackground={setBackground}
                customBackground={customBackground}
                setCustomBackground={setCustomBackground}
                pose={pose}
                setPose={setPose}
                aspectRatio={aspectRatio}
                setAspectRatio={setAspectRatio}
              />
            </div>

            {/* Action Section */}
            <div className="flex flex-col gap-4">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
              
              <button
                onClick={handleGenerate}
                disabled={isLoading || !modelImage}
                className={`w-full py-4 px-6 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-lg ${
                  isLoading || !modelImage
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200 hover:-translate-y-0.5 active:translate-y-0'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                    {t('processing')}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-6 h-6" />
                    {t('generateTryOn')}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 h-[800px]">
            <ResultGallery
              results={results}
              isLoading={isLoading}
              loadingMessage={loadingMessage}
            />
          </div>

        </div>
      </main>

      {/* History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyItems={historyItems}
        onDelete={handleDeleteHistoryItem}
        onClear={handleClearHistory}
      />
    </div>
  );
}
