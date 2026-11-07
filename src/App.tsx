import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { PEAKS_DATA, type Peak, type CampPoint } from './data/peaksData';
import { TerrainViewer, type TelemetryData } from './components/TerrainViewer';
import { WeatherOverlay, type TimeOfDay, type WeatherType } from './components/WeatherOverlay';
import { PeakDetailPanel } from './components/PeakDetailPanel';
import { TopNavAndControls } from './components/TopNavAndControls';
import { BottomElevationDock } from './components/BottomElevationDock';
import { PhotoLightboxModal } from './components/PhotoLightboxModal';
import { fetchPeakPhotos, type PeakPhoto } from './utils/peakGalleryService';
import { X, Tent } from 'lucide-react';

export const App: React.FC = () => {
  const [selectedPeak, setSelectedPeak] = useState<Peak>(PEAKS_DATA[0]);
  const [rangeFilter, setRangeFilter] = useState<'ALL' | 'Himalaya' | 'Karakoram'>('ALL');
  const [flightMode, setFlightMode] = useState<'guided' | 'drone'>('guided');
  const [overviewMode, setOverviewMode] = useState<boolean>(false);
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [showCamps, setShowCamps] = useState<boolean>(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [terrainExaggeration, setTerrainExaggeration] = useState<number>(1.6);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('noon');
  const [weather, setWeather] = useState<WeatherType>('clear');
  const [showPanel, setShowPanel] = useState<boolean>(true);
  const [selectedCamp, setSelectedCamp] = useState<CampPoint | null>(null);
  const [flyToTrigger, setFlyToTrigger] = useState<number>(0);

  // 10-Photo Real Mountain Gallery State
  const [photos, setPhotos] = useState<PeakPhoto[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState<number>(0);

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    lng: PEAKS_DATA[0].coords[0],
    lat: PEAKS_DATA[0].coords[1],
    zoom: PEAKS_DATA[0].cameraView.zoom,
    pitch: PEAKS_DATA[0].cameraView.pitch,
    bearing: PEAKS_DATA[0].cameraView.bearing,
    cameraAltitude: 8850,
  });

  // Load 10 authentic photos whenever selectedPeak changes
  useEffect(() => {
    let cancelled = false;
    setIsLoadingPhotos(true);
    fetchPeakPhotos(selectedPeak.id, selectedPeak.nameKo, selectedPeak.nameEn).then(
      (loaded) => {
        if (cancelled) return;
        setPhotos(loaded);
        setIsLoadingPhotos(false);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [selectedPeak]);

  const filteredPeaks = useMemo(() => {
    if (rangeFilter === 'ALL') return PEAKS_DATA;
    return PEAKS_DATA.filter((p) => p.range === rangeFilter);
  }, [rangeFilter]);

  const handleSelectPeak = useCallback((peak: Peak) => {
    setOverviewMode(false);
    setSelectedCamp(null);
    setSelectedPeak(peak);
  }, []);

  const handleOpenGallery = useCallback((index = 0) => {
    setGalleryInitialIndex(index);
    setIsGalleryOpen(true);
  }, []);

  const handlePrevPeak = useCallback(() => {
    const idx = filteredPeaks.findIndex((p) => p.id === selectedPeak.id);
    const prevIdx = idx <= 0 ? filteredPeaks.length - 1 : idx - 1;
    handleSelectPeak(filteredPeaks[prevIdx]);
  }, [filteredPeaks, selectedPeak, handleSelectPeak]);

  const handleNextPeak = useCallback(() => {
    const idx = filteredPeaks.findIndex((p) => p.id === selectedPeak.id);
    const nextIdx = idx >= filteredPeaks.length - 1 ? 0 : idx + 1;
    handleSelectPeak(filteredPeaks[nextIdx]);
  }, [filteredPeaks, selectedPeak, handleSelectPeak]);

  const handleRecenter = useCallback(() => {
    setOverviewMode(false);
    setSelectedCamp(null);
    setFlyToTrigger((prev) => prev + 1);
  }, []);

  const handleRangeFilterChange = useCallback(
    (range: 'ALL' | 'Himalaya' | 'Karakoram') => {
      setRangeFilter(range);
      if (range !== 'ALL' && selectedPeak.range !== range) {
        const firstMatch = PEAKS_DATA.find((p) => p.range === range);
        if (firstMatch) handleSelectPeak(firstMatch);
      }
    },
    [selectedPeak, handleSelectPeak]
  );

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 3D Terrain Viewer */}
      <TerrainViewer
        selectedPeak={selectedPeak}
        onSelectPeak={handleSelectPeak}
        showRoutes={showRoutes}
        showCamps={showCamps}
        autoOrbit={autoOrbit && flightMode === 'guided'}
        flightMode={flightMode}
        terrainExaggeration={terrainExaggeration}
        timeOfDay={timeOfDay}
        onTelemetryChange={setTelemetry}
        selectedCamp={selectedCamp}
        onSelectCamp={setSelectedCamp}
        flyToTrigger={flyToTrigger}
        overviewMode={overviewMode}
        onExitOverview={() => setOverviewMode(false)}
        onOpenGallery={() => handleOpenGallery(0)}
      />

      {/* Atmospheric & Weather Particle Overlay */}
      <WeatherOverlay weather={weather} timeOfDay={timeOfDay} />

      {/* Top Navigation & Right Environment Controls */}
      <TopNavAndControls
        rangeFilter={rangeFilter}
        onRangeFilterChange={handleRangeFilterChange}
        flightMode={flightMode}
        onFlightModeChange={(m) => {
          setFlightMode(m);
          if (m === 'drone') setAutoOrbit(false);
        }}
        overviewMode={overviewMode}
        onToggleOverview={() => setOverviewMode((prev) => !prev)}
        telemetry={telemetry}
        timeOfDay={timeOfDay}
        onTimeOfDayChange={setTimeOfDay}
        weather={weather}
        onWeatherChange={setWeather}
        terrainExaggeration={terrainExaggeration}
        onExaggerationChange={setTerrainExaggeration}
        showPanel={showPanel}
        onTogglePanel={() => setShowPanel((prev) => !prev)}
      />

      {/* Left Peak Documentary Panel with 10-Photo Gallery */}
      {showPanel && (
        <PeakDetailPanel
          peak={selectedPeak}
          onPrevPeak={handlePrevPeak}
          onNextPeak={handleNextPeak}
          showRoutes={showRoutes}
          onToggleRoutes={() => setShowRoutes((prev) => !prev)}
          showCamps={showCamps}
          onToggleCamps={() => setShowCamps((prev) => !prev)}
          autoOrbit={autoOrbit}
          onToggleAutoOrbit={() => setAutoOrbit((prev) => !prev)}
          selectedCamp={selectedCamp}
          onSelectCamp={setSelectedCamp}
          onRecenter={handleRecenter}
          photos={photos}
          isLoadingPhotos={isLoadingPhotos}
          onOpenGallery={handleOpenGallery}
        />
      )}

      {/* Fullscreen 10-Photo Lightbox & Grid Modal */}
      <PhotoLightboxModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        peak={selectedPeak}
        onSelectPeak={handleSelectPeak}
        photos={photos}
        isLoading={isLoadingPhotos}
        initialIndex={galleryInitialIndex}
      />

      {/* Selected Camp Floating Toast Card */}
      {selectedCamp && (
        <div className="fixed bottom-40 left-1/2 -translate-x-1/2 z-30 px-4 py-3 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-amber-400/60 shadow-2xl flex items-center gap-3 max-w-md">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
            <Tent className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">{selectedCamp.name}</span>
              <span className="text-xs font-mono font-bold text-amber-400">
                해발 {selectedCamp.elevation.toLocaleString()}m
              </span>
            </div>
            {selectedCamp.description && (
              <p className="text-[11px] text-slate-300 mt-0.5">{selectedCamp.description}</p>
            )}
          </div>
          <button
            onClick={() => setSelectedCamp(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom 14 Peaks Elevation Bar & Radar Minimap */}
      <BottomElevationDock
        peaks={filteredPeaks}
        selectedPeak={selectedPeak}
        onSelectPeak={handleSelectPeak}
      />
    </main>
  );
};

export default App;
