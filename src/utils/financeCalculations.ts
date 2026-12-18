import {
  DEPOSIT_TAX_CONFIGS,
  DSR_INSTITUTION_LIMITS,
  STRESS_DSR_CONFIG,
} from '../config/financeRates';
import type {CalculationStep} from '../types/calculator';
import type {
  AmortizationScheduleRow,
  CardInstallmentInput,
  CardInstallmentResult,
  CardInstallmentRow,
  DepositInterestInput,
  DepositInterestResult,
  DsrExistingLoanItem,
  DsrInput,
  DsrResult,
  LoanComparisonInput,
  LoanComparisonResult,
  LoanInterestInput,
  LoanInterestResult,
  LoanRepaymentMethod,
} from '../types/expandedCalculators';
import {formatNumber, formatWon} from './formatters';

function getRepaymentMethodLabel(method: LoanRepaymentMethod): string {
  switch (method) {
    case 'equal-principal-interest':
      return '원리금균등상환';
    case 'equal-principal':
      return '원금균등상환';
    case 'bullet':
      return '만기일시상환';
  }
}

/** 공통 원리금 균등 상환 월 납입액 (거치 이후 상환 개월수 기준) */
export function computeEqualMonthlyPayment(
  principal: number,
  monthlyRate: number,
  repayMonths: number
): number {
  if (principal <= 0 || repayMonths <= 0) return 0;
  if (monthlyRate <= 0) return principal / repayMonths;
  const factor = Math.pow(1 + monthlyRate, repayMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

/** 공통 대출 상환 스케줄 생성 엔진 (원리금균등 / 원금균등 / 만기일시 + 거치기간 지원) */
export function buildAmortizationSchedule(params: {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  graceMonths: number;
  repaymentMethod: LoanRepaymentMethod;
}): AmortizationScheduleRow[] {
  const principal = Math.max(0, Math.round(params.principal));
  const termMonths = Math.max(1, Math.round(params.termMonths));
  const graceMonths =
    params.repaymentMethod === 'bullet'
      ? 0
      : Math.max(0, Math.min(termMonths - 1, Math.round(params.graceMonths)));
  const monthlyRate = Math.max(0, params.annualRatePercent) / 100 / 12;
  const repayMonths = Math.max(1, termMonths - graceMonths);

  const schedule: AmortizationScheduleRow[] = [];
  let remaining = principal;
  let cumulativeInterest = 0;

  const fixedEqualPayment =
    params.repaymentMethod === 'equal-principal-interest'
      ? computeEqualMonthlyPayment(principal, monthlyRate, repayMonths)
      : 0;
  const fixedPrincipalStep =
    params.repaymentMethod === 'equal-principal' ? Math.round(principal / repayMonths) : 0;

  for (let month = 1; month <= termMonths; month++) {
    const isGracePeriod = month <= graceMonths;
    const rawInterest = remaining * monthlyRate;
    const interestPayment = Math.round(rawInterest);
    let principalPayment = 0;

    if (params.repaymentMethod === 'bullet') {
      principalPayment = month === termMonths ? remaining : 0;
    } else if (isGracePeriod) {
      principalPayment = 0;
    } else if (params.repaymentMethod === 'equal-principal') {
      principalPayment = month === termMonths ? remaining : Math.min(remaining, fixedPrincipalStep);
    } else {
      // 원리금균등
      if (month === termMonths) {
        principalPayment = remaining;
      } else {
        const roundedTotal = Math.round(fixedEqualPayment);
        principalPayment = Math.max(0, Math.min(remaining, roundedTotal - interestPayment));
      }
    }

    remaining = Math.max(0, remaining - principalPayment);
    cumulativeInterest += interestPayment;

    schedule.push({
      month,
      principalPayment,
      interestPayment,
      totalPayment: principalPayment + interestPayment,
      remainingBalance: remaining,
      cumulativeInterest,
      isGracePeriod,
    });
  }

  return schedule;
}

/** 1. 대출이자 계산기 */
export function calculateLoanInterest(input: LoanInterestInput): LoanInterestResult {
  const schedule = buildAmortizationSchedule(input);
  const totalInterest = schedule.reduce((acc, row) => acc + row.interestPayment, 0);
  const totalRepayment = input.principal + totalInterest;
  const firstMonthPayment = schedule[0]?.totalPayment ?? 0;
  const lastRepaymentMonthPayment = schedule[schedule.length - 1]?.totalPayment ?? 0;
  const averageMonthlyPayment =
    schedule.length > 0 ? Math.round(totalRepayment / schedule.length) : 0;
  const interestToPrincipalPercent =
    input.principal > 0 ? Number(((totalInterest / input.principal) * 100).toFixed(2)) : 0;

  const methodLabel = getRepaymentMethodLabel(input.repaymentMethod);
  const afterGraceRow =
    schedule.find((r) => !r.isGracePeriod) ?? schedule[0];

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 대출 조건 및 월 이자율 환산',
      formula: `원금 ${formatWon(input.principal)} · 연 ${formatNumber(input.annualRatePercent, 2)}% (월 ${formatNumber(input.annualRatePercent / 12, 4)}%)`,
      resultText: `${input.termMonths}개월 (${methodLabel})`,
    },
    {
      label: '2단계 · 거치기간 및 초기 월 상환액',
      formula:
        input.graceMonths > 0 && input.repaymentMethod !== 'bullet'
          ? `거치 ${input.graceMonths}개월 이자만 납부 후 ${input.termMonths - input.graceMonths}개월 상환`
          : '1회차부터 약정 방식대로 상환 진행',
      resultText: `첫 달 ${formatWon(firstMonthPayment)}${
        input.graceMonths > 0 && afterGraceRow && input.repaymentMethod !== 'bullet'
          ? ` (거치 후 ${formatWon(afterGraceRow.totalPayment)})`
          : ''
      }`,
    },
    {
      label: '3단계 · 총 발생 이자 및 총 상환금액',
      formula: `원금 ${formatWon(input.principal)} + 총 이자 ${formatWon(totalInterest)}`,
      resultText: formatWon(totalRepayment),
    },
  ];

  const notes = [
    `${methodLabel} 기준으로 매월 말 원단위 반올림하여 월별 상환 스케줄을 계산했습니다.`,
    '실제 금융기관 대출 실행 시에는 대출 실행일 기준 일수 계산(일할 계산), 중도상환수수료, 인지세·보증료 및 금리 변동에 따라 실납부액이 달라질 수 있습니다.',
    input.repaymentMethod === 'bullet'
      ? '만기일시상환은 매달 이자만 납부하고 만기 월에 원금 전액을 상환하므로 총 이자 부담이 가장 큽니다.'
      : '거치기간을 길게 설정할수록 원금 상환 시작이 늦어져 거치기간 동안 추가 이자가 발생합니다.',
  ];

  return {
    principal: Math.round(input.principal),
    annualRatePercent: input.annualRatePercent,
    termMonths: input.termMonths,
    graceMonths: input.repaymentMethod === 'bullet' ? 0 : input.graceMonths,
    repaymentMethod: input.repaymentMethod,
    repaymentMethodLabel: methodLabel,
    firstMonthPayment,
    lastRepaymentMonthPayment,
    averageMonthlyPayment,
    totalInterest,
    totalRepayment,
    interestToPrincipalPercent,
    schedule,
    steps,
    notes,
  };
}

/** 2. 원리금균등·원금균등 비교 계산기 */
export function calculateLoanComparison(input: LoanComparisonInput): LoanComparisonResult {
  const epiSchedule = buildAmortizationSchedule({
    ...input,
    repaymentMethod: 'equal-principal-interest',
  });
  const epSchedule = buildAmortizationSchedule({
    ...input,
    repaymentMethod: 'equal-principal',
  });

  const summarize = (
    method: 'equal-principal-interest' | 'equal-principal',
    label: string,
    schedule: AmortizationScheduleRow[]
  ) => {
    const totalInterest = schedule.reduce((acc, row) => acc + row.interestPayment, 0);
    const totalRepayment = Math.round(input.principal) + totalInterest;
    const afterGraceRow = schedule.find((r) => !r.isGracePeriod) ?? schedule[0];
    return {
      method,
      label,
      firstMonthPayment: schedule[0]?.totalPayment ?? 0,
      afterGraceFirstPayment: afterGraceRow?.totalPayment ?? 0,
      lastMonthPayment: schedule[schedule.length - 1]?.totalPayment ?? 0,
      averageMonthlyPayment:
        schedule.length > 0 ? Math.round(totalRepayment / schedule.length) : 0,
      totalInterest,
      totalRepayment,
      schedule,
    };
  };

  const equalPayment = summarize('equal-principal-interest', '원리금균등상환', epiSchedule);
  const equalPrincipal = summarize('equal-principal', '원금균등상환', epSchedule);
  const interestSavingsWithEqualPrincipal =
    equalPayment.totalInterest - equalPrincipal.totalInterest;
  const firstMonthDifference =
    equalPrincipal.afterGraceFirstPayment - equalPayment.afterGraceFirstPayment;

  const monthlyComparisonRows = epiSchedule.map((row, idx) => ({
    month: row.month,
    epiPayment: row.totalPayment,
    epiInterest: row.interestPayment,
    epPayment: epSchedule[idx]?.totalPayment ?? 0,
    epInterest: epSchedule[idx]?.interestPayment ?? 0,
  }));

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 원리금균등 총 이자 및 매월 상환액',
      formula: `원금 ${formatWon(input.principal)} · 연 ${formatNumber(input.annualRatePercent, 2)}% · ${input.termMonths}개월`,
      resultText: `월 ${formatWon(equalPayment.afterGraceFirstPayment)} · 총 이자 ${formatWon(equalPayment.totalInterest)}`,
    },
    {
      label: '2단계 · 원금균등 총 이자 및 초기/말기 상환액',
      formula: '매월 원금 균등 상환 + 잔액 기준 이자 감소',
      resultText: `초기 ${formatWon(equalPrincipal.afterGraceFirstPayment)} → 말기 ${formatWon(equalPrincipal.lastMonthPayment)} · 총 이자 ${formatWon(equalPrincipal.totalInterest)}`,
    },
    {
      label: '3단계 · 두 방식 간 총 이자 차이',
      formula: `원리금균등 이자(${formatWon(equalPayment.totalInterest)}) - 원금균등 이자(${formatWon(equalPrincipal.totalInterest)})`,
      resultText: `원금균등 선택 시 ${formatWon(interestSavingsWithEqualPrincipal)} 이자 절감`,
    },
  ];

  const notes = [
    '원리금균등상환은 매달 내는 돈(원금+이자)이 일정해 가계 예산 세우기가 편하고 초기 상환 부담이 적습니다.',
    '원금균등상환은 초기에 원금을 더 많이 갚아나가므로 시간이 지날수록 월 납입금이 줄어들며 총 이자가 가장 적습니다.',
    '변동금리 대출이나 조기상환(중도상환) 계획 여부에 따라 유리한 상환 방식이 달라질 수 있습니다.',
  ];

  return {
    principal: Math.round(input.principal),
    annualRatePercent: input.annualRatePercent,
    termMonths: input.termMonths,
    graceMonths: input.graceMonths,
    equalPayment,
    equalPrincipal,
    interestSavingsWithEqualPrincipal,
    firstMonthDifference,
    monthlyComparisonRows,
    steps,
    notes,
  };
}

/** 3. 예금·적금 이자 계산기 */
export function calculateDepositInterest(input: DepositInterestInput): DepositInterestResult {
  const amount = Math.max(0, Math.round(input.amount));
  const termMonths = Math.max(1, Math.round(input.termMonths));
  const annualRate = Math.max(0, input.annualRatePercent) / 100;
  const monthlyRate = annualRate / 12;
  const taxSpec = DEPOSIT_TAX_CONFIGS[input.taxType];

  let totalPrincipal = 0;
  let rawPreTaxInterest = 0;

  if (input.productType === 'deposit') {
    totalPrincipal = amount;
    if (input.compoundingType === 'simple') {
      rawPreTaxInterest = totalPrincipal * annualRate * (termMonths / 12);
    } else {
      rawPreTaxInterest = totalPrincipal * (Math.pow(1 + monthlyRate, termMonths) - 1);
    }
  } else {
    totalPrincipal = amount * termMonths;
    if (input.compoundingType === 'simple') {
      // 정기적금 월단리: sum_{k=1..n} (amount * r * k/12) = amount * (r/12) * n(n+1)/2
      rawPreTaxInterest = amount * monthlyRate * ((termMonths * (termMonths + 1)) / 2);
    } else {
      // 정기적금 월복리: 초입납(매월 초 납입) 기준 sum_{k=1..n} amount*(1+r/12)^k - n*amount
      if (monthlyRate === 0) {
        rawPreTaxInterest = 0;
      } else {
        const fv =
          amount *
          ((Math.pow(1 + monthlyRate, termMonths) - 1) / monthlyRate) *
          (1 + monthlyRate);
        rawPreTaxInterest = fv - totalPrincipal;
      }
    }
  }

  const preTaxInterest = Math.round(rawPreTaxInterest);
  const incomeTax = Math.floor((preTaxInterest * taxSpec.incomeTaxRate) / 10) * 10;
  const localOrSpecialTax = Math.floor((preTaxInterest * taxSpec.localOrSpecialRate) / 10) * 10;
  const totalTax = incomeTax + localOrSpecialTax;
  const afterTaxInterest = Math.max(0, preTaxInterest - totalTax);
  const maturityAmount = totalPrincipal + afterTaxInterest;
  const effectiveAfterTaxYieldPercent =
    totalPrincipal > 0 && termMonths > 0
      ? Number(((afterTaxInterest / totalPrincipal) * (12 / termMonths) * 100).toFixed(2))
      : 0;

  const productLabel = input.productType === 'deposit' ? '정기예금' : '정기적금(월 정액)';
  const compLabel = input.compoundingType === 'simple' ? '단리' : '월복리';

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 총 납입 원금 확인',
      formula:
        input.productType === 'deposit'
          ? `거치 예치금 ${formatWon(amount)}`
          : `월 ${formatWon(amount)} × ${termMonths}개월`,
      resultText: formatWon(totalPrincipal),
    },
    {
      label: `2단계 · 세전 이자 계산 (${productLabel} · ${compLabel})`,
      formula:
        input.productType === 'deposit'
          ? `${compLabel} · 연 ${formatNumber(input.annualRatePercent, 2)}% · ${termMonths}개월`
          : `월 납입분별 잔여개월 비례 (${compLabel} · 연 ${formatNumber(input.annualRatePercent, 2)}%)`,
      resultText: formatWon(preTaxInterest),
    },
    {
      label: `3단계 · 이자 세금 공제 (${taxSpec.label})`,
      formula: `소득세/분리과세 ${formatWon(incomeTax)} + 지방세/농특세 ${formatWon(localOrSpecialTax)} (10원 미만 절사)`,
      resultText: `-${formatWon(totalTax)}`,
    },
    {
      label: '4단계 · 세후 만기 수령액',
      formula: `원금 ${formatWon(totalPrincipal)} + 세후 이자 ${formatWon(afterTaxInterest)}`,
      resultText: formatWon(maturityAmount),
    },
  ];

  const notes = [
    `${taxSpec.description} 기준으로 세금을 계산했습니다(원천징수 실무 기준 10원 미만 절사).`,
    input.productType === 'installment'
      ? '적금은 첫 달 납입분만 12개월분 이자가 붙고 마지막 달 납입분은 1개월분만 이자가 붙으므로 동일 금리 정기예금 대비 총 이자가 절반 수준(약 n+1 / 2n)입니다.'
      : '중도 해지 시 약정 금리보다 낮은 중도해지이율이 적용되며, 실제 은행 상품의 일수(365일 기준) 계산과 원 단위 차이가 날 수 있습니다.',
    '금융소득(이자·배당) 연간 합계액이 2,000만 원을 초과하는 경우 종합소득세 합산과세(금융소득종합과세) 대상이 됩니다.',
  ];

  return {
    productType: input.productType,
    amount,
    termMonths,
    annualRatePercent: input.annualRatePercent,
    compoundingType: input.compoundingType,
    taxType: input.taxType,
    taxRatePercent: taxSpec.totalTaxRatePercent,
    taxLabel: taxSpec.label,
    totalPrincipal,
    preTaxInterest,
    incomeTax,
    localOrSpecialTax,
    totalTax,
    afterTaxInterest,
    maturityAmount,
    effectiveAfterTaxYieldPercent,
    steps,
    notes,
  };
}

/** DSR 연간 원리금 상환액 계산 (금융위 DSR 산정 기준 근사) */
export function computeAnnualDebtService(params: {
  category: DsrExistingLoanItem['category'];
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  repaymentMethod: LoanRepaymentMethod;
}): number {
  const principal = Math.max(0, params.principal);
  if (principal <= 0) return 0;

  const effectiveMonths =
    params.category === 'credit'
      ? Math.max(12, Math.min(60, Math.round(params.termMonths) || 60))
      : Math.max(12, Math.round(params.termMonths) || 12);

  const annualRate = Math.max(0, params.annualRatePercent) / 100;
  const monthlyRate = annualRate / 12;

  if (params.repaymentMethod === 'bullet') {
    // 만기일시 신용대출 등: DSR 산정 시 표준 만기(신용 5년 등) 분할 상환 간주 반영 vs 이자만 구분
    const deemedYears = effectiveMonths / 12;
    return Math.round(principal / deemedYears + principal * annualRate);
  }

  if (params.repaymentMethod === 'equal-principal') {
    // 연간 원금 상환액 + 첫 1년 이자 평균(정밀 12개월 합산)
    const schedule = buildAmortizationSchedule({
      principal,
      annualRatePercent: params.annualRatePercent,
      termMonths: effectiveMonths,
      graceMonths: 0,
      repaymentMethod: 'equal-principal',
    });
    const firstYearTotal = schedule.slice(0, 12).reduce((s, r) => s + r.totalPayment, 0);
    return effectiveMonths >= 12 ? firstYearTotal : Math.round((firstYearTotal * 12) / effectiveMonths);
  }

  // 원리금균등
  const monthlyPay = computeEqualMonthlyPayment(principal, monthlyRate, effectiveMonths);
  return Math.round(monthlyPay * 12);
}

/** 4. DSR·스트레스 DSR 계산기 */
export function calculateDsr(input: DsrInput): DsrResult {
  const dsrLimitPercent = DSR_INSTITUTION_LIMITS[input.institutionType].limitPercent;
  const regionSpec = STRESS_DSR_CONFIG.baseRatesByRegion[input.regionType];
  const rateTypeSpec = STRESS_DSR_CONFIG.rateTypeMultipliers[input.newLoanRateType];

  const existingAnnualService = input.existingLoans.reduce((sum, loan) => {
    return (
      sum +
      computeAnnualDebtService({
        category: loan.category,
        principal: loan.balance,
        annualRatePercent: loan.annualRatePercent,
        termMonths: loan.remainingMonths,
        repaymentMethod: loan.repaymentMethod,
      })
    );
  }, 0);

  const existingCreditBalance = input.existingLoans
    .filter((l) => l.category === 'credit')
    .reduce((sum, l) => sum + Math.max(0, l.balance), 0);
  const totalCreditAfterNew =
    existingCreditBalance + (input.newLoanCategory === 'credit' ? Math.max(0, input.newLoanAmount) : 0);

  let rawRegionStress = 0;
  if (input.newLoanCategory === 'mortgage') {
    rawRegionStress = regionSpec.mortgageFloorRatePercent;
  } else if (input.newLoanCategory === 'credit') {
    rawRegionStress =
      totalCreditAfterNew > STRESS_DSR_CONFIG.creditLoanStressThresholdWon
        ? regionSpec.creditAddonRatePercent
        : 0;
  } else {
    rawRegionStress = regionSpec.creditAddonRatePercent;
  }

  const appliedStressAddonPercent = Number(
    (rawRegionStress * rateTypeSpec.multiplier).toFixed(2)
  );
  const appliedStressRatePercent = Number(
    (input.newLoanRatePercent + appliedStressAddonPercent).toFixed(2)
  );

  const newLoanBaseAnnualService = computeAnnualDebtService({
    category: input.newLoanCategory,
    principal: input.newLoanAmount,
    annualRatePercent: input.newLoanRatePercent,
    termMonths: input.newLoanTermMonths,
    repaymentMethod: input.newLoanRepaymentMethod,
  });

  const newLoanStressAnnualService = computeAnnualDebtService({
    category: input.newLoanCategory,
    principal: input.newLoanAmount,
    annualRatePercent: appliedStressRatePercent,
    termMonths: input.newLoanTermMonths,
    repaymentMethod: input.newLoanRepaymentMethod,
  });

  const totalBaseAnnualService = existingAnnualService + newLoanBaseAnnualService;
  const totalStressAnnualService = existingAnnualService + newLoanStressAnnualService;

  const annualIncome = Math.max(1, Math.round(input.annualIncome));
  const baseDsrPercent = Number(((totalBaseAnnualService / annualIncome) * 100).toFixed(2));
  const stressDsrPercent = Number(((totalStressAnnualService / annualIncome) * 100).toFixed(2));

  const maxTotalAnnualService = Math.floor(annualIncome * (dsrLimitPercent / 100));
  const remainingAnnualCapacity = Math.max(0, maxTotalAnnualService - existingAnnualService);

  // 스트레스 DSR 한도 내 추정 최대 대출금 이분 탐색
  let estimatedMaxNewLoanAtStressLimit = 0;
  if (remainingAnnualCapacity > 0) {
    let low = 0;
    let high = remainingAnnualCapacity * Math.max(1, input.newLoanTermMonths / 12);
    for (let i = 0; i < 40; i++) {
      const mid = Math.floor((low + high) / 2);
      const service = computeAnnualDebtService({
        category: input.newLoanCategory,
        principal: mid,
        annualRatePercent: appliedStressRatePercent,
        termMonths: input.newLoanTermMonths,
        repaymentMethod: input.newLoanRepaymentMethod,
      });
      if (service <= remainingAnnualCapacity) {
        estimatedMaxNewLoanAtStressLimit = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
  }

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 기존 대출 연간 원리금 상환액 합계',
      formula: `보유 대출 ${input.existingLoans.length}건 연간 원리금 합산`,
      resultText: formatWon(existingAnnualService),
    },
    {
      label: '2단계 · 스트레스 DSR 가산금리 산정 (참고 기준)',
      formula: `${regionSpec.label} · ${rateTypeSpec.label} → +${formatNumber(appliedStressAddonPercent, 2)}%p`,
      resultText: `스트레스 적용 금리 연 ${formatNumber(appliedStressRatePercent, 2)}%`,
    },
    {
      label: '3단계 · 스트레스 금리 적용 전·후 DSR 비교',
      formula: `적용 전 ${formatWon(totalBaseAnnualService)} vs 적용 후 ${formatWon(totalStressAnnualService)} (연소득 ${formatWon(annualIncome)})`,
      resultText: `적용 전 ${formatNumber(baseDsrPercent, 2)}% → 적용 후 ${formatNumber(stressDsrPercent, 2)}%`,
    },
  ];

  const notes = [
    `${STRESS_DSR_CONFIG.referenceLabel}을 참고한 예상치이며, 실제 금융기관 심사에서는 차주별 기존 대출 만기·금리유형·보증상품·LTV 및 은행 내부 산식에 따라 달라질 수 있습니다.`,
    input.newLoanCategory === 'credit' && totalCreditAfterNew <= STRESS_DSR_CONFIG.creditLoanStressThresholdWon
      ? '신용대출 총 잔액 1억 원 이하 구간으로 스트레스 가산금리 0%p가 적용되었습니다(1억 원 초과 시 가산금리 부과).'
      : '혼합형·주기형 금리를 선택하면 순수 변동금리 대비 스트레스 가산금리 반영 비율이 낮아져 대출 한도가 늘어납니다.',
    '전세자금대출(이자 상환분, 정책·보증 예외 포함), 중도금·이주비 대출, 서민금융상품(새희망홀씨·햇살론 등)은 DSR 적용 제외 또는 특례가 적용될 수 있습니다.',
  ];

  return {
    annualIncome: Math.round(input.annualIncome),
    institutionType: input.institutionType,
    dsrLimitPercent,
    regionType: input.regionType,
    existingAnnualService,
    newLoanBaseAnnualService,
    newLoanStressAnnualService,
    totalBaseAnnualService,
    totalStressAnnualService,
    baseDsrPercent,
    stressDsrPercent,
    appliedStressAddonPercent,
    appliedStressRatePercent,
    isWithinBaseLimit: baseDsrPercent <= dsrLimitPercent,
    isWithinStressLimit: stressDsrPercent <= dsrLimitPercent,
    estimatedMaxNewLoanAtStressLimit: Math.floor(estimatedMaxNewLoanAtStressLimit / 10_000) * 10_000,
    remainingAnnualCapacity,
    steps,
    notes,
  };
}

/** 5. 카드 할부 수수료 계산기 */
export function calculateCardInstallment(input: CardInstallmentInput): CardInstallmentResult {
  const paymentAmount = Math.max(0, Math.round(input.paymentAmount));
  const months = Math.max(2, Math.min(60, Math.round(input.installmentMonths)));
  const annualRate = Math.max(0, input.annualFeeRatePercent) / 100;

  // 유이자 기준(비교용) 먼저 계산: 원금 균등 분할 후 잔여 원금 × (연이율 / 12)
  const monthlyPrincipalBase = Math.floor(paymentAmount / months);
  const firstMonthRemainder = paymentAmount - monthlyPrincipalBase * months;

  let remainingCompare = paymentAmount;
  let totalInterestBearingFee = 0;
  for (let m = 1; m <= months; m++) {
    const fee = Math.round(remainingCompare * (annualRate / 12));
    const prin = m === 1 ? monthlyPrincipalBase + firstMonthRemainder : monthlyPrincipalBase;
    totalInterestBearingFee += fee;
    remainingCompare = Math.max(0, remainingCompare - prin);
  }

  const schedule: CardInstallmentRow[] = [];
  let remaining = paymentAmount;
  let totalFee = 0;

  for (let m = 1; m <= months; m++) {
    const principalPayment = m === 1 ? monthlyPrincipalBase + firstMonthRemainder : monthlyPrincipalBase;
    const feePayment = input.isInterestFree ? 0 : Math.round(remaining * (annualRate / 12));
    remaining = Math.max(0, remaining - principalPayment);
    totalFee += feePayment;

    schedule.push({
      month: m,
      principalPayment,
      feePayment,
      totalPayment: principalPayment + feePayment,
      remainingBalance: remaining,
    });
  }

  const totalPayable = paymentAmount + totalFee;
  const firstMonthTotal = schedule[0]?.totalPayment ?? 0;
  const averageMonthlyTotal = Math.round(totalPayable / months);

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 매월 청구 할부 원금 산정',
      formula: `${formatWon(paymentAmount)} ÷ ${months}개월 (10원·1원 단수 첫 회 합산)`,
      resultText: `기본 월 ${formatWon(monthlyPrincipalBase)}`,
    },
    {
      label: '2단계 · 할부 수수료 합계',
      formula: input.isInterestFree
        ? '무이자 할부 적용 (수수료 0원)'
        : `매월 잔여 할부 원금 × 연 ${formatNumber(input.annualFeeRatePercent, 2)}% ÷ 12`,
      resultText: formatWon(totalFee),
    },
    {
      label: '3단계 · 유이자 vs 무이자 비교',
      formula: `유이자(${formatNumber(input.annualFeeRatePercent, 2)}%) 예상 수수료 ${formatWon(totalInterestBearingFee)} vs 무이자 0원`,
      resultText: `총 납부 ${formatWon(totalPayable)}`,
    },
  ];

  const notes = [
    '카드사·회원 등급·결제일과 이용일 간 일수 차이·부분 무이자(예: 1~3회차 고객 부담 후 면제)에 따라 실제 명세서 청구액 및 단수 처리가 다를 수 있습니다.',
    '첫 회차 원금에는 나눗셈으로 남은 원 단위 끝수(예: 1원~99원 등)가 합산되는 일반 카드사 청구조건을 반영했습니다.',
    '할부 수수료율이 부담되는 경우 카드사의 부분 무이자 행사나 일시불+선결제 조건을 함께 비교해 보시기 바랍니다.',
  ];

  return {
    paymentAmount,
    installmentMonths: months,
    annualFeeRatePercent: input.annualFeeRatePercent,
    isInterestFree: input.isInterestFree,
    monthlyPrincipalBase,
    firstMonthTotal,
    averageMonthlyTotal,
    totalFee,
    totalPayable,
    interestBearingTotalFeeForComparison: totalInterestBearingFee,
    schedule,
    steps,
    notes,
  };
}
