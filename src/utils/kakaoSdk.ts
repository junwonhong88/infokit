const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js';
const KAKAO_SDK_INTEGRITY =
  'sha384-OL+ylM/iuPLtW5U3XcvLSGhE8JzReKDank5InqlHGWPhb4140/yrBw0bg0y7+C9J';
const SITE_ORIGIN = 'https://infokit.site';

interface KakaoShareSendDefaultParams {
  objectType: 'feed' | 'text';
  content?: {
    title: string;
    description: string;
    imageUrl: string;
    link: {
      mobileWebUrl: string;
      webUrl: string;
    };
  };
  buttons?: Array<{
    title: string;
    link: {
      mobileWebUrl: string;
      webUrl: string;
    };
  }>;
  text?: string;
  link?: {
    mobileWebUrl: string;
    webUrl: string;
  };
}

interface KakaoNamespace {
  init: (appKey: string) => void;
  isInitialized: () => boolean;
  Share?: {
    sendDefault: (settings: KakaoShareSendDefaultParams) => void;
  };
}

declare global {
  interface Window {
    Kakao?: KakaoNamespace;
  }
}

let sdkLoadPromise: Promise<KakaoNamespace> | null = null;

export function getKakaoJavaScriptKey(): string {
  const clientKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_KAKAO_JS_KEY
      : undefined;
  if (typeof clientKey === 'string' && clientKey.trim().length > 0) {
    return clientKey.trim();
  }
  if (typeof process !== 'undefined' && typeof process.env?.VITE_KAKAO_JS_KEY === 'string') {
    return process.env.VITE_KAKAO_JS_KEY.trim();
  }
  return '';
}

export function isKakaoShareConfigured(): boolean {
  return getKakaoJavaScriptKey().length > 0;
}

export function loadKakaoSdkScript(): Promise<KakaoNamespace> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('브라우저 환경에서만 카카오톡 SDK를 불러올 수 있습니다.'));
  }

  if (window.Kakao && typeof window.Kakao.init === 'function') {
    return Promise.resolve(window.Kakao);
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<KakaoNamespace>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-infokit-kakao-sdk="true"], script[src*="t1.kakaocdn.net/kakao_js_sdk"]'
    );

    if (existing) {
      if (existing.dataset.infokitStatus === 'loaded' && window.Kakao) {
        resolve(window.Kakao);
        return;
      }
      if (existing.dataset.infokitStatus === 'error') {
        existing.remove();
      } else {
        existing.addEventListener(
          'load',
          () => {
            if (window.Kakao) {
              resolve(window.Kakao);
            } else {
              sdkLoadPromise = null;
              reject(new Error('카카오톡 SDK 객체를 확인하지 못했습니다.'));
            }
          },
          {once: true}
        );
        existing.addEventListener(
          'error',
          () => {
            sdkLoadPromise = null;
            reject(new Error('카카오톡 SDK 스크립트를 불러오지 못했습니다.'));
          },
          {once: true}
        );
        return;
      }
    }

    const script = document.createElement('script');
    script.src = KAKAO_SDK_URL;
    script.integrity = KAKAO_SDK_INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.dataset.infokitKakaoSdk = 'true';
    script.dataset.infokitStatus = 'loading';

    script.onload = () => {
      script.dataset.infokitStatus = 'loaded';
      if (window.Kakao && typeof window.Kakao.init === 'function') {
        resolve(window.Kakao);
      } else {
        sdkLoadPromise = null;
        reject(new Error('카카오톡 SDK 초기화 객체를 확인할 수 없습니다.'));
      }
    };

    script.onerror = () => {
      script.dataset.infokitStatus = 'error';
      sdkLoadPromise = null;
      reject(
        new Error(
          '카카오톡 SDK 로드에 실패했습니다. 네트워크 연결 또는 콘텐츠 보안 정책(CSP)을 확인해 주세요.'
        )
      );
    };

    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export async function ensureKakaoInitialized(): Promise<{
  ok: boolean;
  kakao?: KakaoNamespace;
  reason?: 'missing_key' | 'load_error' | 'init_error';
  message?: string;
}> {
  const jsKey = getKakaoJavaScriptKey();
  if (!jsKey) {
    return {
      ok: false,
      reason: 'missing_key',
      message:
        '카카오 JavaScript 키(VITE_KAKAO_JS_KEY)가 설정되지 않았습니다. 결과 메시지를 클립보드에 복사했으니 카카오톡에 붙여넣어 공유해 주세요.',
    };
  }

  let kakao: KakaoNamespace;
  try {
    kakao = await loadKakaoSdkScript();
  } catch (err) {
    return {
      ok: false,
      reason: 'load_error',
      message:
        err instanceof Error
          ? `${err.message} 일반 공유 및 복사 기능을 이용해 주세요.`
          : '카카오톡 SDK를 불러오지 못해 일반 공유·복사 기능으로 안내합니다.',
    };
  }

  try {
    if (!kakao.isInitialized()) {
      kakao.init(jsKey);
    }
    if (!kakao.isInitialized()) {
      return {
        ok: false,
        reason: 'init_error',
        message:
          '카카오 SDK 초기화 상태를 확인할 수 없습니다. 카카오 JavaScript 키와 도메인 등록 상태를 확인해 주세요.',
      };
    }
    return {ok: true, kakao};
  } catch (err) {
    return {
      ok: false,
      reason: 'init_error',
      message:
        err instanceof Error
          ? `카카오 SDK 초기화 중 오류가 발생했습니다(${err.message}). 일반 공유 및 복사 기능을 이용해 주세요.`
          : '카카오 SDK 초기화에 실패했습니다. 일반 공유 및 복사 기능을 이용해 주세요.',
    };
  }
}

export interface KakaoSharePayload {
  title: string;
  description: string;
  shareUrl: string;
  buttonTitle?: string;
}

export interface KakaoShareOutcome {
  ok: boolean;
  reason?: 'missing_key' | 'load_error' | 'init_error' | 'sdk_error';
  message: string;
}

export async function shareViaKakao(payload: KakaoSharePayload): Promise<KakaoShareOutcome> {
  const initResult = await ensureKakaoInitialized();
  if (!initResult.ok || !initResult.kakao) {
    return {
      ok: false,
      reason: initResult.reason ?? 'init_error',
      message:
        initResult.message ??
        '카카오톡 SDK 준비에 실패했습니다. 결과 메시지를 클립보드에 대신 복사했습니다.',
    };
  }

  const kakao = initResult.kakao;
  if (!kakao.Share || typeof kakao.Share.sendDefault !== 'function') {
    return {
      ok: false,
      reason: 'sdk_error',
      message:
        '카카오톡 공유 모듈을 사용할 수 없어 결과 메시지를 클립보드에 대신 복사했습니다.',
    };
  }

  try {
    const safeTitle = payload.title.slice(0, 120);
    const safeDesc = payload.description.slice(0, 200);
    const safeUrl = payload.shareUrl.startsWith(SITE_ORIGIN)
      ? payload.shareUrl
      : `${SITE_ORIGIN}/`;

    kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: safeTitle,
        description: safeDesc,
        imageUrl: `${SITE_ORIGIN}/og-image.png`,
        link: {
          mobileWebUrl: safeUrl,
          webUrl: safeUrl,
        },
      },
      buttons: [
        {
          title: payload.buttonTitle ?? 'infokit 인포킷에서 직접 계산하기',
          link: {
            mobileWebUrl: safeUrl,
            webUrl: safeUrl,
          },
        },
      ],
    });

    return {
      ok: true,
      message:
        '카카오톡 공유 창을 열었습니다. 카카오톡 앱이 설치되어 있지 않거나 팝업이 차단된 경우 아래 복사·일반 공유 기능을 이용해 주세요.',
    };
  } catch (err) {
    return {
      ok: false,
      reason: 'sdk_error',
      message:
        err instanceof Error
          ? `카카오톡 공유 호출에 실패했습니다(${err.message}). 카카오톡 미설치·팝업 차단·도메인 미등록 시 결과 메시지를 붙여넣어 공유해 주세요.`
          : '카카오톡 공유 호출에 실패하여 결과 메시지를 클립보드에 대신 복사했습니다.',
    };
  }
}
