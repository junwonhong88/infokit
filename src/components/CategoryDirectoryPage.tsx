import {useState} from 'react';
import {AlertCircle, ArrowLeft, ArrowRight, BookOpen, FileText, Search, X} from 'lucide-react';
import {
  CATEGORIES,
  getCategoryById,
  getToolsByCategory,
  type CategoryId,
} from '../config/catalog';
import type {RecentToolEntry} from '../utils/toolPreferences';
import {toTrailingSlashPath} from '../config/routes';
import {
  CATEGORY_COLOR_THEME,
  CATEGORY_ICON_MAP,
  CategoryIconBadge,
} from './CategoryIcon';
import {SavedToolsSection} from './SavedToolsSection';
import {ToolCard} from './ToolCard';

interface CategoryDirectoryPageProps {
  activeCategory: CategoryId;
  onNavigate: (path: string) => void;
  favoriteToolIds?: string[];
  recentEntries?: RecentToolEntry[];
  onToggleFavorite?: (toolId: string) => void;
  onRemoveRecent?: (toolId: string) => void;
  onClearRecent?: () => void;
}

export function CategoryDirectoryPage({
  activeCategory,
  onNavigate,
  favoriteToolIds = [],
  recentEntries = [],
  onToggleFavorite,
  onRemoveRecent,
  onClearRecent,
}: CategoryDirectoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'coming_soon'>(
    'all'
  );

  const category = getCategoryById(activeCategory);
  const categoryTools = getToolsByCategory(activeCategory);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTools = categoryTools.filter((tool) => {
    if (statusFilter !== 'all' && tool.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    const targetText = [tool.name, tool.description, ...tool.keywords]
      .join(' ')
      .toLowerCase();
    return targetText.includes(normalizedQuery);
  });

  const availableCount = categoryTools.filter((t) => t.status === 'available').length;
  const comingSoonCount = categoryTools.filter((t) => t.status === 'coming_soon').length;

  return (
    <div className="space-y-8">
      {/* 상단 경로 안내 및 카테고리 헤더 카드 */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <CategoryIconBadge
              categoryId={activeCategory}
              size="lg"
              className="hidden sm:inline-flex mt-1"
            />
            <div>
              <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-[#718096]">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-[#263B53] hover:underline"
                >
                  홈
                </a>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#273444]">{category.label}</span>
              </nav>
              <div className="mt-2.5 flex items-center gap-3">
                <CategoryIconBadge
                  categoryId={activeCategory}
                  size="md"
                  className="sm:hidden"
                />
                <h1 className="text-2xl font-bold tracking-tight text-[#273444] sm:text-3xl">
                  {category.label}
                </h1>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#718096] sm:text-base">
                {category.description}
              </p>
              {activeCategory !== 'info-docs' && (
                <p className="mt-3 text-xs font-medium text-[#718096] tabular-nums">
                  전체 {categoryTools.length}개 · 이용 가능{' '}
                  <span className="font-semibold text-[#638F8A]">{availableCount}개</span> · 준비 중{' '}
                  {comingSoonCount}개
                </p>
              )}
            </div>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-2.5 text-sm font-semibold text-[#273444] transition-colors hover:border-[#CBD5E1] hover:bg-[#E8EFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>홈으로 돌아가기</span>
          </a>
        </div>
      </div>

      {/* 카테고리 빠른 전환 */}
      <div
        role="navigation"
        aria-label="카테고리 목록 전환"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((item) => {
          const isSelected = item.id === activeCategory;
          const CatIcon = CATEGORY_ICON_MAP[item.id];
          const theme = CATEGORY_COLOR_THEME[item.id];
          return (
            <a
              key={item.id}
              href={toTrailingSlashPath(item.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-[#263B53] bg-[#263B53] text-white shadow-[0_2px_8px_rgba(38,59,83,0.18)]'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
              }`}
            >
              <CatIcon
                className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white' : theme.textClass}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>

      {activeCategory === 'info-docs' ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#1E334A]">
                  <FileText className="h-5 w-5 text-[#664FB2]" aria-hidden="true" />
                  <span>제공 중인 업무 문서·서류 도구</span>
                </h2>
                <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                  브라우저에서 작성해 인쇄·PDF로 저장하고, 입력값은 외부 서버로 전송되지 않습니다.
                </p>
              </div>
              <a
                href="/platform/docs/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/platform/docs');
                }}
                className="text-xs font-semibold text-[#664FB2] hover:underline whitespace-nowrap"
              >
                업무 문서 작업실 전체 보기 →
              </a>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {label: '견적서 생성기', desc: '거래 전 품목·단가·세금·유효기간 정리', path: '/platform/docs/quotation'},
                {label: '거래명세서 생성기', desc: '공급 내역·수량·합계 금액 교부용 초안', path: '/platform/docs/transaction-statement'},
                {label: '인보이스(청구서)', desc: '국내·해외 통화 청구 금액 및 결제 안내', path: '/platform/docs/invoice'},
                {label: '영수증 생성기', desc: '결제 완료 내역·지불 수단 간이 기록', path: '/platform/docs/receipt'},
                {label: '계약서·기본 서식 초안', desc: '근로·용역 계약서, 사직서, 경력증명서 참고안', path: '/platform/docs/contracts'},
                {label: '회의록·업무일지·체크리스트', desc: '안건·결정사항·담당자별 실행 항목 정리', path: '/platform/docs/meeting-minutes'},
              ].map((item) => (
                <a
                  key={item.path}
                  href={toTrailingSlashPath(item.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#664FB2]/50 hover:bg-white"
                >
                  <div>
                    <p className="text-sm font-bold text-[#1E334A] group-hover:text-[#664FB2]">{item.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{item.desc}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#664FB2]">
                    <span>열기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7">
            <h2 className="text-lg font-bold text-[#1E334A]">견적서 · 거래명세서 · 인보이스 · 영수증 · 계약서 차이</h2>
            <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
              거래 단계에 맞는 문서를 선택하면 중복 작성을 줄일 수 있습니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E2E8F0]">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                    <th className="px-4 py-2.5">문서 종류</th>
                    <th className="px-4 py-2.5">작성 시점</th>
                    <th className="px-4 py-2.5">핵심 용도</th>
                    <th className="px-4 py-2.5">비고</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[#334155]">
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A]">견적서</td>
                    <td className="px-4 py-2.5">계약·발주 전</td>
                    <td className="px-4 py-2.5">예상 금액·조건 사전 제안</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">거래명세서·청구서로 전환 가능</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A]">거래명세서</td>
                    <td className="px-4 py-2.5">납품·용역 제공 시</td>
                    <td className="px-4 py-2.5">실제 거래 품목·수량·금액 확인</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">세금계산서 대체 불가</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A]">인보이스(청구서)</td>
                    <td className="px-4 py-2.5">대금 청구 시</td>
                    <td className="px-4 py-2.5">결제 예정일·입금 계좌 안내</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">다국어·외화 표기 지원</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A]">영수증</td>
                    <td className="px-4 py-2.5">결제 완료 후</td>
                    <td className="px-4 py-2.5">수령 사실 및 결제 수단 기록</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">적격증빙 여부 별도 확인</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A]">계약서·증명서</td>
                    <td className="px-4 py-2.5">권리·의무 확정 시</td>
                    <td className="px-4 py-2.5">거래 조건·근무 사실 서면 합의</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">법률 검토 후 확정 권장</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#1E334A]">상황별 추천 문서·파일 도구</h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                <li>
                  <strong className="text-[#1E334A]">외주·납품 정산:</strong> 견적서 작성 후 입력값 그대로 거래명세서·인보이스·영수증으로 전환하고, 공급자(내 회사) 정보를 저장해 재사용합니다.
                </li>
                <li>
                  <strong className="text-[#1E334A]">회의·주간 업무 공유:</strong>{' '}
                  <a href="/platform/docs/work-log/" onClick={(e) => { e.preventDefault(); onNavigate('/platform/docs/work-log'); }} className="font-semibold text-[#2B63B8] hover:underline">업무일지</a>·
                  <a href="/platform/docs/checklist/" onClick={(e) => { e.preventDefault(); onNavigate('/platform/docs/checklist'); }} className="font-semibold text-[#2B63B8] hover:underline">체크리스트</a>를 A4 PDF로 저장해 공유하세요.
                </li>
                <li>
                  <strong className="text-[#1E334A]">제출 파일 정리:</strong>{' '}
                  <a href="/platform/file-studio/pdf-merge/" onClick={(e) => { e.preventDefault(); onNavigate('/platform/file-studio/pdf-merge'); }} className="font-semibold text-[#2B63B8] hover:underline">PDF 병합</a>,{' '}
                  <a href="/platform/file-studio/pdf-split/" onClick={(e) => { e.preventDefault(); onNavigate('/platform/file-studio/pdf-split'); }} className="font-semibold text-[#2B63B8] hover:underline">PDF 분할</a>,{' '}
                  <a href="/platform/file-studio/image-to-pdf/" onClick={(e) => { e.preventDefault(); onNavigate('/platform/file-studio/image-to-pdf'); }} className="font-semibold text-[#2B63B8] hover:underline">이미지 PDF 변환</a>,{' '}
                  <a href="/csv-excel-converter/" onClick={(e) => { e.preventDefault(); onNavigate('/csv-excel-converter'); }} className="font-semibold text-[#2B63B8] hover:underline">CSV·엑셀 변환기</a>를 함께 활용할 수 있습니다.
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1F5F9] pt-4">
                <a href="/guide/" onClick={(e) => { e.preventDefault(); onNavigate('/guide'); }} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#1E334A] hover:border-[#263B53]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>생활정보 가이드 (상황별 허브)</span>
                </a>
                <a href="/faq/" onClick={(e) => { e.preventDefault(); onNavigate('/faq'); }} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#1E334A] hover:border-[#263B53]">
                  <span>자주 묻는 질문(FAQ)</span>
                </a>
              </div>
            </section>

            <section className="rounded-2xl border border-[#F0D9B5] bg-[#FEF8EC] p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#7C4A03]">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>문서 작성 및 보관 시 주의사항</span>
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#7C4A03] sm:text-sm">
                <li>• 본 서비스의 견적서·거래명세서·영수증·계약서 초안은 <strong>업무 참고용</strong>이며 국세청 전자세금계산서·현금영수증·법정 서식을 자동 대체하지 않습니다.</li>
                <li>• 법적·세무적 효력이 중요한 계약서나 신고 문서는 제출 전 반드시 관계 기관 기준 또는 전문가 검토를 거쳐 확정하세요.</li>
                <li>• 작성 중인 문서는 현재 브라우저의 저장소(localStorage)에만 보관되므로 기기 변경·캐시 삭제 전 PDF로 저장해 두는 것이 안전합니다.</li>
              </ul>
            </section>
          </div>
        </div>
      ) : null}

      {/* 카테고리 내 검색 및 상태 필터 */}
      {activeCategory !== 'info-docs' && (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
            aria-hidden="true"
          />
          <input
            type="search"
            maxLength={80}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`${category.label} 내 도구 검색`}
            aria-label={`${category.label} 내 도구 검색`}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3 pl-11 pr-10 text-base text-[#273444] shadow-[0_1px_3px_rgba(38,59,83,0.04)] placeholder:text-[#718096]/80 focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1 self-start shadow-[0_1px_2px_rgba(38,59,83,0.03)]">
          {(
            [
              {id: 'all', label: '전체'},
              {id: 'available', label: '이용 가능'},
              {id: 'coming_soon', label: '준비 중'},
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setStatusFilter(option.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === option.id
                  ? 'bg-[#263B53] text-white'
                  : 'text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* 전체 도구 화면에서는 즐겨찾기·최근 사용 기록 섹션 함께 제공 */}
      {activeCategory === 'all' &&
        onToggleFavorite &&
        onRemoveRecent &&
        onClearRecent && (
          <SavedToolsSection
            favoriteToolIds={favoriteToolIds}
            recentEntries={recentEntries}
            onToggleFavorite={onToggleFavorite}
            onRemoveRecent={onRemoveRecent}
            onClearRecent={onClearRecent}
            onNavigate={onNavigate}
          />
        )}

      {/* 도구 카드 목록 */}
      {activeCategory === 'info-docs' ? null : filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onNavigate={onNavigate}
              isFavorite={favoriteToolIds.includes(tool.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(38,59,83,0.04)]">
          <p className="text-base font-semibold text-[#273444]">
            조건에 맞는 도구를 찾지 못했습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#718096]">
            다른 검색어를 입력하거나 필터를 전체로 변경해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-2.5 text-xs font-semibold text-[#263B53] transition-colors hover:bg-[#E8EFF5]"
          >
            필터 초기화
          </button>
        </div>
      )}

      {activeCategory === 'salary-labor' && (
        <section
          aria-labelledby="salary-labor-table-link-heading"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
        >
          <div className="min-w-0">
            <h2
              id="salary-labor-table-link-heading"
              className="text-base font-bold text-[#1E334A] sm:text-lg"
            >
              연봉별 월 실수령액 표 (2026년 기준)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
              연봉 2,400만 원~1억 2,000만 원까지 100만 원 단위 월 실수령액과 월 공제 합계를 표로 한눈에 비교할 수 있습니다.
            </p>
          </div>
          <a
            href="/salary-table/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/salary-table');
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D2E42] sm:text-sm"
          >
            <span>연봉별 실수령액 표 보기</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </section>
      )}

      {activeCategory === 'life-calc' && (
        <section
          aria-labelledby="life-text-dev-heading"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 id="life-text-dev-heading" className="text-lg font-bold text-[#273444]">
                함께 쓰는 텍스트·개발 유틸리티 (5종)
              </h2>
              <p className="mt-1 text-xs text-[#718096]">
                QR코드 생성, 비밀번호 생성, 텍스트 비교, JSON 검사, URL 변환 도구도 브라우저에서 바로 이용할 수 있습니다.
              </p>
            </div>
            <a
              href="/category/text-dev/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/category/text-dev');
              }}
              className="text-xs font-semibold text-[#3975C6] hover:underline whitespace-nowrap"
            >
              텍스트·개발 전체 보기
            </a>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {getToolsByCategory('text-dev')
              .filter((tool) => tool.status === 'available' && tool.path)
              .map((tool) => (
                <a
                  key={tool.id}
                  href={tool.path ? toTrailingSlashPath(tool.path) : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (tool.path) onNavigate(tool.path);
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#3975C6]/45 hover:bg-white"
                >
                  <p className="text-sm font-bold text-[#273444]">{tool.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#718096] line-clamp-2">
                    {tool.description}
                  </p>
                </a>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
