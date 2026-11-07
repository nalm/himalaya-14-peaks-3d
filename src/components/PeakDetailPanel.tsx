import React from 'react';
import {
  Mountain,
  Compass,
  Route,
  Tent,
  AlertTriangle,
  History,
  Flag,
  Snowflake,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Eye,
  Camera,
  Maximize2,
} from 'lucide-react';
import type { Peak, CampPoint } from '../data/peaksData';
import type { PeakPhoto } from '../utils/peakGalleryService';

interface PeakDetailPanelProps {
  peak: Peak;
  onPrevPeak: () => void;
  onNextPeak: () => void;
  showRoutes: boolean;
  onToggleRoutes: () => void;
  showCamps: boolean;
  onToggleCamps: () => void;
  autoOrbit: boolean;
  onToggleAutoOrbit: () => void;
  selectedCamp: CampPoint | null;
  onSelectCamp: (camp: CampPoint | null) => void;
  onRecenter: () => void;
  photos: PeakPhoto[];
  isLoadingPhotos: boolean;
  onOpenGallery: (index: number) => void;
}

export const PeakDetailPanel: React.FC<PeakDetailPanelProps> = ({
  peak,
  onPrevPeak,
  onNextPeak,
  showRoutes,
  onToggleRoutes,
  showCamps,
  onToggleCamps,
  autoOrbit,
  onToggleAutoOrbit,
  selectedCamp,
  onSelectCamp,
  onRecenter,
  photos,
  isLoadingPhotos,
  onOpenGallery,
}) => {
  return (
    <aside className="fixed left-4 top-20 bottom-36 z-30 w-96 max-w-[calc(100vw-2rem)] flex flex-col rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-2xl overflow-hidden text-slate-100">
      {/* Header with Prev / Next Tour Navigation */}
      <div className="p-4 border-b border-slate-800/80 bg-gradient-to-r from-slate-900/90 via-slate-900/50 to-slate-900/90">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500 text-slate-950">
              RANK #{peak.rank} / 14
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                peak.range === 'Himalaya'
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                  : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
              }`}
            >
              {peak.range === 'Himalaya' ? '히말라야 산맥' : '카라코람 산맥'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onPrevPeak}
              title="이전 봉우리"
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={onNextPeak}
              title="다음 봉우리"
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {peak.nameKo}
            </h1>
            <p className="text-xs text-slate-400 font-medium">{peak.nameEn}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold text-amber-400">
              {peak.elevation.toLocaleString()}
              <span className="text-sm text-amber-300/80 ml-0.5">m</span>
            </div>
            <div className="text-[11px] text-slate-400">
              {peak.countries.join(' · ')}
            </div>
          </div>
        </div>

        {/* Quick Camera & Layer Action Pills */}
        <div className="grid grid-cols-4 gap-1.5 mt-3 pt-3 border-t border-slate-800/70">
          <button
            onClick={onRecenter}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            정상뷰
          </button>
          <button
            onClick={onToggleAutoOrbit}
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
              autoOrbit
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-800/60 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoOrbit ? 'animate-spin' : ''}`} />
            360°선회
          </button>
          <button
            onClick={onToggleRoutes}
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
              showRoutes
                ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                : 'bg-slate-800/60 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            루트선
          </button>
          <button
            onClick={onToggleCamps}
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
              showCamps
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-slate-800/60 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tent className="w-3.5 h-3.5" />
            캠프핀
          </button>
        </div>
      </div>

      {/* Scrollable Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {/* 10-Photo Real Mountain Gallery Section */}
        <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <Camera className="w-4 h-4 text-amber-400" />
              <span>{peak.nameKo} 실제 사진 모음 ({photos.length || 10}장)</span>
            </div>
            <button
              onClick={() => onOpenGallery(0)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold transition cursor-pointer shadow"
            >
              <Maximize2 className="w-3 h-3" />
              전체화면 갤러리
            </button>
          </div>

          {isLoadingPhotos ? (
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg bg-slate-800/80 animate-pulse border border-slate-700/50"
                />
              ))}
            </div>
          ) : photos.length > 0 ? (
            <>
              {/* Hero Featured Photo */}
              <div
                onClick={() => onOpenGallery(0)}
                className="group relative aspect-16/9 w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-700 cursor-pointer"
              >
                <img
                  src={photos[0].thumbUrl}
                  alt={photos[0].title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex items-end justify-between p-2.5">
                  <span className="text-[11px] font-bold text-white truncate max-w-[230px]">
                    {photos[0].title}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-[10px] font-extrabold">
                    클릭하여 확대
                  </span>
                </div>
              </div>

              {/* 10-Photo Thumbnail Grid (2 rows x 5 cols) */}
              <div className="grid grid-cols-5 gap-1.5">
                {photos.slice(0, 10).map((photo, idx) => (
                  <button
                    key={photo.id}
                    onClick={() => onOpenGallery(idx)}
                    title={photo.title}
                    className="group relative aspect-square rounded-lg overflow-hidden bg-slate-950 border border-slate-700/80 hover:border-amber-400 transition cursor-pointer"
                  >
                    <img
                      src={photo.thumbUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-slate-950/80 text-[9px] font-mono font-bold text-amber-300">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="text-[11px] text-slate-400 py-3 text-center">
              이미지를 불러오는 중이거나 네트워크 연결을 확인해 주세요.
            </div>
          )}
        </div>

        {/* Local Name & Etymology */}
        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 mb-0.5">현지 명칭 및 의미</div>
          <div className="text-xs font-semibold text-slate-200">{peak.localName}</div>
          <div className="text-xs text-amber-300/90 mt-0.5">“{peak.localMeaning}”</div>
        </div>

        {/* Summary Description */}
        <p className="text-xs leading-relaxed text-slate-300">{peak.summary}</p>

        {/* Difficulty & Fatality Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="text-[11px] text-slate-400 mb-1">등반 기술 난이도</div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Mountain
                  key={idx}
                  className={`w-4 h-4 ${
                    idx < peak.difficultyRating
                      ? 'text-amber-400 fill-amber-400/30'
                      : 'text-slate-700'
                  }`}
                />
              ))}
              <span className="ml-1 text-xs font-mono font-bold text-slate-200">
                {peak.difficultyRating}/5
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
            <div className="text-[11px] text-slate-400 mb-1">역대 등정 대비 사망률</div>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-lg font-mono font-bold ${
                  peak.fatalityRate >= 15
                    ? 'text-rose-400'
                    : peak.fatalityRate >= 8
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                ~{peak.fatalityRate}%
              </span>
              <span className="text-[10px] text-slate-400">
                {peak.fatalityRate >= 15 ? '(극위험)' : peak.fatalityRate >= 8 ? '(고위험)' : '(비교적 양호)'}
              </span>
            </div>
          </div>
        </div>

        {/* Key Hazard Callout */}
        <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-500/30 flex gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[11px] font-bold text-rose-300">핵심 위험 구간 (Crux / Hazard)</div>
            <div className="text-xs text-rose-100/90 mt-0.5 leading-snug">{peak.keyHazard}</div>
          </div>
        </div>

        {/* Climbing Routes & Camp Interactive List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5 text-sky-400" />
              3D 등반 루트 & 베이스캠프
            </h3>
            <span className="text-[10px] text-slate-500">클릭 시 캠프 정보</span>
          </div>

          {peak.routes.map((route) => (
            <div
              key={route.id}
              className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: route.color }}
                  />
                  <span className="text-xs font-bold text-white">{route.name}</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                  {route.difficulty}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{route.description}</p>

              {/* Camp sequence buttons */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {route.camps.map((camp) => {
                  const isActive = selectedCamp?.id === camp.id;
                  return (
                    <button
                      key={camp.id}
                      onClick={() => onSelectCamp(camp)}
                      className={`text-left p-2 rounded-lg border transition cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400 text-white'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold truncate">{camp.name}</span>
                      </div>
                      <div className="text-[11px] font-mono text-amber-400 mt-0.5">
                        {camp.elevation.toLocaleString()}m
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Historical First Ascent Info */}
        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <History className="w-3.5 h-3.5 text-amber-400" />
            초등 역사 (First Ascent)
          </div>

          <div className="space-y-1.5 text-xs">
            <div>
              <span className="text-slate-400">인류 초등: </span>
              <span className="text-slate-100 font-medium">{peak.firstAscent.date}</span>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {peak.firstAscent.climbers.join(', ')} ({peak.firstAscent.expedition})
              </div>
            </div>

            <div className="pt-1.5 border-t border-slate-800/70 flex items-start gap-1.5">
              <Snowflake className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400">동계 초등: </span>
                <span className="text-sky-200 font-medium">{peak.firstWinterAscent.date}</span>
                <div className="text-[11px] text-slate-400">
                  {peak.firstWinterAscent.climbers.join(', ')}
                </div>
              </div>
            </div>

            <div className="pt-1.5 border-t border-slate-800/70 flex items-start gap-1.5">
              <Flag className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400">한국 기록: </span>
                <span className="text-emerald-200 font-medium">{peak.koreanAscent}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Coordinates footer */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
          <span className="flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" />
            {peak.coords[1].toFixed(4)}°N, {peak.coords[0].toFixed(4)}°E
          </span>
          <span>{peak.subRange}</span>
        </div>
      </div>
    </aside>
  );
};
