import {useEffect, useState} from 'react';
import {ArrowLeft, ArrowRight, Compass} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';

interface NotFoundPageProps {
  requestedPath: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({requestedPath, onNavigate}: NotFoundPageProps) {
  const [clientPath, setClientPath] = useState<string | null>(null);

  useEffect(() => {
    setClientPath(requestedPath);
  }, [requestedPath]);

  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto max-w-3xl space-y-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10">
        <p className="text-xs font-semibold text-blue-900">404 · 페이지를 찾을 수 없음</p>
        <h1
          id="not-found-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          요청하신 페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          {clientPath ? (
            <>
              입력하신 주소(<code className="font-mono text-xs text-slate-800">{clientPath}</code>)가 변경되었거나 존재하지 않는 페이지입니다. 아래 버튼을 통해 홈 또는 계산기 목록으로 이동해 주세요.
            </>
          ) : (
            '요청하신 주소가 변경되었거나 존재하지 않는 페이지입니다. 아래 버튼을 통해 홈 또는 계산기 목록으로 이동해 주세요.'
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>홈으로 돌아가기</span>
          </a>

          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
          >
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>전체 도구 보기</span>
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">바로 이용 가능한 계산기</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CALCULATOR_DEFINITIONS.map((calc) => (
            <a
              key={calc.id}
              href={calc.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(calc.path);
              }}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-slate-50"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{calc.tabTitle}</p>
                <p className="mt-0.5 text-xs text-slate-600">{calc.shortDesc}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
