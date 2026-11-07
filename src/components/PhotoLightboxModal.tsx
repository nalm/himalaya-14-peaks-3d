import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Camera,
  Maximize2,
  Grid,
  Mountain,
} from 'lucide-react';
import { PEAKS_DATA, type Peak } from '../data/peaksData';
import { type PeakPhoto } from '../utils/peakGalleryService';

interface PhotoLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  peak: Peak;
  onSelectPeak: (peak: Peak) => void;
  photos: PeakPhoto[];
  isLoading: boolean;
  initialIndex: number;
}

export const PhotoLightboxModal: React.FC<PhotoLightboxModalProps> = ({
  isOpen,
  onClose,
  peak,
  onSelectPeak,
  photos,
  isLoading,
  initialIndex,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [viewMode, setViewMode] = useState<'slider' | 'grid'>('slider');

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, peak.id]);

  // Keyboard navigation for lightbox (Left/Right/Esc)
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && photos.length > 0) {
        setCurrentIndex((prev) => (prev <= 0 ? photos.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight' && photos.length > 0) {
        setCurrentIndex((prev) => (prev >= photos.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, photos.length, onClose]);

  if (!isOpen) return null;

  const currentPhoto = photos[currentIndex] || photos[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-2xl text-slate-100 animate-fadeIn">
      {/* Top Bar: Peak Selector Pills + View Mode Toggle + Close */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-b border-slate-800/90 bg-slate-900/70">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-xs font-extrabold">
                #{peak.rank}
              </span>
              <h2 className="text-lg font-extrabold text-white">
                {peak.nameKo} ({peak.nameEn}) 실제 사진 아카이브
              </h2>
              <span className="text-sm font-mono font-bold text-amber-400">
                {peak.elevation.toLocaleString()}m
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {peak.localName} · “{peak.localMeaning}” · 총 {photos.length}장의 고해상도 다큐멘터리 사진
            </p>
          </div>
        </div>

        {/* Right Actions: Slider vs 10-Photo Grid Toggle & Close */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              onClick={() => setViewMode('slider')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'slider'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              슬라이드 크게 보기
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              10장 한눈에 모아보기
            </button>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <X className="w-4 h-4" />
            닫기 (ESC)
          </button>
        </div>
      </div>

      {/* Quick 14-Peak Switcher Strip inside the Gallery */}
      <div className="flex items-center gap-1.5 px-6 py-2 bg-slate-950/80 border-b border-slate-800/80 overflow-x-auto">
        <span className="text-[11px] font-bold text-slate-400 mr-2 flex items-center gap-1 shrink-0">
          <Mountain className="w-3.5 h-3.5 text-amber-400" />
          14좌 바로 전환:
        </span>
        {PEAKS_DATA.map((p) => {
          const active = p.id === peak.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                onSelectPeak(p);
                setCurrentIndex(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                active
                  ? 'bg-amber-500 border-amber-300 text-slate-950 font-extrabold shadow'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
              }`}
            >
              #{p.rank} {p.nameKo.replace(' 1봉', '')}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center relative">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3 text-amber-300">
            <div className="w-10 h-10 rounded-full border-3 border-amber-400 border-t-transparent animate-spin" />
            <p className="text-sm font-mono font-bold">
              {peak.nameKo} ({peak.elevation}m) 실제 산악 사진 10장 불러오는 중...
            </p>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center text-slate-400">
            사진을 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.
          </div>
        ) : viewMode === 'grid' ? (
          /* 10-Photo Collection Grid View */
          <div className="w-full max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setViewMode('slider');
                  }}
                  className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-400 transition-all shadow-xl cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-950">
                    <img
                      src={photo.thumbUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/85 border border-slate-700 text-amber-400 font-mono text-[10px] font-bold">
                      #{idx + 1} / {photos.length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between bg-slate-900/95">
                    <div>
                      <div className="text-xs font-bold text-white line-clamp-1">
                        {photo.title}
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                        {photo.description}
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="truncate max-w-[140px]">📷 {photo.author}</span>
                      <span className="text-amber-400 font-semibold group-hover:underline">
                        확대 보기 →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Fullscreen Lightbox Slider View */
          <div className="w-full max-w-6xl mx-auto flex flex-col items-center gap-4">
            <div className="relative w-full h-[58vh] flex items-center justify-center bg-slate-900/60 rounded-2xl border border-slate-800/90 overflow-hidden shadow-2xl">
              {/* Prev Button */}
              <button
                onClick={() =>
                  setCurrentIndex((prev) => (prev <= 0 ? photos.length - 1 : prev - 1))
                }
                className="absolute left-4 z-20 p-3 rounded-full bg-slate-950/80 hover:bg-amber-500 text-white hover:text-slate-950 border border-slate-700 transition shadow-xl cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img
                src={currentPhoto.thumbUrl}
                alt={currentPhoto.title}
                className="max-h-full max-w-full object-contain select-none"
              />

              {/* Next Button */}
              <button
                onClick={() =>
                  setCurrentIndex((prev) => (prev >= photos.length - 1 ? 0 : prev + 1))
                }
                className="absolute right-4 z-20 p-3 rounded-full bg-slate-950/80 hover:bg-amber-500 text-white hover:text-slate-950 border border-slate-700 transition shadow-xl cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Counter Badge */}
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/85 border border-slate-700 text-xs font-mono font-bold text-amber-400">
                PHOTO {currentIndex + 1} / {photos.length}
              </div>

              {/* Original Source Link */}
              <a
                href={currentPhoto.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 right-4 px-3 py-1 rounded-full bg-slate-950/85 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 flex items-center gap-1.5 transition"
              >
                <span>원본 고화질 (Wikimedia)</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              </a>
            </div>

            {/* Caption Bar */}
            <div className="w-full px-5 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{currentPhoto.title}</h3>
                <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                  {currentPhoto.description}
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-400 font-mono shrink-0">
                <div>Photographer: {currentPhoto.author}</div>
                <div>License: {currentPhoto.license}</div>
              </div>
            </div>

            {/* 10-Photo Filmstrip Thumbnails */}
            <div className="flex items-center gap-2 overflow-x-auto w-full py-1 justify-center">
              {photos.map((photo, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={photo.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      active
                        ? 'border-amber-400 scale-105 shadow-lg shadow-amber-500/30'
                        : 'border-slate-800 opacity-55 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.thumbUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold px-1 rounded bg-slate-950/80 text-white">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
