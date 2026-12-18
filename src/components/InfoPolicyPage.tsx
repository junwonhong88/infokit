import {ArrowLeft} from 'lucide-react';
import {INFO_PAGES, type InfoPageId} from '../config/routes';
import {CategoryIconBadge} from './CategoryIcon';

interface InfoPolicyPageProps {
  pageId: InfoPageId;
  onNavigate: (path: string) => void;
}

export function InfoPolicyPage({pageId, onNavigate}: InfoPolicyPageProps) {
  const pageMeta = INFO_PAGES.find((p) => p.id === pageId) ?? INFO_PAGES[0];

  return (
    <article className="space-y-8">
      <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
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
          <span className="font-semibold text-[#273444]">{pageMeta.label}</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CategoryIconBadge categoryId="info-docs" size="md" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#273444] sm:text-3xl">
                {pageMeta.label}
              </h1>
              <p className="mt-1.5 text-xs text-[#718096]">최종 업데이트: 2026-12-16</p>
            </div>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-2.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#E8EFF5] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>홈으로 돌아가기</span>
          </a>
        </div>
      </header>

      <div className="max-w-3xl space-y-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm leading-relaxed text-[#273444] shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8 sm:text-base">
        {pageId === 'about' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. infokit 서비스 소개</h2>
              <p>
                infokit은 직장인, 단시간 근로자, 예비 취업자 등 누구나 복잡한 급여 계산과 노동 기준을 쉽고 정확하게 확인할 수 있도록 만든 생활·급여 계산기 플랫폼입니다.
              </p>
              <p>
                단순한 숫자 결과만 보여주는 대신 계산 공식, 단계별 산출 과정, 실제 적용 사례, 예외 및 주의사항을 함께 제공하여 사용자가 급여 명세서와 근로 조건을 스스로 점검할 수 있도록 돕는 것을 목표로 합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 핵심 운영 원칙</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>브라우저 내 즉시 처리:</strong> 사용자가 입력하는 월급, 시급, 근무시간 등의 정보는 외부 서버로 전송되거나 별도 데이터베이스에 저장되지 않습니다.
                </li>
                <li>
                  <strong>공식 법령 및 기준 참고:</strong> 근로기준법, 최저임금위원회, 고용노동부 안내 기준을 참고하여 계산식과 설명을 작성하고, 법령 변경 시 기준일을 갱신합니다.
                </li>
                <li>
                  <strong>정직한 기능 제공:</strong> 실제로 작동 검증이 완료된 계산기만 제공하며, 준비 중인 도구는 구현 완료 전까지 &lsquo;준비 중&rsquo; 상태로 명확히 구분합니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 현재 제공 기능 및 확장 계획</h2>
              <p>
                현재 월급 시급 환산 계산기(209시간 기준), 주휴수당 계산기(주 15시간 요건), 연장근로수당 계산기(5인 이상·미만 사업장 구분), 퇴직금 계산기(1일 평균임금·통상임금 비교)가 운영 중이며, 향후 연차수당·4대보험·금융·생활 계산기를 순차적으로 추가할 예정입니다.
              </p>
            </section>
          </>
        )}

        {pageId === 'contact' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 문의 및 제보 안내</h2>
              <p>
                infokit을 이용하시면서 계산 오류, 법령 변경 사항 반영 요청, 오탈자 제보, 신규 계산기 제안이 있으신 경우 운영자 공식 문의 채널을 통해 의견을 전달하실 수 있습니다.
              </p>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-5">
                <p className="text-sm font-bold text-[#273444]">문의 채널 설정 안내</p>
                <p className="mt-1.5 text-sm text-[#718096]">
                  이 영역에는 사이트 운영자가 실제로 사용하는 공식 이메일 주소 또는 외부 문의 폼 링크를 연결해 운영할 수 있습니다. 현재 임의의 연락처나 가상 이메일은 기재되어 있지 않습니다.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 오류 제보 시 함께 알려주시면 좋은 내용</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>문제가 발생한 계산기 이름 또는 페이지 주소</li>
                <li>입력하신 급여, 근무시간, 사업장 규모 등 입력 조건</li>
                <li>화면에 표시된 결과와 예상하신 계산 결과</li>
                <li>이용 중인 기기 및 브라우저 종류 (예: 모바일 사파리, PC 크롬)</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 유의사항</h2>
              <p>
                infokit은 일반적인 법령 기준의 계산 도구를 제공하는 서비스이며, 개별 근로관계에 대한 법률 자문이나 노무 대리를 수행하지 않습니다. 구체적인 임금 체불이나 법적 분쟁 상담은 고용노동부 고객상담센터(국번 없이 1350) 또는 공인노무사 등 전문 기관을 이용해 주시기 바랍니다.
              </p>
            </section>
          </>
        )}

        {pageId === 'privacy' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 개인정보의 처리 및 미수집 원칙</h2>
              <p>
                infokit은 회원가입 및 로그인 기능을 제공하지 않으며, 이용자의 이름, 연락처, 주민등록번호 등 개인정보를 직접 수집하거나 데이터베이스에 저장하지 않습니다.
              </p>
              <p>
                이용자가 각 계산기에 입력하는 급여, 시급, 근무시간 등의 수치 데이터는 모두 이용자의 웹 브라우저 내부 메모리에서만 계산되며, 외부 서버로 전송되지 않습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">
                2. 쿠키(Cookie), 웹 분석(Google Analytics) 및 광고 서비스 안내
              </h2>
              <p>
                본 사이트는 방문 통계 파악 및 서비스 품질 개선을 위해 Google LLC가 제공하는 웹 분석 도구인 Google Analytics 4(GA4)를 사용하며, 향후 Google AdSense 등 제3자 광고 게재 시에도 쿠키가 사용될 수 있습니다.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Google Analytics는 쿠키 등을 통해 방문 페이지 경로와 페이지 제목 등 익명화된 이용 통계를 수집하며, 이용자의 이름·이메일·전화번호나 계산기에 입력한 급여·근무시간 등의 입력값은 수집하거나 전송하지 않습니다.
                </li>
                <li>
                  이용자는 웹 브라우저의 설정을 통해 쿠키 저장을 거부하거나 삭제할 수 있으며, Google이 제공하는 Google Analytics 차단 브라우저 부가기능을 설치해 통계 수집을 거부할 수 있습니다.
                </li>
                <li>
                  Google의 광고 쿠키 사용을 원하지 않는 경우 Google 광고 설정 페이지에서 맞춤 광고를 비활성화할 수 있습니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 외부 링크에 대한 안내</h2>
              <p>
                계산 기준 출처 안내를 위해 국가법령정보센터, 고용노동부 등 외부 기관 웹사이트로의 링크가 포함될 수 있습니다. 외부 사이트로 이동한 이후의 개인정보 처리는 해당 기관의 개인정보처리방침을 따릅니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">4. 개인정보처리방침의 변경</h2>
              <p>
                법령 또는 서비스 내용 변경에 따라 본 방침이 수정되는 경우, 변경 사항과 시행일을 본 페이지에 명확히 공지합니다. (현재 기준일: 2026-12-16)
              </p>
            </section>
          </>
        )}

        {pageId === 'terms' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 목적</h2>
              <p>
                본 약관은 infokit 웹사이트가 제공하는 급여 계산기 및 생활정보 콘텐츠(이하 &ldquo;서비스&rdquo;)의 이용 조건 및 절차, 이용자와 운영자 간의 기본적인 권리와 의무를 규정함을 목적으로 합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 서비스의 내용 및 무료 이용</h2>
              <p>
                infokit은 시급 환산, 주휴수당, 연장근로수당, 퇴직금 계산 도구 및 관련 안내 정보를 별도의 회원가입 없이 무료로 제공합니다. 준비 중인 도구는 구현이 완료되는 대로 순차적으로 제공되며, 운영상 필요에 따라 일부 내용이 변경되거나 중단될 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 계산 결과의 성격 및 이용자 책임</h2>
              <p>
                서비스를 통해 제공되는 모든 계산 결과와 설명은 일반적인 법령 및 계산 기준을 바탕으로 한 참고용 정보입니다. 실제 급여 정산, 세무 신고, 법적 청구 등의 최종 판단과 책임은 이용자 본인에게 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">4. 금지 행위 및 지식재산권</h2>
              <p>
                이용자는 서비스의 정상적인 운영을 방해하는 자동화된 과도한 요청이나 비정상적인 접근을 해서는 안 되며, 서비스 내 콘텐츠와 UI 구성을 무단으로 복제하여 상업적으로 재배포할 수 없습니다.
              </p>
            </section>
          </>
        )}

        {pageId === 'disclaimer' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 계산 결과의 참고용 안내</h2>
              <p>
                infokit의 모든 계산기는 근로기준법 등 일반적인 기준에 따라 예상 금액을 산출하는 참고용 도구입니다. 실제 사업장에서 지급되는 급여나 수당은 개별 근로계약서, 취업규칙, 단체협약, 포괄임금 약정, 세법 및 4대보험 적용 기준에 따라 달라질 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 계산기별 적용 기준</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>월급 시급 환산 계산기:</strong> 주 40시간·주휴 8시간 기준 표준 209시간을 기본값으로 제공하되 사용자가 직접 수정할 수 있습니다. 세전 기준이며 비과세 항목의 통상임금 포함 여부는 회사 규정에 따릅니다.
                </li>
                <li>
                  <strong>주휴수당 계산기:</strong> 1주 소정근로시간 15시간 이상 및 소정근로일 개근 요건을 전제로 40시간 이상(최대 8시간), 15~40시간 미만(비례 산정) 기준으로 계산합니다.
                </li>
                <li>
                  <strong>연장근로수당 계산기:</strong> 상시근로자 5인 이상 사업장(50% 가산, 1.5배)과 5인 미만 사업장(가산 미적용, 1.0배)을 구분하여 계산하며, 야간·휴일 중복 가산은 별도 확인이 필요합니다.
                </li>
                <li>
                  <strong>퇴직금 계산기:</strong> 계속근로기간 1년(365일) 이상 및 주 15시간 이상 근로 요건을 전제로, 퇴직 전 3개월 임금 기준 1일 평균임금과 1일 통상임금을 비교해 더 큰 금액으로 세전 예상 퇴직금을 산정합니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 법령 변경 및 면책 사항</h2>
              <p>
                최저임금, 세율, 노동 관계 법령이 개정되는 경우 업데이트 시점에 따라 일시적 차이가 발생할 수 있습니다. 정확한 법적 판단이나 권리 구제가 필요한 경우 반드시 국가법령정보센터 원문 또는 고용노동부(1350) 등 관계 기관의 공식 안내를 확인하시기 바랍니다.
              </p>
            </section>
          </>
        )}
      </div>

      {/* 안내 페이지 간 내부 이동 링크 */}
      <nav
        aria-label="필수 안내 페이지 목록"
        className="border-t border-[#E2E8F0] pt-6"
      >
        <h2 className="text-sm font-bold text-[#273444]">사이트 안내 문서</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {INFO_PAGES.map((item) => (
            <a
              key={item.id}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                item.id === pageId
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </article>
  );
}
