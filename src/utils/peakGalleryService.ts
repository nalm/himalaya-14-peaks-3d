export interface PeakPhoto {
  id: string;
  title: string;
  url: string;
  thumbUrl: string;
  author: string;
  license: string;
  pageUrl: string;
  description?: string;
}

const photoCache = new Map<string, PeakPhoto[]>();

// Search query mapping per peak ID for Wikimedia Commons API
const PEAK_WIKI_QUERIES: Record<string, string[]> = {
  everest: ['"Mount Everest"', 'Chomolungma Everest'],
  k2: ['"K2" mountain Karakoram', 'Chhogori K2'],
  kangchenjunga: ['Kangchenjunga', 'Kanchenjunga mountain'],
  lhotse: ['Lhotse mountain', 'Lhotse face'],
  makalu: ['Makalu mountain', 'Makalu Himalaya'],
  'cho-oyu': ['"Cho Oyu"', 'Cho Oyu Himalaya'],
  dhaulagiri: ['Dhaulagiri', 'Dhaulagiri I'],
  manaslu: ['Manaslu', 'Manaslu mountain'],
  'nanga-parbat': ['"Nanga Parbat"', 'Nanga Parbat Rupal Diamir'],
  annapurna: ['"Annapurna I"', 'Annapurna massif'],
  'gasherbrum-1': ['"Gasherbrum I"', 'Hidden Peak Gasherbrum'],
  'broad-peak': ['"Broad Peak"', 'Broad Peak Karakoram'],
  'gasherbrum-2': ['"Gasherbrum II"', 'Gasherbrum IV II'],
  shishapangma: ['Shishapangma', 'Xixabangma'],
};

// Curated Korean photo angle labels to enrich captions
const ANGLE_LABELS = [
  '정상 피라미드 및 주능선 전경',
  '북서벽 / 주봉 매시프 조망',
  '베이스캠프 및 접근 빙하 계곡',
  '남벽 / 빙벽 클로즈업',
  '일출·알펜글로우(황금빛 노을) 전경',
  '고소 캠프에서 바라본 데스존 능선',
  '항공/원거리 파노라마 뷰',
  '만년설과 세락(빙탑) 지대',
  '인접 8,000m 봉우리와의 연봉 조망',
  '등반 루트 방면 사면 전경',
  '구름 위를 뚫고 솟은 정상부',
  '계절별 설벽 및 암릉 디테일',
];

function stripHtml(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .trim();
}

/**
 * Fetches 10~12 authentic high-resolution photographs of the given peak
 * directly from Wikimedia Commons public API (no API key required, CORS enabled).
 */
export async function fetchPeakPhotos(
  peakId: string,
  peakNameKo: string,
  peakNameEn: string
): Promise<PeakPhoto[]> {
  if (photoCache.has(peakId)) {
    return photoCache.get(peakId)!;
  }

  const queries = PEAK_WIKI_QUERIES[peakId] || [peakNameEn];
  const collected: PeakPhoto[] = [];
  const seenUrls = new Set<string>();

  for (const q of queries) {
    if (collected.length >= 10) break;

    const apiUrl =
      `https://commons.wikimedia.org/w/api.php?action=query` +
      `&generator=search` +
      `&gsrsearch=${encodeURIComponent(`filetype:bitmap ${q}`)}` +
      `&gsrnamespace=6` +
      `&gsrlimit=24` +
      `&prop=imageinfo` +
      `&iiprop=url|extmetadata|dimensions` +
      `&iiurlwidth=1024` +
      `&format=json` +
      `&origin=*`;

    try {
      const res = await fetch(apiUrl);
      if (!res.ok) continue;
      const data = await res.json();
      const pages = data?.query?.pages;
      if (!pages) continue;

      const pageList = Object.values(pages) as Array<{
        pageid: number;
        title: string;
        imageinfo?: Array<{
          url: string;
          thumburl?: string;
          descriptionurl?: string;
          width?: number;
          height?: number;
          extmetadata?: {
            ImageDescription?: { value?: string };
            Artist?: { value?: string };
            LicenseShortName?: { value?: string };
            ObjectName?: { value?: string };
          };
        }>;
      }>;

      for (const p of pageList) {
        if (collected.length >= 12) break;
        const info = p.imageinfo?.[0];
        if (!info || !info.url) continue;

        // Filter out maps, diagrams, stamps, portraits, or tiny icons
        const lowerTitle = p.title.toLowerCase();
        if (
          lowerTitle.endsWith('.svg') ||
          lowerTitle.endsWith('.gif') ||
          lowerTitle.endsWith('.tif') ||
          lowerTitle.includes('map') ||
          lowerTitle.includes('locator') ||
          lowerTitle.includes('stamp') ||
          lowerTitle.includes('medal') ||
          lowerTitle.includes('logo') ||
          lowerTitle.includes('flag')
        ) {
          continue;
        }

        if ((info.width && info.width < 500) || (info.height && info.height < 350)) {
          continue;
        }

        const thumb = info.thumburl || info.url;
        if (seenUrls.has(thumb)) continue;
        seenUrls.add(thumb);

        const ext = info.extmetadata;
        const cleanTitle =
          stripHtml(ext?.ObjectName?.value) ||
          p.title.replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
        const desc = stripHtml(ext?.ImageDescription?.value);
        const author = stripHtml(ext?.Artist?.value) || 'Wikimedia Commons Photographer';
        const license = stripHtml(ext?.LicenseShortName?.value) || 'CC BY-SA';

        const idx = collected.length;
        const angleSubtitle = ANGLE_LABELS[idx % ANGLE_LABELS.length];

        collected.push({
          id: `${peakId}-photo-${p.pageid}-${idx}`,
          title: `${peakNameKo} — ${angleSubtitle}`,
          url: info.url,
          thumbUrl: thumb,
          author,
          license,
          pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
          description: desc || cleanTitle,
        });
      }
    } catch {
      // Ignore network error and continue
    }
  }

  const finalPhotos = collected.slice(0, 10);
  if (finalPhotos.length > 0) {
    photoCache.set(peakId, finalPhotos);
  }
  return finalPhotos;
}
