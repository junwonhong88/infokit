import {useEffect, useState} from 'react';
import {ArrowLeft, ArrowRight, Compass} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';
import {toTrailingSlashPath} from '../config/routes';
import {ToolIconBadge} from './CategoryIcon';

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
      className="mx-auto max-w-4xl space-y-8"
    >
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(38,59,83,0.06)] sm:p-10">
        <p className="text-xs font-semibold text-[#638F8A]">404 · 페이지를 찾을 수 없음</p>
        <h1
          id="not-found-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-[#273444] sm:text-3xl"
        >
          요청하신 페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#718096] sm:text-base">
          {clientPath ? (
            <>
              입력하신 주소(<code className="font-mono text-xs text-[#263B53]">{clientPath}</code>)가 변경되었거나 존재하지 않는 페이지입니다. 아래 버튼을 통해 홈 또는 계산기 목록으로 이동해 주세요.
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
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D2E42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/50 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>홈으로 돌아가기</span>
          </a>

          <a
            href="/tools/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-5 py-2.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#E8EFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
          >
            <Compass className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>전체 도구 보기</span>
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#273444]">바로 이용 가능한 계산기</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CALCULATOR_DEFINITIONS.map((calc) => (
            <a
              key={calc.id}
              href={toTrailingSlashPath(calc.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(calc.path);
              }}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_20px_-8px_rgba(38,59,83,0.10)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <ToolIconBadge
                  calculatorId={calc.id}
                  categoryId={calc.categoryId}
                  size="sm"
                  className="group-hover:scale-105"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#273444] group-hover:text-[#263B53]">
                    {calc.tabTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#718096]">{calc.shortDesc}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
