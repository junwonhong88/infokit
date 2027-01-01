import {ArrowLeft} from 'lucide-react';
import {INFO_PAGES, toTrailingSlashPath, type InfoPageId} from '../config/routes';
import {KOREAN_FIRST_MODE} from '../config/siteMode';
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
              <p className="mt-1.5 text-xs text-[#718096]">최종 업데이트: {pageId === 'privacy' || pageId === 'terms' ? '2026-12-28' : '2026-12-20'}</p>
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
              <h2 className="text-xl font-bold text-[#273444]">1. infokit 서비스 소개 및 운영 방향</h2>
              <p>
                infokit(인포킷)은 직장인, 프리랜서, 사업자, 학생 등 누구나 회원가입이나 별도 프로그램 설치 없이 웹 브라우저에서 바로 계산·데이터 정리·문서 작성·파일 처리를 할 수 있도록 만든 무료 온라인 도구 플랫폼입니다.
              </p>
              <p>
                단순한 입력창과 결과값만 나열하기보다 계산 공식, 적용 기준일, 사용 방법, 주의사항, 공식 기관 출처를 함께 정리해 사용자가 결과를 스스로 이해하고 점검할 수 있는 실용적인 환경을 지향합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 현재 제공 중인 서비스 범위</h2>
              <p>
                infokit은 현재 한국어 기준 핵심 도구 <strong>216종</strong>(PDF 3종 통합 기준 고유 213종)과 해외 11개국 지역별 계산기 <strong>51종</strong>(추가 검증 중인 준비 항목 9종 별도, 검색엔진 제외)을 운영하고 있습니다.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>계산기 (한국어 전용 61종 중 계산 분야 + 글로벌 수학·금융):</strong> 급여·노동(8종), 세금·보험(5종), 금융·대출(8종), 부동산(6종), 자동차(7종), 생활·건강·문서·편의(22종), 텍스트·개발(5종)을 포함한 한국어 전용 도구 61종에 공식·예시·FAQ·출처를 함께 제공합니다.
                </li>
                <li>
                  <strong>엑셀 · 데이터 작업실 (6종):</strong> 엑셀 함수 사전, 규칙 기반 수식 생성기, 실습실, CSV·TSV·XLSX 데이터 편집기, 데이터 분석실(통계·차트), 템플릿 라이브러리를 브라우저 내부에서 처리합니다.
                </li>
                <li>
                  <strong>업무 문서 작업실 (9종):</strong> 견적서, 청구서, 영수증, 거래명세서, 계약서·업무 서식(참고용 초안), 회의록, 업무일지, 체크리스트, 문서 템플릿을 작성하고 A4 인쇄/PDF로 저장할 수 있습니다.
                </li>
                <li>
                  <strong>PDF · 파일 및 생활 도구 (글로벌 공통 120종 연계):</strong> PDF 병합·분할·회전·추출·워터마크, 이미지 압축·변환·크기 조정, 텍스트 정리·비교, QR·바코드, 날짜·시간·단위 변환, 실시간 참고 환율, 개발자 유틸리티 등 120종의 브라우저 로컬 유틸리티를 제공합니다.
                </li>
                <li>
                  <strong>전문 작업실 (브라우저 로컬 처리):</strong> PDF·문서 작업실(8종: 합치기·분할·페이지 정리·이름 변경·이미지↔PDF·압축·통합 파일 정리), 사진 작업실(7종: 크기 조절·압축·형식 변환·중복/유사 사진 탐색 등), 그리고 PDF·사진·텍스트·표·엑셀 파일을 한 번에 분류·중복 확인·ZIP 묶음 파일(브라우저 메모리 안전 한도 적용)로 저장하는 통합 파일 정리 작업실(<code className="rounded bg-[#F4F6F8] px-1 py-0.5 text-xs">/platform/file-studio/organizer/</code>)을 운영합니다.
                </li>
                <li>
                  <strong>업무 · 생산성 도구 (5종):</strong> 할 일·칸반, 일정·주간 계획표, 가계부, 습관·목표 트래커, 집중력·포모도로 타이머를 별도 계정 없이 현재 브라우저의 로컬 저장소에 저장해 사용할 수 있습니다.
                </li>
                <li>
                  <strong>글로벌 공통 유틸리티 및 국가별 계산기:</strong> 한국 외 11개국(미국·영국·독일·일본·중국·프랑스·캐나다(EN/FR)·호주·인도·브라질·스페인) 12개 지역 언어 홈과 현지 세금·모기지·급여 참고 계산기 51종을 운영 중입니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 핵심 운영 원칙 및 이용 방법</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>브라우저 내 로컬 처리 우선:</strong> 계산기 입력값, PDF·이미지·엑셀 파일, 문서 작성 내용, 생산성 기록은 외부 서버로 업로드하거나 자체 데이터베이스에 저장하지 않습니다. (날씨·환율·국가 감지·문의 접수 등 명시된 기능만 예외적으로 최소한의 외부 API 요청을 수행합니다.)
                </li>
                <li>
                  <strong>공식 자료 참고 및 정직한 표시:</strong> 급여·세금·금융·부동산·자동차 기준은 관계 기관 공시 자료를 참고하며, 아직 검증이 끝나지 않은 해외 계산기는 &lsquo;준비 중&rsquo;으로 구분해 검색엔진 색인에서 제외(<code className="rounded bg-[#F4F6F8] px-1 py-0.5 text-xs">noindex</code>)합니다.
                </li>
                <li>
                  <strong>주요 이용 방법:</strong> 상단 검색창 또는 6대 카테고리 메뉴에서 원하는 도구를 선택해 바로 실행할 수 있으며, 자주 쓰는 도구는 즐겨찾기·최근 사용 목록에 자동 보관됩니다. 전체 목록은{' '}
                  <a
                    href="/sitemap/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/sitemap');
                    }}
                    className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                  >
                    전체 사이트맵
                  </a>
                  에서 한눈에 확인할 수 있습니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">4. 정보 허브 및 오류 제보 안내</h2>
              <p>
                분야별 핵심 제도를 정리한{' '}
                <a
                  href="/guide/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/guide');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  생활정보 가이드(6개 분야)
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
                  자주 묻는 질문(FAQ 24건)
                </a>
                을 함께 운영합니다. 계산 오류 제보, 법령 변경 요청, 번역 수정 제안, 신규 도구 건의는{' '}
                <a
                  href="/contact/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="font-semibold text-[#263B53] underline-offset-2 hover:underline"
                >
                  문의하기 페이지
                </a>{' '}
                또는 공식 이메일(business0808@naver.com)로 보내주시면 확인 후 순차적으로 반영하겠습니다.
              </p>
              <p className="text-xs text-[#718096]">
                본 서비스는 개별 법률·세무·노무·금융 자문 기관이 아니며, 모든 도구는 일반적인 정보 확인 및 참고 목적으로 운영됩니다.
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
              <h2 className="text-xl font-bold text-[#273444]">1. 개인정보 최소 수집 및 브라우저 내 처리 원칙</h2>
              <p>
                infokit은 회원가입과 로그인 기능을 제공하지 않으며, 자체 회원 서버나 데이터베이스를 운영하지 않습니다. 이용자가 계산기에 입력하는 급여·세금·금융 수치나 각종 작업실에서 불러오는 파일은 외부 서버로 업로드하지 않고 현재 사용 중인 웹 브라우저 안에서 직접 처리합니다.
              </p>
              <p>
                PDF·문서 작업실, 사진 작업실, 통합 파일 정리 작업실의 미리보기·중복 확인·폴더 분류·ZIP 묶음 생성 과정 역시 기기 내부에서만 동작하며, 파일명과 파일 내용은 외부 서버나 웹 분석 도구로 전송되지 않습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 브라우저 로컬 저장소 이용 안내</h2>
              <p>
                편의 기능을 제공하기 위해 아래 정보는 이용자 기기의 브라우저 내부 저장소에만 임시 보관됩니다. 이 정보는 infokit 서버로 전송되지 않으며, 브라우저의 인터넷 사용 기록 및 사이트 데이터 삭제 기능으로 언제든 직접 지울 수 있습니다.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>환경 및 이용 기록:</strong> 즐겨찾기, 최근 사용한 도구, 최근 계산 이력, 선택한 국가·언어 설정
                </li>
                <li>
                  <strong>작성 및 관리 데이터:</strong> 업무 문서 초안, 공급자 기본 정보, 할 일·일정·가계부·습관·집중 타이머 기록
                </li>
                <li>
                  <strong>임시 캐시 및 화면 전환 정보:</strong> 선택한 날씨 도시와 최근 날씨 조회 결과, 마지막으로 불러온 참고 환율 스냅샷, 카테고리·템플릿 이동 시의 일회성 화면 전달 정보
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 외부 연동 서비스 및 전송 정보</h2>
              <p>
                infokit은 특정 기능을 제공하는 경우에만 아래의 외부 서비스와 최소한의 통신을 수행합니다.
              </p>
              <ul className="list-disc space-y-2.5 pl-5">
                <li>
                  <strong>날씨 정보 조회 (Open-Meteo):</strong> 메인 화면의 날씨 위젯에서 도시를 선택하거나 이용자가 직접 현재 위치 버튼을 눌러 브라우저 위치 권한을 허용한 경우에 한해 해당 지역의 위도·경도 좌표만 전송하여 현재 기상 정보를 불러옵니다. 위치 좌표는 별도로 저장하거나 광고·분석에 사용하지 않습니다.{' '}
                  <a
                    href="https://open-meteo.com/en/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Open-Meteo 공식 안내
                  </a>
                </li>
                <li>
                  <strong>참고 환율 조회 (Frankfurter):</strong> 글로벌 환율 변환기를 이용할 때 유럽중앙은행(ECB) 참고 환율을 불러오기 위해 선택한 기준 통화 코드만 요청합니다. 이름·이메일·입력 금액 등 개인정보는 전송되지 않습니다.{' '}
                  <a
                    href="https://www.frankfurter.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Frankfurter 공식 안내
                  </a>
                </li>
                <li>
                  <strong>IP 기반 국가 자동 감지 (현재 비활성화):</strong>{' '}
                  {KOREAN_FIRST_MODE
                    ? '현재 한국어 우선 운영 모드 적용 중으로 IP 기반 국가 자동 감지 기능이 중지되어 있습니다. 첫 화면 접속 시 국가 확인을 위한 외부 조회 요청은 전송되지 않으며, 향후 해당 기능을 다시 켜는 경우 본 방침을 통해 미리 안내하겠습니다.'
                    : '저장된 국가 설정 없이 첫 화면에 최초 접속한 일반 방문자에 한해 2자리 국가 코드만 확인하는 외부 조회 요청을 수행할 수 있으며, infokit은 접속 IP 주소를 수집·저장·분석하지 않습니다.'}
                </li>
                <li>
                  <strong>문의 메일 전달 서비스 (FormSubmit):</strong> 이용자가{' '}
                  <a
                    href="/contact/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    문의하기 페이지
                  </a>{' '}
                  또는{' '}
                  <a
                    href="/faq/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/faq');
                    }}
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    FAQ 질문 제안 폼
                  </a>
                  을 직접 작성해 제출한 경우에만 이름(또는 닉네임), 회신 이메일, 문의 유형·제목·내용을 운영자 이메일(business0808@naver.com)로 전달하기 위해 외부 폼 전달 서비스를 이용합니다. 문의 처리와 답변이 완료되면 확인 후 지체 없이 파기합니다. 이메일 앱으로 직접 메일을 보내시는 경우 해당 서비스를 거치지 않습니다.{' '}
                  <a
                    href="https://formsubmit.co/privacy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    FormSubmit 개인정보 안내(PDF)
                  </a>
                </li>
                <li>
                  <strong>웹 글꼴 (Google Fonts):</strong> 화면 가독성을 높이기 위해 웹 폰트를 불러오는 과정에서 이용자의 브라우저가 Google 서버와 표준 웹 요청을 주고받습니다.{' '}
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Google 개인정보처리방침
                  </a>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">
                4. 쿠키, 방문 통계(Google Analytics 4) 및 광고(Google AdSense)
              </h2>
              <p>
                infokit은 전반적인 페이지 이용 현황을 파악하고 사이트 품질을 개선하기 위해 Google Analytics 4를 사용하며, 무료 서비스 운영을 위해 Google AdSense 광고를 게재합니다.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>방문 통계 수집 범위:</strong> 페이지 조회 경로·제목 등 통계성 이용 정보만 집계하며, 계산기 입력값, 문서 작성 내용, 파일 작업실에 올린 파일명 및 내용은 수집·전송하지 않습니다.
                </li>
                <li>
                  <strong>광고 쿠키 이용:</strong> Google을 포함한 제3자 광고 공급업체는 쿠키를 사용하여 이용자의 이전 방문 기록을 바탕으로 광고를 표시할 수 있습니다.
                </li>
                <li>
                  <strong>수집 및 맞춤형 광고 거부 방법:</strong> 이용자는 웹 브라우저 설정에서 쿠키를 차단하거나 삭제할 수 있으며, 아래 공식 경로에서 방문 통계 차단 또는 맞춤형 광고 설정 변경이 가능합니다.
                </li>
              </ul>
              <ul className="list-disc space-y-1.5 pl-5 text-sm">
                <li>
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Google 광고 및 쿠키 기술 안내
                  </a>
                </li>
                <li>
                  <a
                    href="https://myadcenter.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Google 내 광고 센터 (맞춤형 광고 관리)
                  </a>
                </li>
                <li>
                  <a
                    href="https://tools.google.com/dlpage/gaoptout"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                  >
                    Google Analytics 차단 브라우저 부가기능
                  </a>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">5. 외부 링크, 방침 변경 및 문의처</h2>
              <p>
                각종 법령·세율·기준의 공식 출처 안내를 위해 정부 및 공공기관 등 외부 웹사이트 링크가 포함될 수 있습니다. 외부 사이트로 이동한 뒤의 개인정보 처리는 해당 기관의 방침을 따릅니다.
              </p>
              <p>
                연동 서비스나 운영 기준이 변경되는 경우 본 페이지의 시행일과 안내 내용을 갱신하여 공지합니다. 개인정보 및 사이트 이용 관련 문의는{' '}
                <a
                  href="mailto:business0808@naver.com"
                  className="font-semibold text-[#263B53] underline underline-offset-2 hover:text-[#1D2E42]"
                >
                  business0808@naver.com
                </a>
                으로 연락해 주시기 바랍니다. (시행·갱신일: 2026-12-28)
              </p>
            </section>
          </>
        )}

        {pageId === 'terms' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 목적</h2>
              <p>
                본 약관은 infokit 웹사이트가 제공하는 각종 계산기, 엑셀·데이터 도구, 업무 문서 생성기, PDF·파일·생활 유틸리티, 생산성 도구, 글로벌·국가별 계산기 및 가이드·FAQ 콘텐츠(이하 &ldquo;서비스&rdquo;)의 이용 조건과 운영자·이용자 간 기본적인 권리 및 의무를 규정합니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 서비스 범위 및 무료 이용</h2>
              <p>
                infokit은 현재 한국어 기준 핵심 도구 <strong>216종</strong>(PDF 3종 통합 기준 고유 213종: 한국어 전용 계산·도구 61종, 엑셀·데이터 6종, 업무 문서 9종, 파일 스튜디오 8종, 사진 스튜디오 7종, 생산성 5종, 글로벌 공통 유틸리티 120종)과 해외 11개국 지역별 계산기 <strong>51종</strong>(준비 중 항목 제외), 생활정보 가이드(6개 분야) 및 FAQ(24건)를 회원가입 없이 무료로 제공합니다. 법령 변경·오류 수정·운영상 필요에 따라 일부 기능이 조정되거나 추가·중단될 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 유형별 도구 이용 조건</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>계산기 및 일반 유틸리티:</strong> 입력값에 따라 브라우저 내에서 산출되는 참고용 결과를 제공하며, 실제 적용 전 최신 공시 기준 및 예외 요건을 직접 확인해야 합니다.
                </li>
                <li>
                  <strong>엑셀 · 데이터 처리 및 전문 파일 작업실:</strong> CSV·TSV·XLSX 파일 열람·편집·분석과 PDF·이미지·통합 파일 정리 작업실의 분류·SHA-256 중복 검사·ZIP 생성은 브라우저 메모리에서 수행됩니다. 원본 PC의 파일을 직접 이동하거나 삭제하지 않으며, 브라우저 메모리 보호를 위해 통합 파일 정리 작업실은 최대 200개 파일·개별 50MB·ZIP 합계 180MB 한도로 동작합니다. 중요한 원본 파일은 반드시 별도로 백업한 후 작업하시기 바랍니다.
                </li>
                <li>
                  <strong>업무 문서 생성 도구:</strong> 견적서·청구서·영수증·거래명세서·계약서·업무 서식 등은 일반 업무 참고용 양식이며, 법정 전자세금계산서·현금영수증·공식 세무 증빙을 대체하지 않습니다. 법률·인사 관련 초안 양식은 법적 효력을 보장하지 않으므로 실제 체결 전 전문가 검토 또는 공식 표준서식을 확인해야 합니다.
                </li>
                <li>
                  <strong>생산성 도구 데이터 저장 특성:</strong> 할 일·일정·가계부·습관·집중 기록 등은 서버 동기화 없이 이용자 브라우저의 <code className="text-xs">localStorage</code>에 저장됩니다. 기기 변경, 시크릿 모드 종료, 브라우저 캐시·사이트 데이터 삭제 시 저장된 기록이 복구되지 않을 수 있습니다.
                </li>
                <li>
                  <strong>글로벌 및 국가별 계산 도구:</strong> 해외 11개국 계산기와 실시간 참고 환율은 일반 기준 시뮬레이션 목적이며, 지역·주·지방 규정, 개인 공제, 실제 금융기관 적용 환율 및 수수료는 별도로 확인해야 합니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">4. 결과의 정확성 및 이용자 책임</h2>
              <p>
                서비스의 모든 계산 결과, 분석 요약, 수식 추천, 문서 양식 및 안내 문구는 참고 정보입니다. 실제 급여 정산, 세무 신고, 대출·부동산·차량 계약, 노무 판단, 데이터 변환 결과 활용 등 최종 의사결정과 그에 따른 책임은 이용자 본인에게 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">5. 저작권 및 금지 행위</h2>
              <p>
                서비스의 UI 구성, 안내 콘텐츠, 코드 및 편집물에 대한 권리는 운영자 또는 정당한 권리자에게 있습니다. 이용자는 서비스 정상 운영을 방해하는 과도한 자동화 요청, 악성 데이터 주입, 콘텐츠의 무단 복제·상업적 재배포를 해서는 안 됩니다. 다만 이용자가 업무 문서 도구 등으로 직접 입력·작성한 결과물은 이용자 본인이 자유롭게 활용할 수 있습니다.
              </p>
            </section>
          </>
        )}

        {pageId === 'disclaimer' && (
          <>
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">1. 계산 결과 및 안내의 참고용 성격</h2>
              <p>
                infokit의 모든 계산기, 데이터 분석, 문서 양식 및 정보 가이드는 일반적인 법령·공시·표준 산식을 바탕으로 예상 값을 확인하는 참고용 도구입니다. 본 서비스는 법률·세무·노무·금융·회계 자문을 대신하지 않으며, 실제 결과는 개별 계약 조건, 금융기관 심사, 지자체 조례, 감면·공제 요건에 따라 달라질 수 있습니다.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">2. 분야별 적용 기준 및 한계</h2>
              <ul className="list-disc space-y-2.5 pl-5">
                <li>
                  <strong>급여 · 노동 관련 계산:</strong> 2027년 최저임금(10,700원 · 전년 2026년 10,320원 대비 3.7% 인상 · 고용노동부 고시 제2026-60호), 월 209시간 통상 기준, 5인 이상·미만 가산수당 차이, 2024년 12월 대법원 전원합의체 통상임금 판결 기준 등을 참고하여 계산합니다. 단체협약·취업규칙·개별 근로계약에 따른 차이는 별도 확인이 필요합니다.
                </li>
                <li>
                  <strong>세금 · 4대보험:</strong> 2027년·2026년·2025년 4대보험 요율(상·하한액 포함), 근로소득 간이세액표 구간 근사값, 프리랜서 3.3% 원천징수 및 종합소득세 누진세율을 반영합니다. 부양가족·연말정산 공제·지방세 특례에 따라 실제 고지액과 다를 수 있습니다.
                </li>
                <li>
                  <strong>금융 · 대출:</strong> 원리금균등·원금균등·만기일시 상환 산식, 2026년 3단계 스트레스 DSR 기준, 예적금 원천징수율을 반영합니다. 중도상환수수료, 우대금리, 일수 계산 방식(365일/366일), 금융사 내부 심사 한도는 실제 상품 설명서를 확인해야 합니다.
                </li>
                <li>
                  <strong>부동산 · 자동차:</strong> 2026년 LTV·취득세·중개보수 상한, 지방세법 자동차세 및 차종별 감면 기준을 참고합니다. 규제지역 변경, 지자체 조례, 감면 일몰 기한 등은 관할 지자체와 공식 기관에서 재확인하십시오.
                </li>
                <li>
                  <strong>해외 세금 및 모기지 계산기 (11개국):</strong> 미국·영국·독일·일본·중국·프랑스·캐나다·호주·인도·브라질·스페인의 주요 연방·국세·주택담보 참고 기준을 단순화하여 제공합니다. 주·지방세, 개인별 공제·크레딧, 최신 예산안 개정, 대출 기관별 수수료 및 보증료는 포함되지 않을 수 있으므로 반드시 각국 공식 과세·금융 당국 기준으로 확인해야 합니다.
                </li>
                <li>
                  <strong>실시간 환율 및 참고 환율:</strong> 환율 변환기(<code className="text-xs">/global/currency-converter/</code>)는 Frankfurter API를 통한 유럽중앙은행(ECB) 일별 기준환율을 표시합니다. 이는 은행 매매기준율, 카드사 해외결제 환율, 환전 스프레드 및 수수료가 반영된 실제 거래 환율과 다릅니다.
                </li>
                <li>
                  <strong>업무 문서 및 계약서 양식:</strong> 견적서·청구서·영수증·거래명세서는 내부 정산 및 거래 참고용 문서이며 법정 세금계산서·현금영수증을 대체하지 않습니다. 근로·프리랜서·용역·위탁 계약서 및 인사 서식은 참고용 초안으로 법적 효력을 보장하지 않습니다.
                </li>
                <li>
                  <strong>엑셀 · 데이터 처리 도구:</strong> 브라우저 내 CSV·TSV·XLSX 파싱·편집·차트 분석은 파일 인코딩, 수식 호환성, 날짜 형식, 대용량 데이터 제약에 따라 원본 프로그램(Excel·Google Sheets)과 표시가 다를 수 있습니다. 중요 파일은 원본을 백업하고 최종 수치를 직접 대조하십시오.
                </li>
                <li>
                  <strong>생활 · 파일 유틸리티:</strong> SI 단위계, 공휴일, 전력 요금표, 건강·기초대사량 참고 공식 및 PDF·이미지·텍스트·QR·개발자 도구를 브라우저 로컬에서 제공합니다. 건강 관련 수치는 의학적 진단이 아니며, 변환·압축된 파일의 품질과 내용은 사용 전 직접 확인하시기 바랍니다.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#273444]">3. 법령 변경 및 공식 기관 확인</h2>
              <p>
                법령, 세율, 요율, 대출 규제, 해외 예산안이 개정되는 경우 업데이트 시점에 따라 일시적 차이가 발생할 수 있습니다. 최종적인 법적·세무적·금융 판단은 국가법령정보센터, 고용노동부(1350), 국세청(126), 금융감독원(1332) 및 각국 공식 기관의 최신 공시와 전문가 상담을 통해 확인해 주시기 바랍니다.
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
