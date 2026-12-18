import {
  ACQUISITION_TAX_CONFIG,
  AREA_CONVERSION_CONSTANTS,
  HOUSING_RENT_BROKERAGE_BRACKETS,
  HOUSING_SALE_BROKERAGE_BRACKETS,
  REAL_ESTATE_LTV_RULES,
} from '../config/realEstateRates';
import type {CalculationStep} from '../types/calculator';
import type {
  AcquisitionTaxInput,
  AcquisitionTaxResult,
  AreaConverterInput,
  AreaConverterResult,
  JeonseLoanInput,
  JeonseLoanResult,
  JeonseVsRentInput,
  JeonseVsRentResult,
  MortgageInput,
  MortgageResult,
  RealEstateFeeInput,
  RealEstateFeeResult,
} from '../types/expandedCalculators';
import {buildAmortizationSchedule, computeAnnualDebtService} from './financeCalculations';
import {formatNumber, formatWon} from './formatters';

function getOneHomeAcquisitionRatePercent(price: number): number {
  if (price <= 600_000_000) return 1.0;
  if (price > 900_000_000) return 3.0;
  // 지방세법 제11조 제1항 제8호: (취득가액(억) * 2/3 - 3)% 소수점 둘째자리 반올림
  const eok = price / 100_000_000;
  const raw = (eok * 2) / 3 - 3;
  return Number(Math.max(1.0, Math.min(3.0, raw)).toFixed(2));
}

/** 1. 주택담보대출 계산기 (LTV·DSR 분리 산출 + 상환 스케줄 요약 + 취득 부대비용 참고) */
export function calculateMortgage(input: MortgageInput): MortgageResult {
  const price = Math.max(0, Math.round(input.propertyPrice));
  const ownCash = Math.max(0, Math.round(input.ownCash));
  const desiredLoan = Math.max(0, Math.round(input.desiredLoanAmount));
  const termMonths = Math.max(12, Math.round(input.termYears * 12));

  // 1) LTV 한도 계산
  const rule = REAL_ESTATE_LTV_RULES[input.regionType];
  let ltvMaxPercent = 0;
  if (input.isFirstTimeBuyer && input.housingCount === 'none') {
    ltvMaxPercent = rule.firstTime;
  } else {
    ltvMaxPercent = rule[input.housingCount];
  }

  let ltvMaxLoanAmount = Math.floor((price * (ltvMaxPercent / 100)) / 10_000) * 10_000;
  let ltvCapWon: number | null = null;

  if (input.isFirstTimeBuyer && input.housingCount === 'none') {
    ltvCapWon = rule.firstTimeCapWon;
    ltvMaxLoanAmount = Math.min(ltvMaxLoanAmount, rule.firstTimeCapWon);
  }
  if (input.regionType === 'regulated' && ltvMaxPercent > 0) {
    const capSpec =
      REAL_ESTATE_LTV_RULES.regulatedPriceCaps.find((c) => price <= c.maxPrice) ??
      REAL_ESTATE_LTV_RULES.regulatedPriceCaps[2];
    ltvCapWon = ltvCapWon ? Math.min(ltvCapWon, capSpec.capWon) : capSpec.capWon;
    ltvMaxLoanAmount = Math.min(ltvMaxLoanAmount, capSpec.capWon);
  }

  // 2) DSR 한도 계산 (은행권 40% · 규제/수도권 3.0% vs 비규제 0.75% 스트레스 참고)
  const dsrLimitPercent = 40;
  const stressAddonPercent = input.regionType === 'regulated' ? 3.0 : 0.75;
  const stressTestRate = input.annualRatePercent + stressAddonPercent;
  const maxAnnualTotalService = Math.floor(
    Math.max(0, input.annualIncome) * (dsrLimitPercent / 100)
  );
  const dsrMaxAnnualServiceForNewLoan = Math.max(
    0,
    maxAnnualTotalService - Math.max(0, input.existingAnnualDebtService)
  );

  let dsrMaxLoanAmount: number | null = null;
  if (input.annualIncome > 0) {
    let low = 0;
    let high = price > 0 ? price : 2_000_000_000;
    let best = 0;
    for (let i = 0; i < 40; i++) {
      const mid = Math.floor((low + high) / 2);
      const service = computeAnnualDebtService({
        category: 'mortgage',
        principal: mid,
        annualRatePercent: stressTestRate,
        termMonths,
        repaymentMethod: input.repaymentMethod,
      });
      if (service <= dsrMaxAnnualServiceForNewLoan) {
        best = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    dsrMaxLoanAmount = Math.floor(best / 10_000) * 10_000;
  }

  const recommendedMaxLoanAmount =
    dsrMaxLoanAmount !== null
      ? Math.min(ltvMaxLoanAmount, dsrMaxLoanAmount)
      : ltvMaxLoanAmount;

  const appliedLoanForRepayment = desiredLoan > 0 ? desiredLoan : recommendedMaxLoanAmount;
  const schedule = buildAmortizationSchedule({
    principal: appliedLoanForRepayment,
    annualRatePercent: input.annualRatePercent,
    termMonths,
    graceMonths: 0,
    repaymentMethod: input.repaymentMethod,
  });

  const firstMonthPayment = schedule[0]?.totalPayment ?? 0;
  const lastMonthPayment = schedule[schedule.length - 1]?.totalPayment ?? 0;
  const totalInterest = schedule.reduce((s, r) => s + r.interestPayment, 0);
  const totalRepayment = appliedLoanForRepayment + totalInterest;

  // 취득세(1주택 일반 기준) + 법정 상한 중개보수 참고치
  const refAcqTax = calculateAcquisitionTax({
    propertyType: 'housing',
    buyerType: 'individual',
    housingCount: input.housingCount === 'multi' ? '3' : input.housingCount === 'one_keep' ? '2' : '1',
    isRegulatedArea: input.regionType === 'regulated',
    isFirstTimeBuyer: input.isFirstTimeBuyer,
    isYoungFirstTimeOrDepopulation: false,
    areaTier: 'under_85',
    purchasePrice: price,
    hasSpecialExemptionPossibility: false,
  }).totalTax;

  const totalRequiredCashWithPurchase = Math.max(0, price - appliedLoanForRepayment) + refAcqTax;
  const cashShortfallOrSurplus = ownCash - totalRequiredCashWithPurchase;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · LTV(담보인정비율) 기준 최대 한도',
      formula: `${formatWon(price)} × ${ltvMaxPercent}%${
        ltvCapWon ? ` (정책 상한 ${formatWon(ltvCapWon)} 적용)` : ''
      }`,
      resultText: formatWon(ltvMaxLoanAmount),
    },
    {
      label: '2단계 · 스트레스 DSR(40%) 기준 추정 한도',
      formula:
        dsrMaxLoanAmount !== null
          ? `연소득 ${formatWon(input.annualIncome)} · 스트레스 금리 ${formatNumber(
              stressTestRate,
              2
            )}% 반영`
          : '연소득 미입력 (LTV 기준만 산정)',
      resultText: dsrMaxLoanAmount !== null ? formatWon(dsrMaxLoanAmount) : '연소득 입력 시 산정',
    },
    {
      label: '3단계 · 실행 대출금 기준 월 상환액',
      formula: `${formatWon(appliedLoanForRepayment)} · 연 ${formatNumber(
        input.annualRatePercent,
        2
      )}% · ${input.termYears}년 (${
        input.repaymentMethod === 'equal-principal-interest' ? '원리금균등' : '원금균등'
      })`,
      resultText: `첫 달 ${formatWon(firstMonthPayment)}`,
    },
    {
      label: '4단계 · 자기자본 및 취득세 포함 필요 자금 점검',
      formula: `매매가 차액(${formatWon(Math.max(0, price - appliedLoanForRepayment))}) + 참고 취득세(${formatWon(refAcqTax)})`,
      resultText: `필요 자기자본 ${formatWon(totalRequiredCashWithPurchase)}`,
    },
  ];

  const notes = [
    'LTV(주택가격 기준 담보 비율)와 DSR(연소득 기준 상환 능력)은 서로 독립적인 규제 한도이며, 실제 대출 가능 금액은 두 한도 중 더 적은 금액과 방공제(소액임차보증금 차감) 등을 반영해 결정됩니다.',
    '스트레스 DSR은 변동형 기준(규제/수도권 3.0%, 지방 0.75%)을 참고 적용했으며, 5년 혼합형·주기형 선택 시 한도가 더 늘어날 수 있습니다.',
    '취득 부대비용에는 취득세(전용 85㎡ 이하 참고치) 외에 부동산 중개보수·등기 법무사 비용·국민주택채권 할인 비용이 별도로 발생합니다.',
  ];

  return {
    propertyPrice: price,
    ownCash,
    desiredLoanAmount: desiredLoan,
    ltvMaxPercent,
    ltvCapWon,
    ltvMaxLoanAmount,
    dsrLimitPercent,
    stressAddonPercent,
    dsrMaxAnnualServiceForNewLoan,
    dsrMaxLoanAmount,
    recommendedMaxLoanAmount,
    appliedLoanForRepayment,
    firstMonthPayment,
    lastMonthPayment,
    totalInterest,
    totalRepayment,
    totalRequiredCashWithPurchase,
    cashShortfallOrSurplus,
    estimatedAcquisitionTaxRef: refAcqTax,
    steps,
    notes,
  };
}

/** 2. 전세자금대출 이자 계산기 */
export function calculateJeonseLoan(input: JeonseLoanInput): JeonseLoanResult {
  const deposit = Math.max(0, Math.round(input.jeonseDeposit));
  const loanAmount = Math.max(0, Math.round(input.loanAmount));
  const ownCapital = Math.max(0, Math.round(input.ownCapital));
  const termMonths = Math.max(1, Math.round(input.termMonths));

  const schedule = buildAmortizationSchedule({
    principal: loanAmount,
    annualRatePercent: input.annualRatePercent,
    termMonths,
    graceMonths: 0,
    repaymentMethod: input.repaymentMethod,
  });

  const annualInterest = Math.round(loanAmount * (input.annualRatePercent / 100));
  const firstMonthInterest = schedule[0]?.interestPayment ?? 0;
  const firstMonthTotalPayment = schedule[0]?.totalPayment ?? 0;
  const totalInterest = schedule.reduce((s, r) => s + r.interestPayment, 0);
  const totalRepayment = loanAmount + totalInterest;
  const loanRatioPercent =
    deposit > 0 ? Number(((loanAmount / deposit) * 100).toFixed(1)) : 0;
  const depositShortfallOrSurplus = ownCapital + loanAmount - deposit;

  const baseSteps = [0.7, 0.85, 1.0, 1.15].map((ratio) => {
    const rawAmt = Math.round((loanAmount * ratio) / 1_000_000) * 1_000_000;
    const amt = Math.max(10_000_000, rawAmt);
    const ann = Math.round(amt * (input.annualRatePercent / 100));
    const mon = Math.round(ann / 12);
    const tot =
      input.repaymentMethod === 'bullet'
        ? mon * termMonths
        : buildAmortizationSchedule({
            principal: amt,
            annualRatePercent: input.annualRatePercent,
            termMonths,
            graceMonths: 0,
            repaymentMethod: input.repaymentMethod,
          }).reduce((s, r) => s + r.interestPayment, 0);
    return {
      loanAmount: amt,
      monthlyInterest: mon,
      annualInterest: ann,
      totalInterest: tot,
    };
  });

  const methodLabel =
    input.repaymentMethod === 'bullet'
      ? '만기일시상환(이자만 납부)'
      : input.repaymentMethod === 'equal-principal-interest'
        ? '원리금균등상환'
        : '원금균등상환';

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 전세보증금 대비 대출 비중 확인',
      formula: `대출금 ${formatWon(loanAmount)} ÷ 보증금 ${formatWon(deposit)}`,
      resultText: `${formatNumber(loanRatioPercent, 1)}% (자기자본 ${formatWon(ownCapital)})`,
    },
    {
      label: `2단계 · 월 이자 및 월 상환액 (${methodLabel})`,
      formula: `연 ${formatNumber(input.annualRatePercent, 2)}% · 연간 이자 약 ${formatWon(annualInterest)}`,
      resultText: `첫 달 이자 ${formatWon(firstMonthInterest)} (총 납입 ${formatWon(firstMonthTotalPayment)})`,
    },
    {
      label: `3단계 · 계약 기간(${termMonths}개월) 총 이자`,
      formula: `${termMonths}개월 동안 누적 발생 이자`,
      resultText: formatWon(totalInterest),
    },
  ];

  const notes = [
    '전세자금대출은 대부분 만기일시상환 방식으로 매달 이자만 납부하며, 버팀목전세자금대출이나 은행별 상품에 따라 보증료(HUG·HF·SGI)가 별도로 부과됩니다.',
    '전세대출 한도는 보증기관(HUG·HF·SGI)별 보증비율(보통 임차보증금의 80% 이내 등)과 본인 소득·기존 대출에 따라 달라집니다.',
    '보증금과 대출금·자기자본 합계가 일치하지 않는 경우 계약금 및 잔금 부족/여유 자금을 미리 점검하세요.',
  ];

  return {
    jeonseDeposit: deposit,
    loanAmount,
    ownCapital,
    loanRatioPercent,
    annualInterest,
    firstMonthInterest,
    firstMonthTotalPayment,
    totalInterest,
    totalRepayment,
    depositShortfallOrSurplus,
    rangeComparisons: baseSteps,
    steps,
    notes,
  };
}

/** 3. 전세 vs 월세 비교 계산기 */
export function calculateJeonseVsRent(input: JeonseVsRentInput): JeonseVsRentResult {
  const jeonseDeposit = Math.max(0, Math.round(input.jeonseDeposit));
  const jeonseLoanAmount = Math.min(jeonseDeposit, Math.max(0, Math.round(input.jeonseLoanAmount)));
  const jeonseOwnCash = Math.max(0, jeonseDeposit - jeonseLoanAmount);
  const jeonseMonthlyLoanInterest = Math.round(
    (jeonseLoanAmount * (input.jeonseLoanRatePercent / 100)) / 12
  );
  const jeonseMonthlyOpportunityCost = Math.round(
    (jeonseOwnCash * (input.opportunityCostRatePercent / 100)) / 12
  );
  const jeonseMonthlyTotalCost =
    jeonseMonthlyLoanInterest +
    jeonseMonthlyOpportunityCost +
    Math.round(input.monthlyManagementFeeDiff);

  const rentDeposit = Math.max(0, Math.round(input.monthlyRentDeposit));
  const rentLoanAmount = Math.min(rentDeposit, Math.max(0, Math.round(input.monthlyRentLoanAmount)));
  const rentOwnCash = Math.max(0, rentDeposit - rentLoanAmount);
  const rentMonthlyRent = Math.max(0, Math.round(input.monthlyRentAmount));
  const rentMonthlyLoanInterest = Math.round(
    (rentLoanAmount * (input.monthlyRentLoanRatePercent / 100)) / 12
  );
  const rentMonthlyOpportunityCost = Math.round(
    (rentOwnCash * (input.opportunityCostRatePercent / 100)) / 12
  );
  const rentMonthlyTotalCost =
    rentMonthlyRent + rentMonthlyLoanInterest + rentMonthlyOpportunityCost;

  const months = Math.max(1, Math.round(input.residenceMonths));
  const jeonsePeriodTotalCost = jeonseMonthlyTotalCost * months;
  const rentPeriodTotalCost = rentMonthlyTotalCost * months;
  const monthlyCostDifference = Math.abs(jeonseMonthlyTotalCost - rentMonthlyTotalCost);
  const totalPeriodCostDifference = Math.abs(jeonsePeriodTotalCost - rentPeriodTotalCost);

  const cheaperOption =
    jeonseMonthlyTotalCost < rentMonthlyTotalCost
      ? 'jeonse'
      : rentMonthlyTotalCost < jeonseMonthlyTotalCost
        ? 'rent'
        : 'equal';

  const depositGap = jeonseDeposit - rentDeposit;
  const impliedConversionRatePercent =
    depositGap > 0 ? Number((((rentMonthlyRent * 12) / depositGap) * 100).toFixed(2)) : 0;

  const rateSensitivityRows = [-1.0, 0, 1.0, 2.0].map((delta) => {
    const r = Math.max(0, Number((input.jeonseLoanRatePercent + delta).toFixed(2)));
    const jMonthly =
      Math.round((jeonseLoanAmount * (r / 100)) / 12) +
      jeonseMonthlyOpportunityCost +
      Math.round(input.monthlyManagementFeeDiff);
    const rMonthly =
      rentMonthlyRent +
      Math.round((rentLoanAmount * (r / 100)) / 12) +
      rentMonthlyOpportunityCost;
    return {
      ratePercent: r,
      jeonseMonthly: jMonthly,
      rentMonthly: rMonthly,
      winnerLabel:
        jMonthly < rMonthly
          ? `전세 유리 (-${formatWon(rMonthly - jMonthly)})`
          : rMonthly < jMonthly
            ? `월세 유리 (-${formatWon(jMonthly - rMonthly)})`
            : '동일',
    };
  });

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 전세 월 실질 주거비용',
      formula: `대출이자 ${formatWon(jeonseMonthlyLoanInterest)} + 자기자본 기회비용 ${formatWon(jeonseMonthlyOpportunityCost)}`,
      resultText: `월 ${formatWon(jeonseMonthlyTotalCost)}`,
    },
    {
      label: '2단계 · 월세 월 실질 주거비용',
      formula: `월세 ${formatWon(rentMonthlyRent)} + 보증금 대출이자 ${formatWon(rentMonthlyLoanInterest)} + 기회비용 ${formatWon(rentMonthlyOpportunityCost)}`,
      resultText: `월 ${formatWon(rentMonthlyTotalCost)}`,
    },
    {
      label: `3단계 · ${months}개월 총 주거비용 비교`,
      formula: `전세 ${formatWon(jeonsePeriodTotalCost)} vs 월세 ${formatWon(rentPeriodTotalCost)}`,
      resultText:
        cheaperOption === 'equal'
          ? '두 조건의 총 비용 동일'
          : `${cheaperOption === 'jeonse' ? '전세' : '월세'}가 총 ${formatWon(totalPeriodCostDifference)} 유리`,
    },
  ];

  const notes = [
    '월세만 비교하지 않고 전세·월세 보증금에 묶이는 자기자본의 기회비용(예금 금리 등)과 대출 이자를 함께 반영해 실질 주거비용을 계산했습니다.',
    impliedConversionRatePercent > 0
      ? `보증금 차액(${formatWon(depositGap)}) 대비 월세의 암묵적 전월세전환율은 연 ${formatNumber(
          impliedConversionRatePercent,
          2
        )}% 수준입니다.`
      : '월세의 경우 연말정산 월세 세액공제(총급여 8,000만 원 이하 무주택 세대주 등 요건 충족 시 15%~17%) 혜택이 있으면 실질 부담이 더 줄어듭니다.',
    '전세는 보증금 반환보증 가입료(HUG 등)와 계약 종료 시 보증금 회수 안정성도 함께 고려하시기 바랍니다.',
  ];

  return {
    jeonseMonthlyLoanInterest,
    jeonseOwnCash,
    jeonseMonthlyOpportunityCost,
    jeonseMonthlyTotalCost,
    rentMonthlyRent,
    rentMonthlyLoanInterest,
    rentOwnCash,
    rentMonthlyOpportunityCost,
    rentMonthlyTotalCost,
    cheaperOption,
    monthlyCostDifference,
    totalPeriodCostDifference,
    jeonsePeriodTotalCost,
    rentPeriodTotalCost,
    impliedConversionRatePercent,
    rateSensitivityRows,
    steps,
    notes,
  };
}

/** 4. 부동산 중개보수 계산기 */
export function calculateRealEstateFee(input: RealEstateFeeInput): RealEstateFeeResult {
  const amount = Math.max(0, Math.round(input.transactionAmount));
  const monthlyRent = Math.max(0, Math.round(input.monthlyRent));

  let conversionUsed100vs70: RealEstateFeeResult['conversionUsed100vs70'] = 'none';
  let baseAmount = amount;

  if (input.transactionType === 'monthly') {
    const standard100 = amount + monthlyRent * 100;
    if (standard100 < 50_000_000) {
      conversionUsed100vs70 = 'x70';
      baseAmount = amount + monthlyRent * 70;
    } else {
      conversionUsed100vs70 = 'x100';
      baseAmount = standard100;
    }
  }

  let maxRatePercent = 0.4;
  let capLimitAmount: number | null = null;
  let bracketLabel = '';

  if (input.propertyType === 'housing') {
    const brackets =
      input.transactionType === 'sale'
        ? HOUSING_SALE_BROKERAGE_BRACKETS
        : HOUSING_RENT_BROKERAGE_BRACKETS;
    const matched =
      brackets.find((b) => baseAmount < b.maxAmountExclusive) ?? brackets[brackets.length - 1];
    maxRatePercent = matched.maxRatePercent;
    capLimitAmount = matched.capLimitAmount;
    bracketLabel = `주택 ${input.transactionType === 'sale' ? '매매' : '임대차'} (${matched.label})`;
  } else if (input.propertyType === 'officetel_residential') {
    maxRatePercent = input.transactionType === 'sale' ? 0.5 : 0.4;
    bracketLabel = '주거용 오피스텔 (85㎡ 이하·일정 설비 충족)';
  } else {
    maxRatePercent = 0.9;
    bracketLabel = '상가·토지·업무용 오피스텔 (0.9% 이내 협의)';
  }

  const rawMaxFee = Math.round(baseAmount * (maxRatePercent / 100));
  const statutoryMaxFee =
    capLimitAmount !== null ? Math.min(rawMaxFee, capLimitAmount) : rawMaxFee;

  const appliedRatePercent =
    input.agreedRatePercent !== null &&
    Number.isFinite(input.agreedRatePercent) &&
    input.agreedRatePercent >= 0
      ? Math.min(maxRatePercent, input.agreedRatePercent)
      : maxRatePercent;

  const rawAppliedFee = Math.round(baseAmount * (appliedRatePercent / 100));
  const baseBrokerageFee =
    input.agreedRatePercent !== null
      ? capLimitAmount !== null && appliedRatePercent >= maxRatePercent
        ? Math.min(rawAppliedFee, capLimitAmount)
        : rawAppliedFee
      : statutoryMaxFee;

  const vatRate = input.includeVat ? Math.max(0, input.vatRatePercent) : 0;
  const vatAmount = Math.round(baseBrokerageFee * (vatRate / 100));
  const totalFeeWithVat = baseBrokerageFee + vatAmount;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 거래금액(환산보증금) 산정',
      formula:
        input.transactionType === 'monthly'
          ? conversionUsed100vs70 === 'x70'
            ? `보증금 + (월세 × 100)이 5천만 원 미만 → 보증금 ${formatWon(amount)} + 월세×70 (${formatWon(monthlyRent * 70)})`
            : `보증금 ${formatWon(amount)} + (월세 ${formatWon(monthlyRent)} × 100)`
          : `입력된 ${input.transactionType === 'sale' ? '매매가' : '전세보증금'} 기준`,
      resultText: formatWon(baseAmount),
    },
    {
      label: `2단계 · 법정 상한요율 및 한도 확인 (${bracketLabel})`,
      formula: `상한요율 ${formatNumber(maxRatePercent, 2)}%${
        capLimitAmount ? ` · 법정 한도액 ${formatWon(capLimitAmount)}` : ''
      }`,
      resultText: `상한 보수 ${formatWon(statutoryMaxFee)}`,
    },
    {
      label: '3단계 · 협의 보수 및 부가가치세(10%) 반영',
      formula: `보수 ${formatWon(baseBrokerageFee)} (${formatNumber(appliedRatePercent, 2)}%) + 부가세 ${formatWon(vatAmount)}`,
      resultText: formatWon(totalFeeWithVat),
    },
  ];

  const notes = [
    '공인중개사법상 중개보수는 각 시·도 조례에서 정한 상한요율 범위 안에서 중개의뢰인과 개업공인중개사가 협의하여 정합니다(상한 초과 수수는 위법).',
    '월세 계약은 보증금+(월세×100)을 환산보증금으로 사용하며, 이 금액이 5,000만 원 미만일 때는 보증금+(월세×70)으로 계산합니다.',
    '개업공인중개사가 일반과세자인 경우 중개보수의 10% 부가가치세를 별도 청구할 수 있고, 간이과세자 여부는 사업자등록·영수증을 확인해야 합니다.',
    '주거용 오피스텔 특례(매매 0.5%·임대 0.4%)는 전용면적 85㎡ 이하이면서 상하수도·전용입식부엌·수세식화장실·목욕시설을 갖춘 경우에 적용되며, 그 외 오피스텔은 0.9% 이내 협의 대상입니다.',
  ];

  return {
    propertyType: input.propertyType,
    transactionType: input.transactionType,
    conversionUsed100vs70,
    calculatedBaseAmount: baseAmount,
    maxRatePercent,
    capLimitAmount,
    statutoryMaxFee,
    appliedRatePercent,
    baseBrokerageFee,
    vatAmount,
    totalFeeWithVat,
    steps,
    notes,
  };
}

/** 5. 부동산 취득세 계산기 */
export function calculateAcquisitionTax(input: AcquisitionTaxInput): AcquisitionTaxResult {
  const price = Math.max(0, Math.round(input.purchasePrice));

  let acqRate = 1.0;
  let eduRate = 0.1;
  let ruralRate = 0;
  let rateLabel = '';

  if (input.propertyType !== 'housing') {
    const spec = ACQUISITION_TAX_CONFIG.nonHousingRates[input.propertyType];
    acqRate = spec.acqRate;
    eduRate = spec.eduRate;
    ruralRate = spec.ruralRate;
    rateLabel = spec.label;
  } else if (input.buyerType === 'corporate') {
    acqRate = 12.0;
    eduRate = 0.4;
    ruralRate = input.areaTier === 'over_85' ? 1.0 : 0;
    rateLabel = '법인 주택 취득 중과 (12%)';
  } else if (
    (input.isRegulatedArea && input.housingCount === '2') ||
    (!input.isRegulatedArea && input.housingCount === '3')
  ) {
    acqRate = 8.0;
    eduRate = 0.4;
    ruralRate = input.areaTier === 'over_85' ? 0.6 : 0;
    rateLabel = input.isRegulatedArea ? '조정대상지역 2주택 중과 (8%)' : '비조정지역 3주택 중과 (8%)';
  } else if (
    (input.isRegulatedArea && (input.housingCount === '3' || input.housingCount === '4_or_more')) ||
    (!input.isRegulatedArea && input.housingCount === '4_or_more')
  ) {
    acqRate = 12.0;
    eduRate = 0.4;
    ruralRate = input.areaTier === 'over_85' ? 1.0 : 0;
    rateLabel = '다주택 최고 중과 (12%)';
  } else {
    // 1주택 일반 세율 (비조정 2주택 포함)
    acqRate = getOneHomeAcquisitionRatePercent(price);
    eduRate = Number((acqRate * 0.1).toFixed(3));
    ruralRate = input.areaTier === 'over_85' ? 0.2 : 0;
    rateLabel = `일반 유상거래 세율 (${formatNumber(acqRate, 2)}%)`;
  }

  const rawAcquisitionTax = Math.floor(price * (acqRate / 100));
  let firstTimeReductionAmount = 0;

  if (
    input.propertyType === 'housing' &&
    input.buyerType === 'individual' &&
    input.housingCount === '1' &&
    input.isFirstTimeBuyer &&
    price <= ACQUISITION_TAX_CONFIG.firstTimeMaxPriceWon
  ) {
    const cap = input.isYoungFirstTimeOrDepopulation
      ? ACQUISITION_TAX_CONFIG.firstTimeYoungOrDepopCapWon
      : ACQUISITION_TAX_CONFIG.firstTimeGeneralCapWon;
    firstTimeReductionAmount = Math.min(rawAcquisitionTax, cap);
  }

  const acquisitionTax = Math.max(0, rawAcquisitionTax - firstTimeReductionAmount);
  // 지방교육세는 원칙적 표준산출세액 기반 비율 또는 중과 고정률
  const localEducationTax = Math.floor(price * (eduRate / 100));
  const ruralSpecialTax = Math.floor(price * (ruralRate / 100));
  const totalTax = acquisitionTax + localEducationTax + ruralSpecialTax;
  const effectiveTotalRatePercent =
    price > 0 ? Number(((totalTax / price) * 100).toFixed(2)) : 0;

  const needsLocalConfirmation = input.hasSpecialExemptionPossibility;
  const confirmationNotice = needsLocalConfirmation
    ? '일시적 2주택, 지방 저가주택·공시가격 1억 원(또는 비규제 지방 2억 원) 이하 제외, 신혼·출산·농지 자경 감면 등 개별 특례는 지자체 세무과 또는 위택스(Wetax)를 통해 실제 요건 충족 여부를 반드시 확인하세요.'
    : undefined;

  const steps: CalculationStep[] = [
    {
      label: `1단계 · 취득세율 적용 (${rateLabel})`,
      formula: `${formatWon(price)} × ${formatNumber(acqRate, 2)}%${
        firstTimeReductionAmount > 0 ? ` - 생애최초 감면 ${formatWon(firstTimeReductionAmount)}` : ''
      }`,
      resultText: formatWon(acquisitionTax),
    },
    {
      label: '2단계 · 지방교육세 및 농어촌특별세',
      formula: `지방교육세(${formatNumber(eduRate, 3)}%) ${formatWon(localEducationTax)} + 농특세(${formatNumber(ruralRate, 2)}%) ${formatWon(ruralSpecialTax)}`,
      resultText: formatWon(localEducationTax + ruralSpecialTax),
    },
    {
      label: '3단계 · 총 예상 납부 세액 합계',
      formula: '취득세 + 지방교육세 + 농어촌특별세',
      resultText: formatWon(totalTax),
    },
  ];

  const notes = [
    '전용면적 85㎡ 이하 주택은 농어촌특별세가 비과세(0%)이며, 85㎡ 초과 주택은 세율에 따라 0.2%(일반)·0.6%(8% 중과)·1.0%(12% 중과)가 부과됩니다.',
    '생애최초 주택 구입 감면(취득가액 12억 원 이하)은 기본 최대 200만 원(출산·양육, 인구감소지역 등 특정 요건 최대 300만 원~500만 원)까지 적용되며 추징 요건(3개월 내 전입 등)이 있습니다.',
    '다주택자 여부 판정은 세대 합산 주택 수(분양권·입주권·주거용 오피스텔 포함 여부 포함) 기준이므로 실제 신고 전 위택스·지자체 확인이 필요합니다.',
  ];

  return {
    purchasePrice: price,
    acquisitionRatePercent: acqRate,
    localEducationRatePercent: eduRate,
    ruralSpecialRatePercent: ruralRate,
    rawAcquisitionTax,
    firstTimeReductionAmount,
    acquisitionTax,
    localEducationTax,
    ruralSpecialTax,
    totalTax,
    effectiveTotalRatePercent,
    needsLocalConfirmation,
    confirmationNotice,
    steps,
    notes,
  };
}

/** 6. 평수·면적 변환 계산기 */
export function calculateAreaConversion(input: AreaConverterInput): AreaConverterResult {
  const value = Math.max(0, input.value);
  const {SQM_PER_PYEONG, SQM_PER_SQFT} = AREA_CONVERSION_CONSTANTS;

  let sqm = 0;
  if (input.sourceUnit === 'sqm') {
    sqm = value;
  } else if (input.sourceUnit === 'pyeong') {
    sqm = value * SQM_PER_PYEONG;
  } else {
    sqm = value * SQM_PER_SQFT;
  }

  const pyeong = sqm / SQM_PER_PYEONG;
  const sqft = sqm / SQM_PER_SQFT;

  const quickComparisonRows = [10, 18, 24, 32, 34, 42, 50].map((p) => {
    const s = p * SQM_PER_PYEONG;
    return {
      pyeong: p,
      sqm: Number(s.toFixed(2)),
      sqft: Number((s / SQM_PER_SQFT).toFixed(1)),
    };
  });

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 제곱미터(㎡) 기준 표준 환산',
      formula: '법정 환산 기준: 1평 = 400 ÷ 121 ㎡ (약 3.305785㎡) · 1ft² = 0.09290304㎡',
      resultText: `${formatNumber(sqm, 2)} ㎡`,
    },
    {
      label: '2단계 · 평(坪) · 제곱피트(ft²) 동시 변환',
      formula: `${formatNumber(sqm, 2)}㎡ ÷ 3.305785 · ${formatNumber(sqm, 2)}㎡ ÷ 0.092903`,
      resultText: `${formatNumber(pyeong, 2)}평 · ${formatNumber(sqft, 1)} ft²`,
    },
  ];

  const notes = [
    '전용면적은 실제 방·거실·주방·욕실 등 단독으로 사용하는 실내 면적(발코니 확장 제외), 공급면적은 전용면적 + 주거공용면적(계단·복도·엘리베이터), 계약면적은 공급면적 + 기타공용면적(주차장·관리실 등)입니다.',
    '흔히 말하는 "34평형 아파트"는 전용면적 84㎡(약 25.4평) + 주거공용면적을 합한 공급면적 약 112㎡를 의미합니다.',
    '계량에 관한 법률에 따라 공식 계약서와 건축물대장에는 제곱미터(㎡) 사용이 원칙입니다.',
  ];

  return {
    sourceUnit: input.sourceUnit,
    inputValue: value,
    sqm: Number(sqm.toFixed(4)),
    pyeong: Number(pyeong.toFixed(4)),
    sqft: Number(sqft.toFixed(2)),
    quickComparisonRows,
    steps,
    notes,
  };
}
