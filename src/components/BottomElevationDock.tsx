import React from 'react';
import { BarChart3, MapPin } from 'lucide-react';
import { PEAKS_DATA, type Peak } from '../data/peaksData';

interface BottomElevationDockProps {
  peaks: Peak[];
  selectedPeak: Peak;
  onSelectPeak: (peak: Peak) => void;
}

export const BottomElevationDock: React.FC<BottomElevationDockProps> = ({
  peaks,
  selectedPeak,
  onSelectPeak,
}) => {
  // Normalize bar height between 8000m and 8880m for visual contrast
  const getBarHeightPercent = (elevation: number) => {
    const min = 7950;
    const max = 8900;
    return Math.min(100, Math.max(25, ((elevation - min) / (max - min)) * 100));
  };

  // Normalize coordinates into 2D Radar Box (Lng: 73.5 ~ 89.2, Lat: 27.0 ~ 36.6)
  const projectToMinimap = (coords: [number, number]) => {
    const [lng, lat] = coords;
    const x = ((lng - 73.5) / (89.2 - 73.5)) * 100;
    const y = (1 - (lat - 27.0) / (36.6 - 27.0)) * 100;
    return { x: Math.max(6, Math.min(94, x)), y: Math.max(10, Math.min(90, y)) };
  };

  return (
    <div className="fixed bottom-3 left-4 right-4 z-30 flex items-end gap-3 pointer-events-none">
      {/* Main 14 Peaks Elevation Comparison Dock */}
      <div className="flex-1 p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-2xl pointer-events-auto overflow-x-auto">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>히말라야 · 카라코람 14좌 해발고도 비교 & 빠른 비행 이동 (8,027m ~ 8,848.86m)</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> 현재 선택된 봉우리
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> 히말라야 산맥
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-400" /> 카라코람 산맥
            </span>
          </div>
        </div>

        <div className="grid grid-cols-14 gap-1.5 min-w-[780px]">
          {peaks.map((peak) => {
            const isSelected = peak.id === selectedPeak.id;
            const barPercent = getBarHeightPercent(peak.elevation);

            return (
              <button
                key={peak.id}
                onClick={() => onSelectPeak(peak)}
                className={`group relative flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 shadow-lg shadow-amber-500/10 -translate-y-0.5'
                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-600 hover:bg-slate-900'
                }`}
              >
                {/* Rank & Elevation */}
                <div className="flex items-center justify-between w-full text-[9px] font-mono mb-1">
                  <span
                    className={`font-bold ${
                      isSelected ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    #{peak.rank}
                  </span>
                  <span
                    className={
                      isSelected
                        ? 'text-amber-300 font-bold'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }
                  >
                    {Math.round(peak.elevation)}m
                  </span>
                </div>

                {/* Vertical Elevation Bar Chart */}
                <div className="w-full h-9 bg-slate-950/80 rounded-md flex items-end p-0.5 overflow-hidden border border-slate-800/50">
                  <div
                    className={`w-full rounded-sm transition-all duration-500 ${
                      isSelected
                        ? 'bg-gradient-to-t from-amber-600 to-amber-300'
                        : peak.range === 'Himalaya'
                        ? 'bg-gradient-to-t from-sky-900 to-sky-400/80 group-hover:to-sky-300'
                        : 'bg-gradient-to-t from-purple-900 to-purple-400/80 group-hover:to-purple-300'
                    }`}
                    style={{ height: `${barPercent}%` }}
                  />
                </div>

                {/* Peak Korean Name */}
                <div
                  className={`mt-1 text-[11px] font-bold truncate w-full text-center ${
                    isSelected
                      ? 'text-white'
                      : 'text-slate-300 group-hover:text-white'
                  }`}
                >
                  {peak.nameKo.replace(' 1봉', '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Bottom: 2D Himalaya-Karakoram Belt Minimap Radar */}
      <div className="hidden xl:flex flex-col w-72 h-[132px] p-2.5 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-slate-800/90 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-amber-400" />
            14좌 지리적 분포 레이더
          </span>
          <span className="font-mono text-[9px] text-slate-500">74°E ~ 89°E</span>
        </div>

        <div className="relative flex-1 rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden">
          {/* Subtle Grid Lines & Arc representing the Himalayan Arc */}
          <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 200 90">
            <path
              d="M 15 20 Q 75 65 185 75"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text x="12" y="14" fill="#a855f7" fontSize="8" fontFamily="monospace">
              KARAKORAM (파키스탄)
            </text>
            <text x="108" y="84" fill="#38bdf8" fontSize="8" fontFamily="monospace">
              HIMALAYA (네팔/티베트)
            </text>
          </svg>

          {/* Plot all 14 peaks */}
          {PEAKS_DATA.map((p) => {
            const pos = projectToMinimap(p.coords);
            const isSelected = p.id === selectedPeak.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPeak(p)}
                title={`#${p.rank} ${p.nameKo} (${p.elevation}m)`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              >
                {isSelected && (
                  <span className="absolute -inset-2 rounded-full bg-amber-400/40 animate-ping" />
                )}
                <span
                  className={`block rounded-full transition-transform ${
                    isSelected
                      ? 'w-3 h-3 bg-amber-400 border-2 border-white scale-125 z-20'
                      : p.range === 'Himalaya'
                      ? 'w-2 h-2 bg-sky-400/80 hover:scale-150 hover:bg-white'
                      : 'w-2 h-2 bg-purple-400/80 hover:scale-150 hover:bg-white'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
