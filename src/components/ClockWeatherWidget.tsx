import {useCallback, useEffect, useState} from 'react';
import {
  CalendarClock,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_WEATHER_REGION,
  KOREA_WEATHER_REGIONS,
  buildRegionCacheKey,
  describeWmoWeatherCode,
  fetchOpenMeteoWeather,
  formatKoreanClockSnapshot,
  loadCachedWeather,
  loadSavedWeatherRegion,
  saveWeatherRegion,
  type SavedWeatherRegion,
  type WeatherSnapshot,
  type WeatherVisualType,
} from '../utils/weatherWidget';

function WeatherStatusIcon({visual}: {visual: WeatherVisualType}) {
  switch (visual) {
    case 'clear-day':
      return <Sun className="h-4 w-4 text-[#D97706]" aria-hidden="true" />;
    case 'clear-night':
      return <Moon className="h-4 w-4 text-[#664FB2]" aria-hidden="true" />;
    case 'partly-cloudy':
      return <CloudSun className="h-4 w-4 text-[#D97706]" aria-hidden="true" />;
    case 'fog':
      return <CloudFog className="h-4 w-4 text-[#64748B]" aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className="h-4 w-4 text-[#1D6A96]" aria-hidden="true" />;
    case 'rain':
      return <CloudRain className="h-4 w-4 text-[#2B63B8]" aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className="h-4 w-4 text-[#1D6A96]" aria-hidden="true" />;
    case 'thunder':
      return <CloudLightning className="h-4 w-4 text-[#B64758]" aria-hidden="true" />;
    case 'cloudy':
    default:
      return <Cloud className="h-4 w-4 text-[#64748B]" aria-hidden="true" />;
  }
}

export function ClockWeatherWidget() {
  const [clockText, setClockText] = useState<{
    fullDate: string;
    shortDate: string;
    time24: string;
  } | null>(null);
  const [region, setRegion] = useState<SavedWeatherRegion>(DEFAULT_WEATHER_REGION);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStaleFallback, setIsStaleFallback] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const loadWeatherForRegion = useCallback(
    async (targetRegion: SavedWeatherRegion, forceRefresh = false) => {
      const regionKey = buildRegionCacheKey(targetRegion.lat, targetRegion.lon);
      const cached = loadCachedWeather(regionKey);

      if (cached && cached.isFresh && !forceRefresh) {
        setWeather(cached.snapshot);
        setIsStaleFallback(false);
        setWeatherError(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setWeatherError(null);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);

      try {
        const fresh = await fetchOpenMeteoWeather(targetRegion, controller.signal);
        setWeather(fresh);
        setIsStaleFallback(false);
        setWeatherError(null);
      } catch {
        if (cached) {
          setWeather(cached.snapshot);
          setIsStaleFallback(true);
          setWeatherError(null);
        } else {
          setWeather(null);
          setIsStaleFallback(false);
          setWeatherError('날씨 정보를 불러올 수 없습니다');
        }
      } finally {
        window.clearTimeout(timeoutId);
        setIsLoading(false);
      }
    },
    []
  );

  // 기기 로컬 시간 분 단위 정밀 동기화 (초 단위 배제, SSR 시간 미고정)
  useEffect(() => {
    let intervalId: number | undefined;
    const syncClock = () => {
      setClockText(formatKoreanClockSnapshot(new Date()));
    };

    syncClock();
    const now = new Date();
    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;

    const timeoutId = window.setTimeout(() => {
      syncClock();
      intervalId = window.setInterval(syncClock, 60_000);
    }, Math.max(250, msUntilNextMinute));

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // 초기 지역 로드 및 날씨 조회
  useEffect(() => {
    const saved = loadSavedWeatherRegion();
    setRegion(saved);
    void loadWeatherForRegion(saved, false);
  }, [loadWeatherForRegion]);

  const handleSelectRegion = (nextRegionId: string) => {
    setGeoMessage(null);
    const found = KOREA_WEATHER_REGIONS.find((r) => r.id === nextRegionId);
    if (!found) return;
    setRegion(found);
    saveWeatherRegion(found);
    void loadWeatherForRegion(found, false);
  };

  const handleRequestGeolocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage('이 브라우저에서는 위치 조회를 지원하지 않습니다.');
      return;
    }
    setGeoMessage(null);
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const customRegion: SavedWeatherRegion = {
          id: 'geo',
          label: '현재 위치',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setRegion(customRegion);
        saveWeatherRegion(customRegion);
        void loadWeatherForRegion(customRegion, true);
      },
      () => {
        setIsLoading(false);
        setGeoMessage('위치 권한이 거부되었거나 확인할 수 없습니다.');
      },
      {enableHighAccuracy: false, timeout: 7000, maximumAge: 300_000}
    );
  };

  const condition = weather ? describeWmoWeatherCode(weather.weatherCode, weather.isDay) : null;

  return (
    <section
      aria-label="오늘 날짜·시간 및 현재 날씨"
      className="mx-auto max-w-4xl rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-[0_1px_4px_rgba(30,51,74,0.03)] sm:px-5"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {/* 날짜 및 실시간 시계 */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] text-[#2B63B8]">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </span>
          {clockText ? (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
              <span className="hidden font-semibold text-[#273444] sm:inline">
                {clockText.fullDate}
              </span>
              <span className="font-semibold text-[#273444] sm:hidden">
                {clockText.shortDate}
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                /
              </span>
              <time
                dateTime={clockText.time24}
                className="font-mono-num text-sm font-bold text-[#1E334A] tabular-nums sm:text-base"
              >
                {clockText.time24}
              </time>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span>날짜·시간 확인 중</span>
              <span className="font-mono-num font-semibold text-[#94A3B8]">--:--</span>
            </div>
          )}
        </div>

        {/* 현재 날씨 및 지역 선택 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
          <div className="flex items-center gap-2 min-w-0">
            {weather && condition ? (
              <div className="flex items-center gap-2 text-sm">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#CBE6F6] bg-[#ECF6FC]">
                  <WeatherStatusIcon visual={condition.visual} />
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono-num font-bold text-[#1E334A] tabular-nums">
                    {weather.temperatureC.toFixed(1)}℃
                  </span>
                  <span className="text-xs font-medium text-[#475569]">{condition.label}</span>
                  <span className="hidden text-xs text-[#64748B] md:inline tabular-nums">
                    · 습도 {weather.humidityPercent}%
                  </span>
                  {isStaleFallback && (
                    <span className="text-[11px] text-[#64748B]">(이전 조회)</span>
                  )}
                </div>
              </div>
            ) : weatherError ? (
              <span className="text-xs font-medium text-[#64748B]">{weatherError}</span>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#CBE6F6] bg-[#ECF6FC]">
                  <CloudSun className="h-4 w-4 text-[#1D6A96]" aria-hidden="true" />
                </span>
                <span className="tabular-nums">{isLoading ? '날씨 조회 중...' : `${region.label} --℃`}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="infokit-weather-region" className="sr-only">
              날씨 지역 선택
            </label>
            <select
              id="infokit-weather-region"
              value={region.id === 'geo' ? 'geo' : region.id}
              onChange={(e) => handleSelectRegion(e.target.value)}
              className="min-h-[34px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#273444] focus:border-[#2B63B8] focus:outline-none"
            >
              {region.id === 'geo' && <option value="geo">현재 위치</option>}
              {KOREA_WEATHER_REGIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleRequestGeolocation}
              title="내 위치 날씨 조회"
              aria-label="내 위치로 날씨 조회"
              className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E334A]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => void loadWeatherForRegion(region, true)}
              disabled={isLoading}
              title="날씨 새로고침"
              aria-label="날씨 새로고침"
              className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E334A] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {geoMessage && (
        <p className="mt-2 border-t border-[#F1F5F9] pt-2 text-xs text-[#64748B]" role="status">
          {geoMessage}
        </p>
      )}
    </section>
  );
}
