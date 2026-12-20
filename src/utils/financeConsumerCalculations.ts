import type {CalculationStep} from '../types/calculator';
import type {
  CarInstallmentExtendedInput,
  CarInstallmentExtendedResult,
  CarInstallmentScenarioRow,
  CarMaintenanceExtendedInput,
  CarMaintenanceExtendedResult,
  DividendCalculatorInput,
  DividendCalculatorResult,
  MaintenanceCostBreakdownItem,
  SalaryIncreaseInput,
  SalaryIncreaseResult,
  StockAverageInput,
  StockAverageResult,
} from '../types/stage2FinanceAuto';
import {buildAmortizationSchedule} from './financeCalculations';
import {formatNumber, formatWon} from './formatters';
import {calculateSalaryAfterTax} from './taxInsuranceCalculations';

/* ------------------------------------------------------------------ */
/* 6. 연봉 인상률·연봉 비교 계산기 */
/* ------------------------------------------------------------------ */

export function calculateSalaryIncrease(input: SalaryIncreaseInput): SalaryIncreaseResult {
  const prevAnnual = Math.round(input.previousAnnualSalary);
  if (!Number.isFinite(prevAnnual) || prevAnnual <= 0) {
    throw new Error('이전 연봉(세전)은 0원보다 큰 금액으로 입력해 주세요.');
  }

  let newAnnual = 0;
  if (input.mode === 'by-new-salary') {
    newAnnual = Math.round(input.newAnnualSalary);
    if (!Number.isFinite(newAnnual) || newAnnual < 0) {
      throw new Error('변경 후 연봉은 0원 이상의 숫자로 입력해 주세요.');
    }
  } else {
    if (!Number.isFinite(input.raiseRatePercent) || input.raiseRatePercent < -100) {
      throw new Error('인상률은 -100% 이상 숫자로 입력해 주세요.');
    }
    newAnnual = Math.round(prevAnnual * (1 + input.raiseRatePercent / 100));
  }

  const annualGrossDelta = newAnnual - prevAnnual;
  const previousMonthlyGross = Math.round(prevAnnual / 12);
  const newMonthlyGross = Math.round(newAnnual / 12);
  const monthlyGrossDelta = newMonthlyGross - previousMonthlyGross;
  const raiseRatePercent = Number((((newAnnual - prevAnnual) / prevAnnual) * 100).toFixed(2));

  const cleanNonTaxable = Math.max(0, Math.round(input.nonTaxableMonthly));

  let previousMonthlyNetEstimate: number | null = null;
  let newMonthlyNetEstimate: number | null = null;
  let monthlyNetDeltaEstimate: number | null = null;
  let annualNetDeltaEstimate: number | null = null;
  let netRaiseRatePercentEstimate: number | null = null;

  if (input.includeNetEstimate) {
    const prevNetRes = calculateSalaryAfterTax({
      direction: 'pre_to_post',
      payType: 'annual',
      amount: prevAnnual,
      dependentsCount: 1,
      childrenUnder20Count: 0,
      nonTaxableMonthly: cleanNonTaxable,
      yearPeriod: '2026_H2',
      withholdingRatio: 100,
      annualDivisorMode: '12',
    });
    const newNetRes = calculateSalaryAfterTax({
      direction: 'pre_to_post',
      payType: 'annual',
      amount: newAnnual,
      dependentsCount: 1,
      childrenUnder20Count: 0,
      nonTaxableMonthly: cleanNonTaxable,
      yearPeriod: '2026_H2',
      withholdingRatio: 100,
      annualDivisorMode: '12',
    });

    previousMonthlyNetEstimate = prevNetRes.monthlyNet;
    newMonthlyNetEstimate = newNetRes.monthlyNet;
    monthlyNetDeltaEstimate = newMonthlyNetEstimate - previousMonthlyNetEstimate;
    annualNetDeltaEstimate = newNetRes.annualNet - prevNetRes.annualNet;
    netRaiseRatePercentEstimate =
      previousMonthlyNetEstimate > 0
        ? Number(((monthlyNetDeltaEstimate / previousMonthlyNetEstimate) * 100).toFixed(2))
        : 0;
  }

  const signPrefix = annualGrossDelta >= 0 ? '+' : '';
  const steps: CalculationStep[] = [
    {
      label: '1단계 · 세전 연봉 증감액 및 인상률 계산',
      formula: `(${formatWon(newAnnual)} - ${formatWon(prevAnnual)}) ÷ ${formatWon(prevAnnual)} × 100`,
      resultText: `${signPrefix}${formatWon(annualGrossDelta)} (${signPrefix}${formatNumber(raiseRatePercent, 2)}%)`,
    },
    {
      label: '2단계 · 세전 월 환산 급여 비교 (÷ 12개월)',
      formula: `기존 월 ${formatWon(previousMonthlyGross)} → 변경 후 월 ${formatWon(newMonthlyGross)}`,
      resultText: `월 세전 ${monthlyGrossDelta >= 0 ? '+' : ''}${formatWon(monthlyGrossDelta)}`,
    },
  ];

  if (input.includeNetEstimate && monthlyNetDeltaEstimate !== null && newMonthlyNetEstimate !== null && previousMonthlyNetEstimate !== null) {
    steps.push({
      label: '3단계 · 추정 월 실수령액 비교 (선택 추정치 · 세전과 구분)',
      formula: `2026년 4대보험·부양가족 1인·비과세 월 ${formatWon(cleanNonTaxable)} 추정 기준`,
      resultText: `월 ${formatWon(previousMonthlyNetEstimate)} → ${formatWon(newMonthlyNetEstimate)} (${monthlyNetDeltaEstimate >= 0 ? '+' : ''}${formatWon(monthlyNetDeltaEstimate)})`,
    });
  }

  const notes = [
    '인상률과 연봉·월 환산 차액은 퇴직금 별도 12분할 세전 계약 연봉을 기준으로 계산하며, 세후 실수령 비교는 2026년 하반기 4대보험 및 근로소득 간이세액(부양가족 1인·본인) 가정의 참고용 추정치입니다.',
    '성과급, 식대·차량유지비 등 회사별 비과세 수당 구성과 부양가족 수·연말정산 공제에 따라 실제 통장 실수령 증가폭은 달라질 수 있습니다.',
    '상세 공제 내역이나 부양가족 수 반영 실수령액이 필요하면 세전·세후 급여 계산기에서 직접 시뮬레이션하실 수 있습니다.',
  ];

  return {
    previousAnnualSalary: prevAnnual,
    newAnnualSalary: newAnnual,
    previousMonthlyGross,
    newMonthlyGross,
    annualGrossDelta,
    monthlyGrossDelta,
    raiseRatePercent,
    includeNetEstimate: input.includeNetEstimate,
    previousMonthlyNetEstimate,
    newMonthlyNetEstimate,
    monthlyNetDeltaEstimate,
    annualNetDeltaEstimate,
    netRaiseRatePercentEstimate,
    nonTaxableMonthly: cleanNonTaxable,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 7. 주식 물타기·평균 매입단가 계산기 */
/* ------------------------------------------------------------------ */

function formatMoneyByCurrency(amount: number, currency: 'KRW' | 'USD', fractionDigits?: number): string {
  const digits = fractionDigits ?? (currency === 'USD' ? 2 : 0);
  if (currency === 'USD') {
    return `$${amount.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })}`;
  }
  return `${amount.toLocaleString('ko-KR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  })}원`;
}

export function calculateStockAverage(input: StockAverageInput): StockAverageResult {
  if (!Number.isFinite(input.existingShares) || input.existingShares < 0) {
    throw new Error('기존 보유 수량은 0 이상의 숫자로 입력해 주세요.');
  }
  if (!Number.isFinite(input.existingAvgPrice) || input.existingAvgPrice < 0) {
    throw new Error('기존 평균 매입단가는 0 이상으로 입력해 주세요.');
  }
  if (!Number.isFinite(input.additionalPrice) || input.additionalPrice <= 0) {
    throw new Error('추가 매수 단가는 0보다 큰 금액으로 입력해 주세요.');
  }

  let additionalShares = 0;
  if (input.addMode === 'by-shares') {
    if (!Number.isFinite(input.additionalShares) || input.additionalShares < 0) {
      throw new Error('추가 매수 수량은 0 이상의 숫자로 입력해 주세요.');
    }
    additionalShares = input.additionalShares;
  } else {
    if (!Number.isFinite(input.additionalBudget) || input.additionalBudget < 0) {
      throw new Error('추가 투자 예산은 0 이상으로 입력해 주세요.');
    }
    const feeMult = 1 + Math.max(0, input.buyFeePercent) / 100;
    additionalShares = Math.floor(input.additionalBudget / (input.additionalPrice * feeMult));
  }

  const totalShares = input.existingShares + additionalShares;
  if (totalShares <= 0) {
    throw new Error('기존 수량과 추가 매수 수량의 합계가 0보다 커야 평균 매입단가를 계산할 수 있습니다.');
  }

  const existingPrincipal = input.existingShares * input.existingAvgPrice;
  const additionalPrincipal = additionalShares * input.additionalPrice;
  const buyFeeRate = Math.max(0, input.buyFeePercent) / 100;
  const sellFeeTaxRate = Math.max(0, input.sellFeeTaxPercent) / 100;

  const additionalBuyFee = additionalPrincipal * buyFeeRate;
  const totalPrincipalWithoutFee = existingPrincipal + additionalPrincipal;
  const totalCostWithBuyFee = totalPrincipalWithoutFee + additionalBuyFee;

  const newAvgPriceWithoutFee = totalPrincipalWithoutFee / totalShares;
  const newAvgPriceWithFee = totalCostWithBuyFee / totalShares;
  const breakEvenSellPrice =
    sellFeeTaxRate < 1 ? newAvgPriceWithFee / (1 - sellFeeTaxRate) : newAvgPriceWithFee;

  const avgPriceDropAmount =
    input.existingShares > 0 && input.existingAvgPrice > 0
      ? newAvgPriceWithoutFee - input.existingAvgPrice
      : 0;
  const avgPriceDropPercent =
    input.existingShares > 0 && input.existingAvgPrice > 0
      ? Number(((avgPriceDropAmount / input.existingAvgPrice) * 100).toFixed(2))
      : 0;

  let currentValuation: number | null = null;
  let unrealizedPnl: number | null = null;
  let unrealizedReturnPercent: number | null = null;
  let previousLossPercentAtCurrent: number | null = null;

  if (input.currentPrice !== null && Number.isFinite(input.currentPrice) && input.currentPrice > 0) {
    currentValuation = input.currentPrice * totalShares;
    unrealizedPnl = currentValuation - totalPrincipalWithoutFee;
    unrealizedReturnPercent = Number(
      (((input.currentPrice - newAvgPriceWithoutFee) / newAvgPriceWithoutFee) * 100).toFixed(2)
    );
    if (input.existingShares > 0 && input.existingAvgPrice > 0) {
      previousLossPercentAtCurrent = Number(
        (((input.currentPrice - input.existingAvgPrice) / input.existingAvgPrice) * 100).toFixed(2)
      );
    }
  }

  const priceDigits = input.currency === 'USD' ? 2 : 0;
  const steps: CalculationStep[] = [
    {
      label: '1단계 · 기존 보유 매입금액과 추가 매수금액 합산',
      formula: `${formatMoneyByCurrency(existingPrincipal, input.currency, priceDigits)} + ${formatMoneyByCurrency(additionalPrincipal, input.currency, priceDigits)}`,
      resultText: formatMoneyByCurrency(totalPrincipalWithoutFee, input.currency, priceDigits),
    },
    {
      label: '2단계 · 합산 수량으로 최종 평균 매입단가 산출',
      formula: `${formatMoneyByCurrency(totalPrincipalWithoutFee, input.currency, priceDigits)} ÷ ${formatNumber(totalShares, 4)}주`,
      resultText: formatMoneyByCurrency(newAvgPriceWithoutFee, input.currency, 2),
    },
    {
      label: '3단계 · 수수료·매도 세금 반영 손익분기 단가 확인',
      formula: `매수 수수료 ${formatNumber(input.buyFeePercent, 3)}% · 매도 비용 ${formatNumber(input.sellFeeTaxPercent, 3)}% 적용`,
      resultText: `손익분기 약 ${formatMoneyByCurrency(breakEvenSellPrice, input.currency, 2)}`,
    },
  ];

  const notes = [
    '본 계산 결과는 단순 가중평균 매입단가와 수수료·세율 가정 기반의 산술 계산이며, 특정 종목의 추가 매수·매도를 권유하거나 투자 조언을 제공하지 않습니다.',
    '증권사별 수수료 우대 혜택, 소수점 거래 지원, 해외주식 환율 변동 및 양도소득세(250만 원 공제 후 22%)는 개별 계좌 조건에 따라 별도로 반영됩니다.',
  ];

  return {
    currency: input.currency,
    existingShares: input.existingShares,
    existingAvgPrice: input.existingAvgPrice,
    existingPrincipal,
    additionalPrice: input.additionalPrice,
    additionalShares,
    additionalPrincipal,
    additionalBuyFee,
    totalShares,
    totalPrincipalWithoutFee,
    newAvgPriceWithoutFee,
    newAvgPriceWithFee,
    breakEvenSellPrice,
    avgPriceDropAmount,
    avgPriceDropPercent,
    currentPrice: input.currentPrice,
    currentValuation,
    unrealizedPnl,
    unrealizedReturnPercent,
    previousLossPercentAtCurrent,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 8. 배당금·배당수익률 계산기 */
/* ------------------------------------------------------------------ */

const TAX_PRESET_MAP: Record<
  DividendCalculatorInput['taxPreset'],
  {label: string; ratePercent: number}
> = {
  standard_154: {label: '국내·일반 배당소득세 (15.4%)', ratePercent: 15.4},
  us_150: {label: '미국 주식 현지 원천징수 (15.0%)', ratePercent: 15.0},
  tax_free_0: {label: '비과세·ISA 한도 등 (0.0%)', ratePercent: 0},
  custom: {label: '사용자 직접 입력 세율', ratePercent: 0},
};

const FREQUENCY_LABEL_MAP: Record<DividendCalculatorInput['payoutFrequency'], string> = {
  '1': '연 1회 (결산 배당)',
  '2': '연 2회 (반기 배당)',
  '4': '연 4회 (분기 배당)',
  '12': '연 12회 (월 배당)',
};

export function calculateDividend(input: DividendCalculatorInput): DividendCalculatorResult {
  if (!Number.isFinite(input.shareCount) || input.shareCount <= 0) {
    throw new Error('보유 주식 수는 0보다 큰 수량으로 입력해 주세요.');
  }
  if (!Number.isFinite(input.dividendPerShareAnnual) || input.dividendPerShareAnnual < 0) {
    throw new Error('주당 연간 배당금은 0 이상의 금액으로 입력해 주세요.');
  }

  const taxMeta = TAX_PRESET_MAP[input.taxPreset];
  const appliedTaxRatePercent =
    input.taxPreset === 'custom'
      ? Math.max(0, Math.min(100, input.customTaxRatePercent))
      : taxMeta.ratePercent;
  const appliedTaxLabel =
    input.taxPreset === 'custom'
      ? `직접 입력 세율 (${formatNumber(appliedTaxRatePercent, 2)}%)`
      : taxMeta.label;

  const annualGrossDividend = input.shareCount * input.dividendPerShareAnnual;
  const annualTaxAmount = annualGrossDividend * (appliedTaxRatePercent / 100);
  const annualAfterTaxDividend = Math.max(0, annualGrossDividend - annualTaxAmount);

  const payoutFrequencyCount = Number(input.payoutFrequency);
  const perPayoutAfterTax = annualAfterTaxDividend / payoutFrequencyCount;
  const monthlyAverageAfterTax = annualAfterTaxDividend / 12;
  const quarterlyAverageAfterTax = annualAfterTaxDividend / 4;

  let grossYieldPercent: number | null = null;
  let afterTaxYieldPercent: number | null = null;
  if (input.sharePrice !== null && Number.isFinite(input.sharePrice) && input.sharePrice > 0) {
    grossYieldPercent = Number(
      ((input.dividendPerShareAnnual / input.sharePrice) * 100).toFixed(2)
    );
    afterTaxYieldPercent = Number(
      (grossYieldPercent * (1 - appliedTaxRatePercent / 100)).toFixed(2)
    );
  }

  const digits = input.currency === 'USD' ? 2 : 0;
  const steps: CalculationStep[] = [
    {
      label: '1단계 · 연간 세전 배당금 합계',
      formula: `${formatNumber(input.shareCount, 4)}주 × 주당 연 배당금 ${formatMoneyByCurrency(input.dividendPerShareAnnual, input.currency, 2)}`,
      resultText: formatMoneyByCurrency(annualGrossDividend, input.currency, digits),
    },
    {
      label: `2단계 · 선택 세율 가정 공제 (${appliedTaxLabel})`,
      formula: `${formatMoneyByCurrency(annualGrossDividend, input.currency, digits)} × ${formatNumber(appliedTaxRatePercent, 2)}%`,
      resultText: `-${formatMoneyByCurrency(annualTaxAmount, input.currency, digits)}`,
    },
    {
      label: '3단계 · 세후 연간·월평균 배당 수령액',
      formula: `연 세후 ${formatMoneyByCurrency(annualAfterTaxDividend, input.currency, digits)} ÷ 12개월 (지급 ${FREQUENCY_LABEL_MAP[input.payoutFrequency]})`,
      resultText: `월 평균 약 ${formatMoneyByCurrency(monthlyAverageAfterTax, input.currency, digits)}`,
    },
  ];

  const notes = [
    `선택하신 "${appliedTaxLabel}" 가정에 따른 참고용 계산이며, 실제 원천징수 시 10원 미만 절사·해외 환율 변동 및 계좌 유형(일반·ISA·연금저축)에 따라 실수령액이 달라질 수 있습니다.`,
    '국내 거주자의 연간 금융소득(이자 + 배당) 합계가 2,000만 원을 초과하는 경우 종합소득세 합산과세 대상이 될 수 있습니다.',
    '배당금은 기업의 실적·이사회 결의·배당정책에 따라 변동·삭감·중단될 수 있으며, 계산된 수익률은 미래 지급이나 투자 성과를 보장하지 않습니다.',
  ];

  return {
    currency: input.currency,
    shareCount: input.shareCount,
    dividendPerShareAnnual: input.dividendPerShareAnnual,
    sharePrice: input.sharePrice,
    payoutFrequencyCount,
    payoutFrequencyLabel: FREQUENCY_LABEL_MAP[input.payoutFrequency],
    appliedTaxRatePercent,
    appliedTaxLabel,
    annualGrossDividend,
    annualTaxAmount,
    annualAfterTaxDividend,
    perPayoutAfterTax,
    monthlyAverageAfterTax,
    quarterlyAverageAfterTax,
    grossYieldPercent,
    afterTaxYieldPercent,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 9. 자동차 유지비 계산기 (월·연간 주행거리 토글 & 미입력/0원 명시 구분) */
/* ------------------------------------------------------------------ */

export function calculateCarMaintenanceExtended(
  input: CarMaintenanceExtendedInput
): CarMaintenanceExtendedResult {
  if (!Number.isFinite(input.distanceKm) || input.distanceKm < 0) {
    throw new Error('주행거리는 0km 이상으로 입력해 주세요.');
  }
  if (!Number.isFinite(input.efficiencyKmPerUnit) || input.efficiencyKmPerUnit <= 0) {
    throw new Error('연비(전비)는 0보다 큰 숫자로 입력해 주세요.');
  }
  if (!Number.isFinite(input.fuelPricePerUnit) || input.fuelPricePerUnit < 0) {
    throw new Error('유가(또는 충전 단가)는 0원 이상으로 입력해 주세요.');
  }

  const monthlyDistanceKm =
    input.distanceMode === 'monthly' ? input.distanceKm : input.distanceKm / 12;
  const annualDistanceKm =
    input.distanceMode === 'annual' ? input.distanceKm : input.distanceKm * 12;

  const annualFuelCost = Math.round(
    (annualDistanceKm / input.efficiencyKmPerUnit) * input.fuelPricePerUnit
  );
  const monthlyFuelCost = Math.round(annualFuelCost / 12);

  const rawItems: Array<{
    id: string;
    label: string;
    monthly: number | null;
    annual: number | null;
  }> = [
    {
      id: 'fuel',
      label: '연료비 (유류·충전비)',
      monthly: monthlyFuelCost,
      annual: annualFuelCost,
    },
    {
      id: 'insurance',
      label: '자동차 보험료',
      monthly:
        input.annualInsuranceWon === null ? null : Math.round(input.annualInsuranceWon / 12),
      annual:
        input.annualInsuranceWon === null ? null : Math.round(input.annualInsuranceWon),
    },
    {
      id: 'tax',
      label: '자동차세',
      monthly: input.annualCarTaxWon === null ? null : Math.round(input.annualCarTaxWon / 12),
      annual: input.annualCarTaxWon === null ? null : Math.round(input.annualCarTaxWon),
    },
    {
      id: 'repair',
      label: '정비·소모품·검사비',
      monthly:
        input.annualRepairMaintenanceWon === null
          ? null
          : Math.round(input.annualRepairMaintenanceWon / 12),
      annual:
        input.annualRepairMaintenanceWon === null
          ? null
          : Math.round(input.annualRepairMaintenanceWon),
    },
    {
      id: 'parking',
      label: '주차·통행료·세차·기타',
      monthly:
        input.monthlyParkingTollOtherWon === null
          ? null
          : Math.round(input.monthlyParkingTollOtherWon),
      annual:
        input.monthlyParkingTollOtherWon === null
          ? null
          : Math.round(input.monthlyParkingTollOtherWon * 12),
    },
  ];

  const unenteredLabels = rawItems
    .filter((item) => item.annual === null)
    .map((item) => item.label);

  const annualTotalWon = rawItems.reduce((sum, item) => sum + (item.annual ?? 0), 0);
  const monthlyTotalWon = Math.round(annualTotalWon / 12);
  const costPerKmWon = annualDistanceKm > 0 ? Math.round(annualTotalWon / annualDistanceKm) : 0;

  const breakdown: MaintenanceCostBreakdownItem[] = rawItems.map((item) => {
    if (item.annual === null || item.monthly === null) {
      return {
        id: item.id,
        label: item.label,
        status: 'unentered',
        monthlyAmount: null,
        annualAmount: null,
        sharePercent: null,
      };
    }
    const sharePercent =
      annualTotalWon > 0 ? Number(((item.annual / annualTotalWon) * 100).toFixed(1)) : 0;
    return {
      id: item.id,
      label: item.label,
      status: item.annual === 0 ? 'zero' : 'calculated',
      monthlyAmount: item.monthly,
      annualAmount: item.annual,
      sharePercent,
    };
  });

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 연간·월간 환산 주행거리 및 연료비 산정',
      formula: `연 ${formatNumber(Math.round(annualDistanceKm))}km ÷ 연비 ${formatNumber(input.efficiencyKmPerUnit, 1)} × 단가 ${formatWon(input.fuelPricePerUnit)}`,
      resultText: `연료비 연 ${formatWon(annualFuelCost)} (월 ${formatWon(monthlyFuelCost)})`,
    },
    {
      label: '2단계 · 입력된 고정·변동비 합산 (미입력 항목 자동 제외)',
      formula:
        unenteredLabels.length > 0
          ? `미입력(${unenteredLabels.join(', ')}) 제외 · 0원 입력 항목 포함 합산`
          : '모든 유지비 항목(연료·보험·자동차세·정비·기타) 합산',
      resultText: `연 ${formatWon(annualTotalWon)} / 월 ${formatWon(monthlyTotalWon)}`,
    },
    {
      label: '3단계 · 1km당 운행 원가 확인',
      formula: `연간 총 유지비 ${formatWon(annualTotalWon)} ÷ 연 ${formatNumber(Math.round(annualDistanceKm))}km`,
      resultText: annualDistanceKm > 0 ? `km당 약 ${formatWon(costPerKmWon)}` : '주행 0km',
    },
  ];

  const notes = [
    '값을 비워 둔 항목은 임의로 추정해 더하지 않고 "미입력"으로 표시했으며, 실제 지출이 없는 항목에 0을 입력하시면 "0원"으로 명확히 구분해 계산합니다.',
    '감가상각비나 할부 원리금은 현금 유출 유지비 항목과 성격이 달라 별도로 포함하지 않았으므로, 할부 지출까지 보려면 자동차 할부·선수금 비교 계산기와 함께 확인하세요.',
  ];

  return {
    distanceMode: input.distanceMode,
    monthlyDistanceKm: Math.round(monthlyDistanceKm),
    annualDistanceKm: Math.round(annualDistanceKm),
    monthlyTotalWon,
    annualTotalWon,
    costPerKmWon,
    unenteredLabels,
    breakdown,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 10. 자동차 할부·선수금 비교 계산기 */
/* ------------------------------------------------------------------ */

export function calculateCarInstallmentExtended(
  input: CarInstallmentExtendedInput
): CarInstallmentExtendedResult {
  const vehiclePriceWon = Math.max(0, Math.round(input.vehiclePriceWon));
  const downPaymentWon = Math.max(0, Math.min(vehiclePriceWon, Math.round(input.downPaymentWon)));
  const termMonths = Math.max(1, Math.min(120, Math.round(input.termMonths)));
  const annualRatePercent = Math.max(0, input.annualRatePercent);
  const initialFeesWon = input.includeInitialFeesInPurchaseCost
    ? Math.max(0, Math.round(input.acquisitionTaxAndFeesWon))
    : 0;

  if (vehiclePriceWon <= 0) {
    throw new Error('차량 가격은 0원보다 큰 금액으로 입력해 주세요.');
  }

  const loanPrincipalWon = Math.max(0, vehiclePriceWon - downPaymentWon);
  const downPaymentPercent = Number(((downPaymentWon / vehiclePriceWon) * 100).toFixed(1));

  // 0% 무이자 할부 포함 안전 처리 (buildAmortizationSchedule는 monthlyRate <= 0일 때 exact principal/months 반환)
  const schedule =
    loanPrincipalWon > 0
      ? buildAmortizationSchedule({
          principal: loanPrincipalWon,
          annualRatePercent,
          termMonths,
          graceMonths: 0,
          repaymentMethod: input.repaymentType,
        })
      : [];

  const firstMonthPaymentWon = schedule[0]?.totalPayment ?? 0;
  const lastMonthPaymentWon = schedule[schedule.length - 1]?.totalPayment ?? 0;
  const totalInterestWon = schedule.reduce((sum, r) => sum + r.interestPayment, 0);
  const totalLoanRepaymentWon = loanPrincipalWon + totalInterestWon;
  const initialCashOutflowWon = downPaymentWon + initialFeesWon;
  const totalVehiclePurchaseCostWon = vehiclePriceWon + totalInterestWon + initialFeesWon;

  const basePercents = [0, 10, 20, 30, 40];
  const rows: CarInstallmentScenarioRow[] = basePercents.map((pct) => {
    const scDown = Math.round(vehiclePriceWon * (pct / 100));
    const scPrincipal = Math.max(0, vehiclePriceWon - scDown);
    const scSchedule =
      scPrincipal > 0
        ? buildAmortizationSchedule({
            principal: scPrincipal,
            annualRatePercent,
            termMonths,
            graceMonths: 0,
            repaymentMethod: input.repaymentType,
          })
        : [];
    const scMonthlyFirst = scSchedule[0]?.totalPayment ?? 0;
    const scInterest = scSchedule.reduce((s, r) => s + r.interestPayment, 0);

    return {
      downPaymentPercent: pct,
      downPaymentWon: scDown,
      loanPrincipalWon: scPrincipal,
      monthlyPaymentFirstWon: scMonthlyFirst,
      totalInterestWon: scInterest,
      totalVehiclePurchaseCostWon: vehiclePriceWon + scInterest + initialFeesWon,
      isUserSelection: Math.abs(pct - downPaymentPercent) < 0.05,
    };
  });

  if (!rows.some((r) => r.isUserSelection)) {
    rows.push({
      downPaymentPercent,
      downPaymentWon,
      loanPrincipalWon,
      monthlyPaymentFirstWon: firstMonthPaymentWon,
      totalInterestWon,
      totalVehiclePurchaseCostWon,
      isUserSelection: true,
    });
    rows.sort((a, b) => a.downPaymentPercent - b.downPaymentPercent);
  }

  const repaymentLabel =
    input.repaymentType === 'equal-principal-interest' ? '원리금균등상환' : '원금균등상환';
  const feeStatusText = input.includeInitialFeesInPurchaseCost
    ? `취등록세·부대비용(${formatWon(initialFeesWon)}) 포함`
    : '취등록세·보험료 별도 (미포함)';

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 선수금 차감 후 할부 원금 산정',
      formula: `차량가 ${formatWon(vehiclePriceWon)} - 선수금 ${formatWon(downPaymentWon)} (${downPaymentPercent}%)`,
      resultText: `할부 원금 ${formatWon(loanPrincipalWon)}`,
    },
    {
      label: `2단계 · 월 할부금 및 총 이자 (${repaymentLabel})`,
      formula:
        annualRatePercent === 0
          ? `무이자 연 0% · ${termMonths}개월 균등 분할`
          : `연 ${formatNumber(annualRatePercent, 2)}% · ${termMonths}개월 상환`,
      resultText: `첫 달 ${formatWon(firstMonthPaymentWon)} · 총 이자 ${formatWon(totalInterestWon)}`,
    },
    {
      label: `3단계 · 총 차량 구입 비용 (${feeStatusText})`,
      formula: `차량가 ${formatWon(vehiclePriceWon)} + 총 이자 ${formatWon(totalInterestWon)}${
        input.includeInitialFeesInPurchaseCost ? ` + 부대비용 ${formatWon(initialFeesWon)}` : ''
      }`,
      resultText: formatWon(totalVehiclePurchaseCostWon),
    },
  ];

  const notes = [
    `현재 총 구입 비용은 "${feeStatusText}" 기준이며, 상단 옵션 체크박스로 취득세·공채·보험 등 초기 부대비용의 합산 여부를 명확히 전환할 수 있습니다.`,
    '연 0%(무이자) 프로모션 조건에서도 이자 분모 0 오류 없이 원금을 할부 개월 수로 정확히 균등 분할해 계산합니다.',
    '실제 오토할부 실행 시에는 카드·캐피탈사별 취급 조건, 중도상환수수료, 인지세, 차량 탁송료 등에 따라 실제 청구조건과 원 단위 차이가 날 수 있습니다.',
  ];

  return {
    vehiclePriceWon,
    downPaymentWon,
    downPaymentPercent,
    loanPrincipalWon,
    termMonths,
    annualRatePercent,
    repaymentType: input.repaymentType,
    firstMonthPaymentWon,
    lastMonthPaymentWon,
    totalInterestWon,
    totalLoanRepaymentWon,
    includeInitialFeesInPurchaseCost: input.includeInitialFeesInPurchaseCost,
    acquisitionTaxAndFeesWon: initialFeesWon,
    initialCashOutflowWon,
    totalVehiclePurchaseCostWon,
    scenarios: rows,
    steps,
    notes,
  };
}
