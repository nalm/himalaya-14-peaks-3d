import React from 'react';
import {
  MountainSnow,
  Compass,
  Plane,
  Globe,
  Sun,
  Sunset,
  Sunrise,
  Moon,
  CloudFog,
  Snowflake,
  Sparkles,
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { TelemetryData } from './TerrainViewer';
import type { TimeOfDay, WeatherType } from './WeatherOverlay';

interface TopNavAndControlsProps {
  rangeFilter: 'ALL' | 'Himalaya' | 'Karakoram';
  onRangeFilterChange: (range: 'ALL' | 'Himalaya' | 'Karakoram') => void;
  flightMode: 'guided' | 'drone';
  onFlightModeChange: (mode: 'guided' | 'drone') => void;
  overviewMode: boolean;
  onToggleOverview: () => void;
  telemetry: TelemetryData;
  timeOfDay: TimeOfDay;
  onTimeOfDayChange: (time: TimeOfDay) => void;
  weather: WeatherType;
  onWeatherChange: (weather: WeatherType) => void;
  terrainExaggeration: number;
  onExaggerationChange: (val: number) => void;
  showPanel: boolean;
  onTogglePanel: () => void;
}

export const TopNavAndControls: React.FC<TopNavAndControlsProps> = ({
  rangeFilter,
  onRangeFilterChange,
  flightMode,
  onFlightModeChange,
  overviewMode,
  onToggleOverview,
  telemetry,
  timeOfDay,
  onTimeOfDayChange,
  weather,
  onWeatherChange,
  terrainExaggeration,
  onExaggerationChange,
  showPanel,
  onTogglePanel,
}) => {
  return (
    <>
      {/* Top Header Bar */}
      <header className="fixed top-3 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Left: Brand + Panel Toggle + Range Filter */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={onTogglePanel}
            title={showPanel ? '정보 패널 접기' : '정보 패널 열기'}
            className="p-2.5 rounded-xl bg-slate-950/85 backdrop-blur-xl border border-slate-800 hover:border-amber-400/60 text-slate-200 shadow-lg transition cursor-pointer"
          >
            {showPanel ? (
              <PanelLeftClose className="w-4 h-4 text-amber-400" />
            ) : (
              <PanelLeftOpen className="w-4 h-4 text-amber-400" />
            )}
          </button>

          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/85 backdrop-blur-xl border border-slate-800 shadow-lg">
            <MountainSnow className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-xs font-extrabold tracking-wider text-white flex items-center gap-1.5">
                HIMALAYA 14 PEAKS
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  8000ERS 3D
                </span>
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                히말라야 · 카라코람 14좌 항공 탐험 시뮬레이터
              </div>
            </div>
          </div>

          {/* Range Filter Pills */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-950/85 backdrop-blur-xl border border-slate-800 shadow-lg">
            {(
              [
                { id: 'ALL', label: '전체 14좌 (14)' },
                { id: 'Himalaya', label: '히말라야 (10)' },
                { id: 'Karakoram', label: '카라코람 (4)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => onRangeFilterChange(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  rangeFilter === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Center/Right: Flight Mode + Overview + Live Telemetry HUD */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Overview Toggle */}
          <button
            onClick={onToggleOverview}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold backdrop-blur-xl border shadow-lg transition cursor-pointer ${
              overviewMode
                ? 'bg-sky-500 text-slate-950 border-sky-300'
                : 'bg-slate-950/85 text-slate-200 border-slate-800 hover:border-slate-600'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">산맥 전체 조망</span>
          </button>

          {/* Guided vs Free Drone Flight Mode */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950/85 backdrop-blur-xl border border-slate-800 shadow-lg">
            <button
              onClick={() => onFlightModeChange('guided')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                flightMode === 'guided'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              가이드 투어
            </button>
            <button
              onClick={() => onFlightModeChange('drone')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                flightMode === 'drone'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              드론 자유비행
            </button>
          </div>

          {/* Live Aviation HUD Telemetry */}
          <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-xl border border-slate-800 shadow-lg font-mono text-xs">
            <div>
              <div className="text-[9px] text-slate-500">CAM ALT</div>
              <div className="text-amber-400 font-bold">
                ~{telemetry.cameraAltitude.toLocaleString()}m
              </div>
            </div>
            <div className="h-5 w-[1px] bg-slate-800" />
            <div>
              <div className="text-[9px] text-slate-500">HDG</div>
              <div className="text-sky-300 font-bold">{telemetry.bearing}°</div>
            </div>
            <div className="h-5 w-[1px] bg-slate-800" />
            <div>
              <div className="text-[9px] text-slate-500">PITCH</div>
              <div className="text-emerald-300 font-bold">{telemetry.pitch}°</div>
            </div>
          </div>
        </div>
      </header>

      {/* Drone Mode Keybind Banner */}
      {flightMode === 'drone' && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-emerald-950/90 border border-emerald-400/50 backdrop-blur-md text-emerald-200 text-xs flex items-center gap-3 shadow-xl">
          <span className="font-bold text-emerald-400 flex items-center gap-1">
            <Plane className="w-3.5 h-3.5" /> 드론 조종 모드 활성화
          </span>
          <span className="font-mono text-[11px] text-slate-200">
            [W/A/S/D] 수평 비행 · [Q/E] 고도 상승/하강 · [방향키 / 마우스 우클릭 드래그] 시야 회전
          </span>
        </div>
      )}

      {/* Right Side Environment Controls (Time of Day, Weather, Terrain Exaggeration) */}
      <div className="fixed right-4 top-20 z-30 flex flex-col gap-2.5 w-52">
        {/* Time of Day Control */}
        <div className="p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-xl space-y-2">
          <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
            <span>태양 조명 · 시간대</span>
            <span className="text-[10px] font-mono text-amber-400 uppercase">{timeOfDay}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'dawn', label: '일출 새벽', icon: Sunrise },
                { id: 'noon', label: '정오 맑음', icon: Sun },
                { id: 'alpenglow', label: '알펜글로우', icon: Sunset },
                { id: 'night', label: '히말라야 밤', icon: Moon },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = timeOfDay === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTimeOfDayChange(item.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weather Simulation Control */}
        <div className="p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-xl space-y-2">
          <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
            <span>고산 기상 효과</span>
            <span className="text-[10px] font-mono text-sky-400 uppercase">{weather}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'clear', label: '쾌청', icon: Sparkles },
                { id: 'mist', label: '운해', icon: CloudFog },
                { id: 'blizzard', label: '눈보라', icon: Snowflake },
              ] as const
            ).map((w) => {
              const Icon = w.icon;
              const active = weather === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => onWeatherChange(w.id)}
                  className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mb-0.5" />
                  {w.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Terrain Exaggeration Slider */}
        <div className="p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-400 flex items-center gap-1">
              <Sliders className="w-3 h-3 text-amber-400" />
              지형 입체 배율
            </span>
            <span className="font-mono text-amber-400 font-bold">
              {terrainExaggeration.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="1.0"
            max="3.0"
            step="0.1"
            value={terrainExaggeration}
            onChange={(e) => onExaggerationChange(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex justify-between text-[9px] text-slate-500 font-mono">
            <span>1.0x (실제비율)</span>
            <span>3.0x (극대화)</span>
          </div>
        </div>
      </div>
    </>
  );
};
