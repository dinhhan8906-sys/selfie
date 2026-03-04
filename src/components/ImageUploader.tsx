import React, { useState, useRef } from 'react';
import { UploadCloud, X, Plus } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ImageUploaderProps {
  label: string;
  onImageSelected?: (file: File | null) => void;
  onImagesSelected?: (files: File[]) => void;
  previewUrl?: string | null;
  previewUrls?: string[];
  multiple?: boolean;
  maxFiles?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  label, 
  onImageSelected, 
  onImagesSelected,
  previewUrl, 
  previewUrls = [],
  multiple = false,
  maxFiles = 5
}) => {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (multiple) {
      if (onImagesSelected) {
        // Limit to maxFiles
        const newFiles = imageFiles.slice(0, maxFiles);
        onImagesSelected(newFiles);
      }
    } else {
      if (onImageSelected && imageFiles.length > 0) {
        onImageSelected(imageFiles[0]);
      }
    }
  };

  const handleRemove = (e: React.MouseEvent, index?: number) => {
    e.stopPropagation();
    
    if (multiple && onImagesSelected) {
      // For multiple, we probably need the parent to handle removal by passing the new list
      // But here we are just triggering the selection. 
      // Actually, usually the parent manages the state. 
      // If we want to remove one item, we need the current list of files.
      // But we don't have the files here, only previewUrls.
      // So we should probably pass the index to remove to the parent?
      // Or simply, for this simple implementation, we just clear all or let the parent handle it.
      // Let's assume for now we clear all if it's a single remove button, 
      // or if we want to remove specific, we need a callback for that.
      // To keep it simple and consistent with the request "upload multiple images", 
      // I'll assume re-uploading replaces the list or we add a clear all.
      // But a better UX is removing individual images.
      // Let's implement removing individual images if we can.
      // Since we don't have the files state here, we can't easily filter and return the new file list.
      // So I will just emit an empty list if "clear all" is clicked, or maybe just stick to "clear all" for simplicity 
      // unless I change the interface to `onRemove(index)`.
      // Let's stick to "Clear All" for the main container, or individual remove if I can.
      
      // Actually, if I click remove on a specific preview, I can't update the parent's file list without the parent's help.
      // So I will just call onImagesSelected with an empty array if the main X is clicked,
      // or maybe I should just let the user re-upload.
      
      // Let's try to support individual removal if possible.
      // If I pass `onRemove?: (index: number) => void` prop.
      // But for now, let's just support clearing the selection.
      onImagesSelected([]);
    } else if (onImageSelected) {
      onImageSelected(null);
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Helper to trigger file input
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-medium text-slate-700 flex justify-between">
        {label}
        {multiple && <span className="text-xs text-slate-400 font-normal">{t('maxAccessories')}</span>}
      </label>
      
      <div
        className={`relative flex flex-col items-center justify-center w-full min-h-[12rem] border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
          isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
        } ${(!multiple && previewUrl) || (multiple && previewUrls.length > 0) ? 'border-none bg-transparent' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={(e) => {
          // Prevent click if clicking on remove button
          if ((e.target as HTMLElement).closest('button')) return;
          if ((!multiple && !previewUrl) || (multiple && previewUrls.length === 0)) {
            triggerFileInput();
          }
        }}
      >
        {/* Single Image Preview */}
        {!multiple && previewUrl && (
          <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-sm group">
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={handleRemove}
                className="p-2 bg-white text-slate-900 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Multiple Images Preview */}
        {multiple && previewUrls.length > 0 && (
          <div className="w-full grid grid-cols-3 gap-2 p-2 bg-white rounded-xl border border-slate-200">
            {previewUrls.map((url, idx) => (
              <div key={idx} className="relative aspect-square rounded-lg overflow-hidden shadow-sm group">
                <img src={url} alt={`Accessory ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                {/* We don't have individual remove logic easily wired up without extra props, so maybe just a global clear or re-upload for now. 
                    Or we can add a small overlay to indicate 'uploaded'.
                    Actually, let's allow adding more if < maxFiles? 
                    The prompt says "upload multiple images (max 5)".
                */}
              </div>
            ))}
            {previewUrls.length < maxFiles && (
              <div 
                onClick={triggerFileInput}
                className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-slate-300 hover:bg-slate-50 transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400" />
                <span className="text-[10px] text-slate-400 mt-1">Add</span>
              </div>
            )}
            
            {/* Clear All Button */}
            <button
              onClick={(e) => handleRemove(e)}
              className="absolute -top-2 -right-2 p-1.5 bg-red-100 text-red-600 rounded-full shadow-sm hover:bg-red-200 transition-colors z-10"
              title="Clear all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Empty State */}
        {((!multiple && !previewUrl) || (multiple && previewUrls.length === 0)) && (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500">
            <UploadCloud className="w-8 h-8 mb-3 text-slate-400" />
            <p className="mb-2 text-sm text-center px-4">
              <span className="font-semibold">{t('clickToUpload')}</span> {t('orDragAndDrop')}
            </p>
            <p className="text-xs text-slate-400">PNG, JPG, WEBP</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          multiple={multiple}
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};
