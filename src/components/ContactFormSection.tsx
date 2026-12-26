import React, {useState} from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from 'lucide-react';
import {sanitizePlainText} from '../utils/security';

export const CONTACT_RECIPIENT_EMAIL = 'business0808@naver.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_RECIPIENT_EMAIL}`;

type InquiryCategory =
  | '계산 오류 신고'
  | '기능 개선 및 새 도구 제안'
  | '사용 방법 문의'
  | '사이트 이용 문의'
  | '기타';

const INQUIRY_CATEGORIES: InquiryCategory[] = [
  '계산 오류 신고',
  '기능 개선 및 새 도구 제안',
  '사용 방법 문의',
  '사이트 이용 문의',
  '기타',
];

interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  privacyAgreed?: string;
}

type SubmitStatus =
  | {type: 'idle'}
  | {type: 'submitting'}
  | {type: 'success'; message: string}
  | {type: 'needs_activation'; message: string}
  | {type: 'error'; message: string};

interface ContactFormSectionProps {
  onNavigate: (path: string) => void;
}

export function ContactFormSection({onNavigate}: ContactFormSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<InquiryCategory>('계산 오류 신고');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>({type: 'idle'});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const validate = (): ContactFormErrors => {
    const next: ContactFormErrors = {};
    if (!name.trim()) {
      next.name = '이름 또는 닉네임을 입력해 주세요.';
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      next.email = '답변받을 유효한 이메일 주소를 입력해 주세요.';
    }
    if (!subject.trim()) {
      next.subject = '문의 제목을 입력해 주세요.';
    }
    if (message.trim().length < 10) {
      next.message = '문의 내용을 10자 이상 구체적으로 입력해 주세요.';
    }
    if (!privacyAgreed) {
      next.privacyAgreed = '문의 접수를 위해 개인정보 수집 및 이용에 동의해 주세요.';
    }
    return next;
  };

  const buildMailtoHref = () => {
    const mailSubject = `[infokit 문의 / ${category}] ${subject.trim() || '문의드립니다'}`;
    const mailBody = [
      `보내는 분(이름/닉네임): ${name.trim() || '-'}`,
      `회신받을 이메일: ${email.trim() || '-'}`,
      `문의 유형: ${category}`,
      '',
      '--- 문의 내용 ---',
      message.trim(),
    ].join('\n');
    return `mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(mailBody)}`;
  };

  const handleCopyRecipient = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_RECIPIENT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // 클립보드 권한이 제한된 환경 무시
    }
  };

  const handleCopyDraft = async () => {
    const draft = [
      `수신: ${CONTACT_RECIPIENT_EMAIL}`,
      `제목: [infokit 문의 / ${category}] ${subject.trim()}`,
      `이름/닉네임: ${name.trim()}`,
      `답변 이메일: ${email.trim()}`,
      '',
      message.trim(),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(draft);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2200);
    } catch {
      // 무시
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitStatus({type: 'submitting'});

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: sanitizePlainText(name, 60),
          email: sanitizePlainText(email, 120),
          category,
          subject: sanitizePlainText(subject, 120),
          message: sanitizePlainText(message, 3000),
          _replyto: sanitizePlainText(email, 120),
          _subject: `[infokit 문의] ${category} - ${sanitizePlainText(subject, 80)}`,
          _template: 'table',
        }),
      });

      let payload: {success?: boolean | string; message?: string} = {};
      try {
        payload = (await response.json()) as {success?: boolean | string; message?: string};
      } catch {
        payload = {};
      }

      const isSucceeded =
        response.ok && (payload.success === true || payload.success === 'true');

      if (isSucceeded) {
        setSubmitStatus({
          type: 'success',
          message: `문의 내용이 운영자 이메일(${CONTACT_RECIPIENT_EMAIL})로 정상 접수되었습니다. 확인 후 입력하신 이메일로 회신드리겠습니다.`,
        });
        setSubject('');
        setMessage('');
        return;
      }

      const rawMsg = (payload.message || '').toLowerCase();
      if (rawMsg.includes('activat') || rawMsg.includes('confirm')) {
        setSubmitStatus({
          type: 'needs_activation',
          message:
            '외부 폼 전송 서비스의 최초 수신 이메일 인증이 아직 완료되지 않았습니다. 아래 이메일 작성 버튼을 이용해 직접 메일을 발송해 주세요.',
        });
      } else {
        setSubmitStatus({
          type: 'error',
          message:
            '웹 폼 전송 요청이 완료되지 않았습니다. 임의로 완료 처리하지 않았으니 아래 이메일 작성 버튼 또는 주소 복사를 이용해 발송해 주세요.',
        });
      }
    } catch {
      setSubmitStatus({
        type: 'error',
        message:
          '네트워크 환경 또는 브라우저 보안 설정으로 외부 폼 전송에 연결하지 못했습니다. 아래 이메일 작성 버튼으로 직접 보내실 수 있습니다.',
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* 공식 수신 이메일 & 대체 발송 안내 */}
      <section className="rounded-2xl border border-[#CBD5E1] bg-[#E8EFF5]/55 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#638F8A]">공식 문의 수신 이메일</p>
            <p className="mt-1 font-mono-num text-base font-bold text-[#263B53] sm:text-lg">
              {CONTACT_RECIPIENT_EMAIL}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#718096]">
              계산 오류 제보, 법령·기준 반영 요청, 신규 계산기 제안을 아래 폼 또는 이메일로 전달하실 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRecipient}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8]"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-[#31966B]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#263B53]" aria-hidden="true" />
              )}
              <span>{copiedEmail ? '이메일 복사됨' : '이메일 주소 복사'}</span>
            </button>
            <a
              href={`mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${encodeURIComponent('[infokit 문의] ')}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D2E42]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>이메일 앱으로 바로 작성</span>
            </a>
          </div>
        </div>
      </section>

      {/* 문의 입력 폼 */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-semibold text-[#273444]">
              이름 또는 닉네임 <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({...prev, name: undefined}));
              }}
              placeholder="예: 홍길동"
              className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-red-700">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-sm font-semibold text-[#273444]">
              답변받을 이메일 주소 <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              maxLength={120}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({...prev, email: undefined}));
              }}
              placeholder="example@email.com"
              className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-red-700">{errors.email}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contact-category" className="block text-sm font-semibold text-[#273444]">
            문의 유형 선택 <span className="text-red-600">*</span>
          </label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as InquiryCategory)}
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-medium text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
          >
            {INQUIRY_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#273444]">
            문의 제목 <span className="text-red-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            maxLength={120}
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setErrors((prev) => ({...prev, subject: undefined}));
            }}
            placeholder="문의 내용을 요약해 입력해 주세요"
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
          />
          {errors.subject && (
            <p className="mt-1.5 text-xs font-medium text-red-700">{errors.subject}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-semibold text-[#273444]">
            문의 내용 <span className="text-red-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={6}
            maxLength={3000}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setErrors((prev) => ({...prev, message: undefined}));
            }}
            placeholder="오류 제보의 경우 계산기 이름, 입력하신 값, 화면 표시 결과와 예상 결과를 함께 적어주시면 빠르게 확인할 수 있습니다."
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
          />
          {errors.message && (
            <p className="mt-1.5 text-xs font-medium text-red-700">{errors.message}</p>
          )}
        </div>

        {/* 개인정보 수집·이용 안내 및 동의 */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#273444]">개인정보 수집 및 이용 안내 (필수)</h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#718096]">
            <li>
              • <strong>수집 목적:</strong> 문의 접수 확인, 계산 오류·개선 요청 검토 및 답변 회신
            </li>
            <li>
              • <strong>수집 항목:</strong> 이름(또는 닉네임), 답변받을 이메일 주소, 문의 유형·제목·내용
            </li>
            <li>
              • <strong>보관 및 파기 기준:</strong> 문의 처리 및 답변 완료 후 지체 없이 삭제하며, 관련 법령상 보존 의무가 있는 경우에 한해 해당 기간 보관 후 파기합니다.
            </li>
            <li>
              • 계산기에 입력하는 급여·금융 수치 데이터는 문의 폼으로 자동 수집되지 않으며, 동의를 거부할 권리가 있으나 거부 시 문의 접수가 제한됩니다.
            </li>
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#273444]">
              <input
                type="checkbox"
                checked={privacyAgreed}
                onChange={(e) => {
                  setPrivacyAgreed(e.target.checked);
                  setErrors((prev) => ({...prev, privacyAgreed: undefined}));
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
              />
              <span>개인정보 수집 및 이용에 동의합니다 (필수)</span>
            </label>
            <a
              href="/privacy/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="text-xs font-semibold text-[#263B53] underline-offset-2 hover:underline"
            >
              개인정보처리방침 전문 보기
            </a>
          </div>
          {errors.privacyAgreed && (
            <p className="text-xs font-medium text-red-700">{errors.privacyAgreed}</p>
          )}
        </div>

        {/* 전송 상태 안내 */}
        {submitStatus.type === 'success' && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-[#BFE0D9] bg-[#EFF7F5] p-4 text-sm text-[#1D4B43]"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#31966B]" aria-hidden="true" />
            <p>{submitStatus.message}</p>
          </div>
        )}

        {(submitStatus.type === 'needs_activation' || submitStatus.type === 'error') && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border border-[#EBD3AE] bg-[#FDF8EF] p-4 text-sm text-[#5C3B10]"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B46917]" aria-hidden="true" />
              <p className="leading-relaxed">{submitStatus.message}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-8">
              <a
                href={buildMailtoHref()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#263B53] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D2E42]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>작성 내용으로 이메일 앱 열기</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDraft}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
              >
                {copiedDraft ? (
                  <Check className="h-3.5 w-3.5 text-[#31966B]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#263B53]" aria-hidden="true" />
                )}
                <span>{copiedDraft ? '작성 내용 복사됨' : '문의 양식 전체 복사'}</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitStatus.type === 'submitting'}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-3.5 text-base font-bold text-white shadow-[0_2px_8px_rgba(38,59,83,0.16)] transition-colors hover:bg-[#1D2E42] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitStatus.type === 'submitting' ? '전송 중...' : '문의 보내기'}</span>
          </button>

          <a
            href={buildMailtoHref()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            <Mail className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>이메일 프로그램으로 보내기</span>
          </a>
        </div>
      </form>

      {/* 관련 안내 페이지 연결 */}
      <div className="flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-5 text-xs">
        <span className="font-semibold text-[#718096]">함께 확인하기:</span>
        <a
          href="/about/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/about');
          }}
          className="font-semibold text-[#263B53] hover:underline"
        >
          사이트 소개
        </a>
        <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
        <a
          href="/privacy/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/privacy');
          }}
          className="font-semibold text-[#263B53] hover:underline"
        >
          개인정보처리방침
        </a>
        <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
        <a
          href="/disclaimer/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/disclaimer');
          }}
          className="font-semibold text-[#263B53] hover:underline"
        >
          계산 기준 및 면책 안내
        </a>
      </div>
    </div>
  );
}
