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
  Share: {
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
  const raw = import.meta.env.VITE_KAKAO_JS_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isKakaoShareConfigured(): boolean {
  return getKakaoJavaScriptKey().length > 0;
}

function loadKakaoSdkScript(): Promise<KakaoNamespace> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('브라우저 환경에서만 카카오톡 SDK를 불러올 수 있습니다.'));
  }

  if (window.Kakao) {
    return Promise.resolve(window.Kakao);
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<KakaoNamespace>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-infokit-kakao-sdk="true"]'
    );
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.Kakao) resolve(window.Kakao);
        else reject(new Error('카카오톡 SDK 객체를 찾지 못했습니다.'));
      });
      existing.addEventListener('error', () => {
        sdkLoadPromise = null;
        reject(new Error('카카오톡 SDK 스크립트를 불러오지 못했습니다.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = KAKAO_SDK_URL;
    script.integrity = KAKAO_SDK_INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.dataset.infokitKakaoSdk = 'true';

    script.onload = () => {
      if (window.Kakao) {
        resolve(window.Kakao);
      } else {
        sdkLoadPromise = null;
        reject(new Error('카카오톡 SDK 초기화 객체를 확인할 수 없습니다.'));
      }
    };

    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error('카카오톡 SDK 로드에 실패했습니다. 네트워크 또는 콘텐츠 보안 정책을 확인해 주세요.'));
    };

    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export interface KakaoSharePayload {
  title: string;
  description: string;
  shareUrl: string;
  buttonTitle?: string;
}

export interface KakaoShareOutcome {
  ok: boolean;
  reason?: 'missing_key' | 'sdk_error';
  message: string;
}

export async function shareViaKakao(payload: KakaoSharePayload): Promise<KakaoShareOutcome> {
  const jsKey = getKakaoJavaScriptKey();
  if (!jsKey) {
    return {
      ok: false,
      reason: 'missing_key',
      message:
        '카카오 JavaScript 키(VITE_KAKAO_JS_KEY)가 아직 설정되지 않아 결과 메시지를 클립보드에 복사했습니다. 카카오톡 대화창에 바로 붙여넣어 공유하실 수 있습니다.',
    };
  }

  try {
    const kakao = await loadKakaoSdkScript();
    if (!kakao.isInitialized()) {
      kakao.init(jsKey);
    }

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
          title: payload.buttonTitle ?? '인포킷에서 직접 계산하기',
          link: {
            mobileWebUrl: safeUrl,
            webUrl: safeUrl,
          },
        },
      ],
    });

    return {
      ok: true,
      message: '카카오톡 공유 창을 열었습니다.',
    };
  } catch (err) {
    return {
      ok: false,
      reason: 'sdk_error',
      message:
        err instanceof Error
          ? `${err.message} 결과 메시지를 클립보드에 대신 복사했습니다.`
          : '카카오톡 공유 호출에 실패하여 결과 메시지를 클립보드에 대신 복사했습니다.',
    };
  }
}
