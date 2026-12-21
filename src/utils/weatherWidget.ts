export interface WeatherRegionOption {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export interface WeatherSnapshot {
  regionKey: string;
  regionLabel: string;
  temperatureC: number;
  apparentTempC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  weatherCode: number;
  isDay: boolean;
  fetchedAt: number;
}

export interface SavedWeatherRegion {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export const WEATHER_CACHE_FRESH_MS = 15 * 60 * 1000;
export const WEATHER_CACHE_MAX_STALE_MS = 60 * 60 * 1000;
const REGION_STORAGE_KEY = 'infokit_weather_region_v1';
const CACHE_STORAGE_KEY = 'infokit_weather_cache_v1';

export const KOREA_WEATHER_REGIONS: WeatherRegionOption[] = [
  {id: 'seoul', label: '서울', lat: 37.5665, lon: 126.978},
  {id: 'incheon', label: '인천', lat: 37.4563, lon: 126.7052},
  {id: 'suwon', label: '수원', lat: 37.2636, lon: 127.0286},
  {id: 'busan', label: '부산', lat: 35.1796, lon: 129.0756},
  {id: 'daegu', label: '대구', lat: 35.8714, lon: 128.6014},
  {id: 'daejeon', label: '대전', lat: 36.3504, lon: 127.3845},
  {id: 'gwangju', label: '광주', lat: 35.1595, lon: 126.8526},
  {id: 'ulsan', label: '울산', lat: 35.5384, lon: 129.3114},
  {id: 'sejong', label: '세종', lat: 36.4801, lon: 127.289},
  {id: 'chuncheon', label: '춘천', lat: 37.8813, lon: 127.7298},
  {id: 'gangneung', label: '강릉', lat: 37.7519, lon: 128.8761},
  {id: 'cheongju', label: '청주', lat: 36.6424, lon: 127.489},
  {id: 'jeonju', label: '전주', lat: 35.8242, lon: 127.148},
  {id: 'changwon', label: '창원', lat: 35.228, lon: 128.6811},
  {id: 'jeju', label: '제주', lat: 33.4996, lon: 126.5312},
];

export const DEFAULT_WEATHER_REGION: SavedWeatherRegion = KOREA_WEATHER_REGIONS[0];

export type WeatherVisualType =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export interface WeatherConditionMeta {
  label: string;
  visual: WeatherVisualType;
}

export function describeWmoWeatherCode(code: number, isDay: boolean): WeatherConditionMeta {
  if (code === 0) {
    return {label: '맑음', visual: isDay ? 'clear-day' : 'clear-night'};
  }
  if (code === 1) {
    return {label: '대체로 맑음', visual: isDay ? 'clear-day' : 'clear-night'};
  }
  if (code === 2) {
    return {label: '구름 조금', visual: 'partly-cloudy'};
  }
  if (code === 3) {
    return {label: '흐림', visual: 'cloudy'};
  }
  if (code === 45 || code === 48) {
    return {label: '안개', visual: 'fog'};
  }
  if (code >= 51 && code <= 57) {
    return {label: '이슬비', visual: 'drizzle'};
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {label: code >= 80 ? '소나기' : '비', visual: 'rain'};
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {label: '눈', visual: 'snow'};
  }
  if (code >= 95) {
    return {label: '천둥번개', visual: 'thunder'};
  }
  return {label: '구름 많음', visual: 'cloudy'};
}

export function buildRegionCacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`;
}

export function formatKoreanClockSnapshot(date: Date): {
  fullDate: string;
  shortDate: string;
  time24: string;
} {
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'] as const;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = weekdays[date.getDay()] ?? '일';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  return {
    fullDate: `${year}년 ${month}월 ${day}일 ${weekday}요일`,
    shortDate: `${month}월 ${day}일(${weekday})`,
    time24: `${hh}:${mm}`,
  };
}

export function loadSavedWeatherRegion(countryCode = 'kr', fallbackRegion: SavedWeatherRegion = DEFAULT_WEATHER_REGION): SavedWeatherRegion {
  if (typeof window === 'undefined') return fallbackRegion;
  const storageKey = countryCode === 'kr' ? REGION_STORAGE_KEY : `${REGION_STORAGE_KEY}_${countryCode}`;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallbackRegion;
    const parsed = JSON.parse(raw) as Partial<SavedWeatherRegion>;
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.label === 'string' &&
      typeof parsed.lat === 'number' &&
      Number.isFinite(parsed.lat) &&
      typeof parsed.lon === 'number' &&
      Number.isFinite(parsed.lon)
    ) {
      return {
        id: parsed.id,
        label: parsed.label.slice(0, 28),
        lat: parsed.lat,
        lon: parsed.lon,
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return fallbackRegion;
}

export function saveWeatherRegion(region: SavedWeatherRegion, countryCode = 'kr'): void {
  if (typeof window === 'undefined') return;
  const storageKey = countryCode === 'kr' ? REGION_STORAGE_KEY : `${REGION_STORAGE_KEY}_${countryCode}`;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(region));
  } catch {
    // ignore storage quota failure
  }
}

export function loadCachedWeather(
  regionKey: string,
  nowMs: number = Date.now()
): {snapshot: WeatherSnapshot; isFresh: boolean} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, WeatherSnapshot>;
    const hit = parsed[regionKey];
    if (!hit || typeof hit.fetchedAt !== 'number' || typeof hit.temperatureC !== 'number') {
      return null;
    }
    const ageMs = nowMs - hit.fetchedAt;
    if (ageMs < 0 || ageMs > WEATHER_CACHE_MAX_STALE_MS) {
      return null;
    }
    return {
      snapshot: hit,
      isFresh: ageMs <= WEATHER_CACHE_FRESH_MS,
    };
  } catch {
    return null;
  }
}

function saveCachedWeather(snapshot: WeatherSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    const store: Record<string, WeatherSnapshot> = raw ? (JSON.parse(raw) as Record<string, WeatherSnapshot>) : {};
    store[snapshot.regionKey] = snapshot;
    const keys = Object.keys(store);
    if (keys.length > 15) {
      keys
        .sort((a, b) => (store[a]?.fetchedAt ?? 0) - (store[b]?.fetchedAt ?? 0))
        .slice(0, keys.length - 15)
        .forEach((oldestKey) => {
          delete store[oldestKey];
        });
    }
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota failure
  }
}

export async function fetchOpenMeteoWeather(
  region: SavedWeatherRegion,
  signal?: AbortSignal,
  timezone = 'Asia/Seoul'
): Promise<WeatherSnapshot> {
  const regionKey = buildRegionCacheKey(region.lat, region.lon);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    region.lat.toFixed(4)
  )}&longitude=${encodeURIComponent(
    region.lon.toFixed(4)
  )}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&timezone=${encodeURIComponent(
    timezone
  )}`;

  const response = await fetch(url, {
    method: 'GET',
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as {
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      relative_humidity_2m?: number;
      weather_code?: number;
      wind_speed_10m?: number;
      is_day?: number;
    };
  };

  if (
    !data.current ||
    typeof data.current.temperature_2m !== 'number' ||
    !Number.isFinite(data.current.temperature_2m)
  ) {
    throw new Error('INVALID_WEATHER_PAYLOAD');
  }

  const snapshot: WeatherSnapshot = {
    regionKey,
    regionLabel: region.label,
    temperatureC: Math.round(data.current.temperature_2m * 10) / 10,
    apparentTempC: Math.round((data.current.apparent_temperature ?? data.current.temperature_2m) * 10) / 10,
    humidityPercent: Math.round(data.current.relative_humidity_2m ?? 0),
    windSpeedKmh: Math.round((data.current.wind_speed_10m ?? 0) * 10) / 10,
    weatherCode: typeof data.current.weather_code === 'number' ? data.current.weather_code : 2,
    isDay: data.current.is_day !== 0,
    fetchedAt: Date.now(),
  };

  saveCachedWeather(snapshot);
  return snapshot;
}
