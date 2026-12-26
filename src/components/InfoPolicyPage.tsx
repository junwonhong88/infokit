import {ArrowLeft} from 'lucide-react';
import {INFO_PAGES, toTrailingSlashPath, type InfoPageId} from '../config/routes';
import {CategoryIconBadge} from './CategoryIcon';
import {ContactFormSection} from './ContactFormSection';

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
              <p className="mt-1.5 text-xs text-[#718096]">최종 업데이트: 2026-12-20</p>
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
                infokit(인포킷)은 직장인, 프리랜서, 사업자, 주택·자동차 구매 예정자 등 누구나 복잡한 급여·세금·금융·부동산·자동차 계산을 쉽고 정확하게 확인할 수 있도록 만든 무료 온라인 생활 계산기 플랫폼입니다.
              </p>
              <p>
                단순한 숫자 결과만 보여주는 대신 계산 공식, 단계별 산출 과정, 실제 적용 사례, 법령 기준일과 주의사항을 함께 제공하여 사용자가 스스로 조건을 점검할 수 있도록 돕는 것을 목표로 합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 핵심 운영 원칙</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>브라우저 내 즉시 처리:</strong> 사용자가 입력하는 급여, 대출, 세금 등의 수치 정보는 외부 서버로 전송되거나 별도 데이터베이스에 저장되지 않습니다.
                </li>
                <li>
                  <strong>공식 법령 및 기준 참고:</strong> 근로기준법, 고용노동부, 국세청, 금융위원회, 국토교통부, 행정안전부 지방세 기준 등 공식 자료를 참고하여 계산식을 작성하고 기준일을 명시합니다.
                </li>
                <li>
                  <strong>정직한 기능 제공:</strong> 실제로 검증이 완료된 계산기만 제공하며, 개인별 요건 확인이 필요한 예외 항목은 임의 추정하지 않고 확인 필요 안내를 표시합니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 제공 카테고리 및 정보 허브 안내</h2>
              <p>
                infokit은 크게 <strong>급여·노동(8종)</strong>, <strong>세금·보험(5종)</strong>, <strong>금융·대출(8종)</strong>, <strong>부동산(6종)</strong>, <strong>자동차(7종)</strong>, <strong>생활·도구(생활·건강·문서·편의 22종 및 텍스트·개발 유틸리티 5종)</strong> 분야의 총 61종 무료 계산기·유틸리티를 제공합니다. 각 도구 페이지마다 사용 상황, 입력 항목 설명, 공식과 계산 예시, 결과 해석법, FAQ 및 공식 출처를 함께 안내합니다.
              </p>
              <p>
                또한 분야별{' '}
                <a
                  href="/guide/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/guide');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  생활정보 가이드
                </a>
                와{' '}
                <a
                  href="/faq/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/faq');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  자주 묻는 질문(FAQ)
                </a>
                을 함께 운영하고 있으며, 법령·요율 개정 시 계산 기준일과 업데이트 날짜를 최신으로 반영합니다. 계산 오류 제보나 개선 제안은{' '}
                <a
                  href="/contact/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  문의하기 페이지
                </a>
                를 이용해 주세요.
              </p>
            </section>
          </>
        )}

        {pageId === 'contact' && (
          <>
            <ContactFormSection onNavigate={onNavigate} />

            <section className="space-y-3 border-t border-[#E2E8F0] pt-6">
              <h2 className="text-xl font-bold text-[#273444]">오류 제보 시 함께 알려주시면 좋은 내용</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>문제가 발생한 계산기 이름 또는 페이지 주소</li>
                <li>입력하신 급여, 금리, 주택가격, 차종 등 입력 조건</li>
                <li>화면에 표시된 결과와 예상하신 계산 결과</li>
                <li>이용 중인 기기 및 브라우저 종류 (예: 모바일 사파리, PC 크롬)</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">유의사항</h2>
              <p>
                infokit은 일반적인 법령 및 공시 기준의 계산 도구를 제공하는 서비스이며, 개별 노무·세무·금융·법률 자문을 수행하지 않습니다. 구체적인 권리 구제나 신고 상담은 고용노동부(1350), 국세청(126), 금융감독원(1332) 또는 관련 전문가에게 확인해 주시기 바랍니다.
              </p>
            </section>
          </>
        )}

        {pageId === 'privacy' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 개인정보의 처리 및 최소 수집 원칙</h2>
              <p>
                infokit은 회원가입 및 로그인 기능을 제공하지 않으며, 일반 계산기 이용 시 이용자의 이름, 연락처, 주민등록번호 등 개인정보를 수집하거나 자체 서버·데이터베이스에 저장하지 않습니다.
              </p>
              <p>
                이용자가 각 계산기와 문서·파일 도구에 입력하거나 불러오는 급여, 대출, 세금, 부동산, 자동차, PDF·이미지·CSV·엑셀(.xlsx)·문서 작성 데이터는 모두 이용자의 웹 브라우저 내부 메모리에서만 처리되며 외부 서버로 업로드되거나 저장되지 않습니다. (즐겨찾기, 최근 계산 기록, 날씨 위젯의 선택 지역 및 임시 날씨 캐시만 이용자 브라우저의 <code className="rounded bg-[#F4F6F8] px-1.5 py-0.5 text-xs">localStorage</code>에 로컬 저장됩니다.)
              </p>
              <p>
                메인 화면의 날씨 정보는 이용자가 선택한 지역 또는 직접 &ldquo;내 위치&rdquo; 버튼을 눌렀을 때(브라우저 위치 권한 허용 시)에 한해 기상 API(Open-Meteo HTTPS)로 위도·경도 좌표만 전송해 현재 날씨를 조회하며, 해당 좌표는 인포킷 서버에 저장하거나 광고·분석 목적으로 사용하지 않습니다.
              </p>
              <p>
                단, 이용자가{' '}
                <a
                  href="/contact/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  문의하기 페이지
                </a>
                를 통해 직접 문의를 접수하는 경우에 한해 문의 확인 및 답변 회신 목적으로 이름(닉네임), 회신 이메일, 문의 내용을 FormSubmit(formsubmit.co) 메일 중계 서비스 또는 이용자의 이메일 앱(<code className="rounded bg-[#F4F6F8] px-1.5 py-0.5 text-xs">mailto:</code>)을 통해 운영자 이메일(business0808@naver.com)로 전달하며, 문의 처리 및 답변 완료 후 지체 없이 파기합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">
                2. 쿠키(Cookie), 웹 분석(Google Analytics) 및 광고(Google AdSense) 안내
              </h2>
              <p>
                본 사이트는 방문 통계 파악 및 서비스 품질 개선을 위해 Google LLC가 제공하는 Google Analytics 4(GA4)를 사용하며, Google AdSense 광고 게재 시 제3자 공급업체(Google 포함)가 쿠키를 사용하여 이용자의 이전 방문 기록을 바탕으로 광고를 게재할 수 있습니다.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Google Analytics는 쿠키 등을 통해 방문 페이지 경로와 페이지 제목 등 익명화된 이용 통계를 수집하며, 이용자의 이름·이메일·전화번호나 계산기에 입력한 급여·금융 입력값은 수집하거나 전송하지 않습니다.
                </li>
                <li>
                  이용자는 웹 브라우저 설정(쿠키 차단·삭제) 또는 Google Analytics 차단 브라우저 부가기능을 통해 통계 쿠키 수집을 거부할 수 있습니다.
                </li>
                <li>
                  Google의 광고 쿠키 기반 맞춤형 광고 사용을 원하지 않는 경우 Google 광고 설정 페이지(adssettings.google.com)에서 맞춤 광고를 비활성화할 수 있습니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 외부 링크에 대한 안내</h2>
              <p>
                계산 기준 출처 안내를 위해 국가법령정보센터, 고용노동부, 국세청, 금융위원회 등 외부 기관 웹사이트로의 링크가 포함될 수 있습니다. 외부 사이트로 이동한 이후의 개인정보 처리는 해당 기관의 개인정보처리방침을 따릅니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">4. 개인정보처리방침의 변경 및 문의처</h2>
              <p>
                법령 또는 서비스 내용 변경에 따라 본 방침이 수정되는 경우, 변경 사항과 시행일을 본 페이지에 명확히 공지합니다. 개인정보 처리 관련 문의는{' '}
                <a
                  href="/contact/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  문의하기 페이지
                </a>
                (business0808@naver.com)로 연락해 주세요. (현재 기준일: 2026-12-20)
              </p>
            </section>
          </>
        )}

        {pageId === 'terms' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 목적</h2>
              <p>
                본 약관은 infokit 웹사이트가 제공하는 급여·세금·금융·부동산·자동차·생활 계산기 및 생활정보·FAQ 콘텐츠(이하 &ldquo;서비스&rdquo;)의 이용 조건 및 절차, 이용자와 운영자 간의 기본적인 권리와 의무를 규정함을 목적으로 합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 서비스의 내용 및 무료 이용</h2>
              <p>
                infokit은 급여·노동(8종), 세금·보험(5종), 금융·대출(8종), 부동산(6종), 자동차(7종), 생활·계산·문서·편의(22종), 텍스트·개발(5종) 분야 계산·생활·업무 도구 61종과 관련 가이드·FAQ 정보를 별도의 회원가입 없이 무료로 제공합니다. 운영상 또는 법령 변경 필요에 따라 일부 내용이 수정되거나 추가·중단될 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 계산 결과의 성격 및 이용자 책임</h2>
              <p>
                서비스를 통해 제공되는 모든 계산 결과와 설명은 일반적인 법령 및 공시 기준을 바탕으로 한 참고용 정보입니다. 실제 급여 정산, 세무 신고, 대출 실행, 부동산·차량 계약 등의 최종 판단과 책임은 이용자 본인에게 있습니다.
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
                infokit의 모든 계산기는 근로기준법, 세법, 금융감독규정, 지방세법 등 일반적인 기준에 따라 예상 금액을 산출하는 참고용 도구입니다. 실제 결과는 개별 근로계약서, 금융사 우대·심사 조건, 지자체 조례, 세법 감면 요건 충족 여부에 따라 달라질 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 분야별 적용 기준</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>급여·노동 분야:</strong> 2026년 최저임금(10,320원), 월 209시간 통상 기준, 5인 이상·미만 가산수당 차이, 2024년 12월 대법원 전원합의체 통상임금 판결 기준 등을 반영하여 계산합니다.
                </li>
                <li>
                  <strong>세금·보험 분야:</strong> 2026년·2025년 4대보험 요율(상·하한액 포함), 근로소득 간이세액표 조견표 구간 중간값, 프리랜서 3.3% 원천징수 및 종합소득세 누진세율을 적용합니다.
                </li>
                <li>
                  <strong>금융·대출 분야:</strong> 시중 원리금균등·원금균등·만기일시 상환 산식, 2026년 3단계 스트레스 DSR 및 은행(40%)·비은행(50%) 기준, 예적금 일반·저율·비과세 원천징수율을 반영합니다.
                </li>
                <li>
                  <strong>부동산 분야:</strong> 2026년 LTV 및 규제지역 한도, 전월세 기회비용 비교, 공인중개사법 중개보수 상한(월세 100배/70배 특례 포함), 지방세법 부동산 취득세율(생애최초 감면 포함)을 반영합니다.
                </li>
                <li>
                  <strong>자동차 분야:</strong> 2026년 지방세법 자동차세율·연납 공제(5%) 및 차종별 취득세(경차·전기차·다자녀 2자녀/3자녀 단일 감면)를 반영하며, 구매 비교 시 미입력 비용은 임의 추정 없이 제외 표시합니다.
                </li>
                <li>
                  <strong>생활·건강·문서·편의 분야:</strong> 국제단위계(SI), 대한민국 법정공휴일, 한국전력공사 주택용 전력 요금표, Mifflin-St Jeor 기초대사량 공식, 90분 수면 주기·반려동물 비선형 연령 가이드(참고용), 더치페이 단수 보존 정산 및 100g·100ml·1개 단위가격 비교 기준을 반영합니다. 이미지 압축, PDF 병합·분할·이미지 변환, 문서 작성, CSV·엑셀(.xlsx) 변환, 암호화 난수(CSPRNG) 랜덤 추첨은 100% 브라우저 메모리 내에서만 처리됩니다.
                </li>
                <li>
                  <strong>텍스트·개발 분야:</strong> QR코드(URL·텍스트·전화번호·이메일·명함), 암호화 난수(CSPRNG) 비밀번호 생성, 텍스트 비교(Diff), JSON 정렬·검사, UTF-8 퍼센트 URL 인코딩·디코딩은 모두 사용자 브라우저 메모리에서만 처리되며 서버로 전송·저장되지 않습니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 법령 변경 및 면책 사항</h2>
              <p>
                최저임금, 세율, 대출 규제, 지방세 감면 일몰 기한 등이 개정되는 경우 업데이트 시점에 따라 일시적 차이가 발생할 수 있습니다. 정확한 법적·세무적·금융 판단이 필요한 경우 국가법령정보센터, 고용노동부(1350), 국세청(126), 금융감독원(1332) 등 관계 기관의 공식 안내를 확인하시기 바랍니다.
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
              href={toTrailingSlashPath(item.path)}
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
