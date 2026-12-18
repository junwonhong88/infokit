import {
  CAR_ACQUISITION_REDUCTION_CAPS,
  CAR_ACQUISITION_TAX_RATES,
  CAR_TAX_PREPAY_CONFIG,
} from '../config/automotiveRates';
import type {CalculationStep} from '../types/calculator';
import type {
  CarAcquisitionTaxInput,
  CarAcquisitionTaxResult,
  CarLoanInput,
  CarLoanResult,
  CarMaintenanceInput,
  CarMaintenanceResult,
  CarPurchaseComparisonInput,
  CarPurchaseComparisonResult,
  CarTaxInput,
  CarTaxResult,
} from '../types/expandedCalculators';
import {buildAmortizationSchedule} from './financeCalculations';
import {formatNumber, formatWon} from './formatters';

/** 1. 자동차 할부 계산기 */
export function calculateCarLoan(input: CarLoanInput): CarLoanResult {
  const vehiclePrice = Math.max(0, Math.round(input.vehiclePrice));
  const downPayment = Math.min(vehiclePrice, Math.max(0, Math.round(input.downPayment)));
  const loanPrincipal = Math.max(0, vehiclePrice - downPayment);
  const termMonths = Math.max(1, Math.round(input.termMonths));

  const schedule = buildAmortizationSchedule({
    principal: loanPrincipal,
    annualRatePercent: input.annualRatePercent,
    termMonths,
    graceMonths: 0,
    repaymentMethod: input.repaymentMethod,
  });

  const firstMonthPayment = schedule[0]?.totalPayment ?? 0;
  const lastMonthPayment = schedule[schedule.length - 1]?.totalPayment ?? 0;
  const totalInterest = schedule.reduce((s, r) => s + r.interestPayment, 0);
  const totalInstallmentCost = loanPrincipal + totalInterest;
  const acqTaxRef = input.includeAcquisitionTaxRef ? Math.max(0, Math.round(input.acquisitionTaxAmount)) : 0;
  const totalInitialCashNeeded = downPayment + acqTaxRef;

  const methodLabel =
    input.repaymentMethod === 'equal-principal-interest' ? '원리금균등상환' : '원금균등상환';

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 할부 원금 산정',
      formula: `차량가격 ${formatWon(vehiclePrice)} - 선수금 ${formatWon(downPayment)}`,
      resultText: formatWon(loanPrincipal),
    },
    {
      label: `2단계 · 월 할부 납입금 (${methodLabel})`,
      formula: `연 ${formatNumber(input.annualRatePercent, 2)}% · ${termMonths}개월`,
      resultText: `첫 달 ${formatWon(firstMonthPayment)}`,
    },
    {
      label: '3단계 · 총 할부 이자 및 총 상환액',
      formula: `할부 원금 ${formatWon(loanPrincipal)} + 총 이자 ${formatWon(totalInterest)}`,
      resultText: formatWon(totalInstallmentCost),
    },
  ];

  const notes = [
    '카드사 오토할부·캐피탈 할부는 신용등급, 선수금 비중, 제휴 프로모션(무이자·저금리)에 따라 실제 금리가 달라집니다.',
    '차량 구매 시 선수금 외에도 취등록세(자동차 취득세), 공채 할인(지역별 상이), 자동차보험료 등 초기 현금 지출을 함께 준비해야 합니다.',
    '중도상환 시 남은 기간과 약정에 따라 중도상환수수료(보통 1~2% 내외)가 발생할 수 있습니다.',
  ];

  return {
    vehiclePrice,
    downPayment,
    loanPrincipal,
    annualRatePercent: input.annualRatePercent,
    termMonths,
    repaymentMethod: input.repaymentMethod,
    firstMonthPayment,
    lastMonthPayment,
    totalInterest,
    totalInstallmentCost,
    totalInitialCashNeeded,
    schedule,
    steps,
    notes,
  };
}

/** 2. 자동차 취득세 계산기 (2026년 지방세법·지방세특례제한법 반영) */
export function calculateCarAcquisitionTax(
  input: CarAcquisitionTaxInput
): CarAcquisitionTaxResult {
  const vehiclePrice = Math.max(0, Math.round(input.vehiclePrice));
  const rateSpec = CAR_ACQUISITION_TAX_RATES[input.vehicleCategory];
  const rawTax = Math.floor((vehiclePrice * (rateSpec.ratePercent / 100)) / 10) * 10;

  let reductionAmount = 0;
  let reductionLabel = '감면 미적용';

  if (input.reductionType === 'compact') {
    reductionLabel = '경차 취득세 감면 (최대 75만 원 한도)';
    reductionAmount =
      input.vehicleCategory === 'compact_passenger'
        ? Math.min(rawTax, CAR_ACQUISITION_REDUCTION_CAPS.compactCapWon)
        : 0;
  } else if (input.reductionType === 'ev_hydrogen') {
    reductionLabel = '전기차·수소차 취득세 감면 (최대 140만 원 · ~2026.12.31)';
    reductionAmount = Math.min(rawTax, CAR_ACQUISITION_REDUCTION_CAPS.evHydrogenCapWon);
  } else if (input.reductionType === 'multi_child_2') {
    reductionLabel = '다자녀 2자녀 감면 (50% 경감 · 6인승 이하 최대 70만 원)';
    reductionAmount = Math.min(
      Math.floor((rawTax * 0.5) / 10) * 10,
      CAR_ACQUISITION_REDUCTION_CAPS.multiChild2CapWon
    );
  } else if (input.reductionType === 'multi_child_3_passenger') {
    reductionLabel = '다자녀 3자녀+ 일반 승용차 감면 (최대 140만 원)';
    reductionAmount = Math.min(rawTax, CAR_ACQUISITION_REDUCTION_CAPS.multiChild3CapWon);
  } else if (input.reductionType === 'multi_child_3_7plus') {
    reductionLabel = '다자녀 3자녀+ 7~10인승·15인승 이하 승합 (전액 면제 · 200만 초과 시 85%)';
    reductionAmount =
      rawTax <= CAR_ACQUISITION_REDUCTION_CAPS.multiChild3VanThresholdWon
        ? rawTax
        : Math.floor((rawTax * CAR_ACQUISITION_REDUCTION_CAPS.multiChild3VanMinTaxOverCapRate) / 10) *
          10;
  }

  const finalAcquisitionTax = Math.max(0, rawTax - reductionAmount);
  const effectiveRatePercent =
    vehiclePrice > 0 ? Number(((finalAcquisitionTax / vehiclePrice) * 100).toFixed(2)) : 0;

  const steps: CalculationStep[] = [
    {
      label: `1단계 · 산출 취득세 (${rateSpec.label})`,
      formula: `${formatWon(vehiclePrice)} (${input.conditionType === 'new' ? '신차 공급가액' : '중고차 과세표준'}) × ${rateSpec.ratePercent}%`,
      resultText: formatWon(rawTax),
    },
    {
      label: '2단계 · 단일 감면 혜택 적용 (중복 감면 불가)',
      formula: reductionLabel,
      resultText: `-${formatWon(reductionAmount)}`,
    },
    {
      label: '3단계 · 최종 예상 자동차 취득세',
      formula: `${formatWon(rawTax)} - ${formatWon(reductionAmount)}`,
      resultText: formatWon(finalAcquisitionTax),
    },
  ];

  const notes = [
    '지방세특례제한법에 따라 경차·친환경차·다자녀 등 감면 요건이 여러 개 겹치는 경우 중복 적용할 수 없으며, 납세자에게 가장 유리한 1개의 감면만 선택 적용됩니다.',
    '하이브리드 차량 취득세 감면은 일몰 종료되었으며, 전기차·수소차 최대 140만 원 감면은 2026년 12월 31일 취득분까지 적용됩니다.',
    '신차는 부가가치세(10%)를 제외한 공급가액(옵션 포함)을 과세표준으로 사용하며, 중고차는 매매계약 금액과 지자체 시가표준액 중 높은 금액이 적용됩니다.',
    '등록 시 지자체별 도시철도공채·지역개발채권 매입/할인 비용과 번호판·인지대 수수료가 별도로 발생할 수 있습니다.',
  ];

  return {
    vehiclePrice,
    baseRatePercent: rateSpec.ratePercent,
    rawTax,
    reductionLabel,
    reductionAmount,
    finalAcquisitionTax,
    effectiveRatePercent,
    steps,
    notes,
  };
}

/** 3. 자동차세 계산기 */
export function calculateCarTax(input: CarTaxInput): CarTaxResult {
  const cc = Math.max(0, Math.round(input.displacementCc));
  const taxYear = Math.max(2020, Math.round(input.taxYear));
  const regYear = Math.min(taxYear, Math.max(1990, Math.round(input.registrationYear)));

  // 비영업 승용 3년차부터 연 5% 경감 (최대 50%)
  const ageYears = Math.max(1, taxYear - regYear + 1);
  let ageReductionRatePercent = 0;
  let vehicleTypeLabel = '';
  let baseTaxAnnualBeforeAge = 0;
  let hasLocalEducationTax = false;

  if (input.vehicleType === 'non_biz_passenger') {
    vehicleTypeLabel = '비영업용 승용차';
    const ratePerCc = cc <= 1000 ? 80 : cc <= 1600 ? 140 : 200;
    baseTaxAnnualBeforeAge = cc * ratePerCc;
    hasLocalEducationTax = true;
    ageReductionRatePercent = ageYears >= 3 ? Math.min(50, (ageYears - 2) * 5) : 0;
  } else if (input.vehicleType === 'biz_passenger') {
    vehicleTypeLabel = '영업용 승용차';
    const ratePerCc = cc <= 1600 ? 18 : cc <= 2500 ? 19 : 24;
    baseTaxAnnualBeforeAge = cc * ratePerCc;
    hasLocalEducationTax = false;
  } else if (input.vehicleType === 'ev_non_biz') {
    vehicleTypeLabel = '비영업용 전기차 (정액 세액)';
    baseTaxAnnualBeforeAge = 100_000;
    hasLocalEducationTax = true;
    ageReductionRatePercent = ageYears >= 3 ? Math.min(50, (ageYears - 2) * 5) : 0;
  } else if (input.vehicleType === 'ev_biz') {
    vehicleTypeLabel = '영업용 전기차 (정액 세액)';
    baseTaxAnnualBeforeAge = 20_000;
    hasLocalEducationTax = false;
  } else if (input.vehicleType === 'non_biz_van') {
    vehicleTypeLabel = '비영업용 승합차 (소형 일반 65,000원 기준)';
    baseTaxAnnualBeforeAge = 65_000;
    hasLocalEducationTax = false;
  } else {
    vehicleTypeLabel = '비영업용 소형 화물차 (1톤 이하 28,500원 기준)';
    baseTaxAnnualBeforeAge = 28_500;
    hasLocalEducationTax = false;
  }

  const baseTaxAfterAge =
    Math.floor((baseTaxAnnualBeforeAge * (1 - ageReductionRatePercent / 100)) / 10) * 10;
  const localEducationTax = hasLocalEducationTax
    ? Math.floor((baseTaxAfterAge * 0.3) / 10) * 10
    : 0;
  const annualTaxTotal = baseTaxAfterAge + localEducationTax;

  // 연세액 10만 원 이하 차량(경차 일부·소형 화물·소형 승합 등)은 6월 일괄 고지
  const firstHalfBill = annualTaxTotal <= 100_000 ? annualTaxTotal : Math.floor(annualTaxTotal / 2 / 10) * 10;
  const secondHalfBill = annualTaxTotal <= 100_000 ? 0 : annualTaxTotal - firstHalfBill;

  const prepaySpec = CAR_TAX_PREPAY_CONFIG[input.prepayMonth];
  const prepayDiscountAmount =
    input.prepayMonth === 'none'
      ? 0
      : Math.floor((annualTaxTotal * 0.05 * prepaySpec.remainingMonthsFactor) / 10) * 10;
  const prepayPayableAmount = Math.max(0, annualTaxTotal - prepayDiscountAmount);

  const steps: CalculationStep[] = [
    {
      label: `1단계 · 연간 기본 자동차세 (${vehicleTypeLabel})`,
      formula:
        input.vehicleType === 'non_biz_passenger' || input.vehicleType === 'biz_passenger'
          ? `배기량 ${formatNumber(cc)}cc 기준 세액 산출`
          : '지방세법 정액 과세 기준 적용',
      resultText: formatWon(baseTaxAnnualBeforeAge),
    },
    {
      label: '2단계 · 차령 경감 및 지방교육세(30%) 반영',
      formula:
        ageReductionRatePercent > 0
          ? `등록 ${ageYears}년차 (${ageReductionRatePercent}% 경감) → 본세 ${formatWon(
              baseTaxAfterAge
            )} + 지방교육세 ${formatWon(localEducationTax)}`
          : `본세 ${formatWon(baseTaxAfterAge)} + 지방교육세 ${formatWon(localEducationTax)}`,
      resultText: `연세액 ${formatWon(annualTaxTotal)}`,
    },
    {
      label: '3단계 · 연납 할인 적용 예상 납부액',
      formula:
        input.prepayMonth === 'none'
          ? '정기분 납부 선택 (할인 없음)'
          : `${prepaySpec.label} 적용 (-${formatWon(prepayDiscountAmount)})`,
      resultText: formatWon(prepayPayableAmount),
    },
  ];

  const notes = [
    '비영업용 승용차는 최초 등록 후 3년차부터 매년 5%씩 자동차세가 경감되어 12년차 이상부터 최대 50%가 경감됩니다(전기차 비영업 정액 10만 원에도 차령 경감 적용).',
    '연세액 10만 원 이하 차량(1,000cc 이하 경차, 1톤 화물차 등)은 6월 1기분에 전액 부과되며 12월에는 부과되지 않습니다.',
    '2026년 자동차세 연납 공제율은 지방세법상 공제 대상 잔여 기간 세액의 5%(1월 신청 시 연세액 대비 약 4.58%)가 적용되며, 6월 이후 반기분 부과분 기준으로는 실제 고지 시 일수 계산으로 원 단위 차이가 발생할 수 있습니다.',
  ];

  return {
    vehicleTypeLabel,
    vehicleAgeYears: ageYears,
    ageReductionRatePercent,
    baseTaxAnnualBeforeAge,
    baseTaxAfterAge,
    localEducationTax,
    annualTaxTotal,
    firstHalfBill,
    secondHalfBill,
    prepayMonth: input.prepayMonth,
    prepayEffectiveDiscountPercent: prepaySpec.discountRateOfAnnualPercent,
    prepayDiscountAmount,
    prepayPayableAmount,
    steps,
    notes,
  };
}

/** 4. 자동차 유지비 계산기 */
export function calculateCarMaintenance(input: CarMaintenanceInput): CarMaintenanceResult {
  const monthlyDistanceKm = Math.max(0, input.monthlyDistanceKm);
  const efficiency = Math.max(0.1, input.fuelEfficiency);
  const unitPrice = Math.max(0, input.fuelPricePerUnit);

  const monthlyFuelCost = Math.round((monthlyDistanceKm / efficiency) * unitPrice);
  const annualFuelCost = monthlyFuelCost * 12;

  const annualInsurance = Math.max(0, Math.round(input.annualInsurance));
  const annualCarTax = Math.max(0, Math.round(input.annualCarTax));
  const monthlyMaint = Math.max(0, Math.round(input.monthlyMaintenance));
  const monthlyParking = Math.max(0, Math.round(input.monthlyParking));
  const monthlyOther = Math.max(0, Math.round(input.monthlyOther));

  const annualFixedAndOtherCost =
    annualInsurance + annualCarTax + (monthlyMaint + monthlyParking + monthlyOther) * 12;
  const monthlyFixedAndOtherCost = Math.round(annualFixedAndOtherCost / 12);

  const monthlyTotalCost = monthlyFuelCost + monthlyFixedAndOtherCost;
  const annualTotalCost = annualFuelCost + annualFixedAndOtherCost;
  const costPerKm =
    monthlyDistanceKm > 0 ? Math.round(monthlyTotalCost / monthlyDistanceKm) : 0;

  const fuelSharePercent =
    annualTotalCost > 0 ? Number(((annualFuelCost / annualTotalCost) * 100).toFixed(1)) : 0;
  const fixedSharePercent =
    annualTotalCost > 0 ? Number((100 - fuelSharePercent).toFixed(1)) : 0;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 월 및 연간 예상 연료비',
      formula: `(월 ${formatNumber(monthlyDistanceKm)}km ÷ 연비 ${formatNumber(
        efficiency,
        1
      )}) × 단가 ${formatWon(unitPrice)}`,
      resultText: `월 ${formatWon(monthlyFuelCost)} (연 ${formatWon(annualFuelCost)})`,
    },
    {
      label: '2단계 · 고정비(보험료·자동차세) 및 정비·주차비',
      formula: `연 보험 ${formatWon(annualInsurance)} + 연 자동차세 ${formatWon(
        annualCarTax
      )} + 월 정비·주차·기타 ${formatWon(monthlyMaint + monthlyParking + monthlyOther)}`,
      resultText: `월 환산 ${formatWon(monthlyFixedAndOtherCost)}`,
    },
    {
      label: '3단계 · 총 자동차 유지비 및 1km당 주행 비용',
      formula: `월 연료비 ${formatWon(monthlyFuelCost)} + 월 고정·기타 ${formatWon(
        monthlyFixedAndOtherCost
      )}`,
      resultText: `월 ${formatWon(monthlyTotalCost)} (연 ${formatWon(annualTotalCost)})`,
    },
  ];

  const notes = [
    '입력하지 않고 0원으로 둔 항목(보험료, 자동차세, 주차비, 정비비 등)은 임의 추정치를 더하지 않고 입력값 그대로 반영합니다.',
    '감가상각비, 할부·리스 원리금, 세차비, 타이어 교체 주기는 별도 기타 비용이나 차량 구매방식 비교 계산기에서 함께 점검하실 수 있습니다.',
    '도심 정체 구간 주행 비중이 높거나 겨울철 히터 가동 시 실제 연비가 공인 복합연비보다 낮아질 수 있습니다.',
  ];

  return {
    monthlyFuelCost,
    annualFuelCost,
    monthlyFixedAndOtherCost,
    annualFixedAndOtherCost,
    monthlyTotalCost,
    annualTotalCost,
    costPerKm,
    fuelSharePercent,
    fixedSharePercent,
    steps,
    notes,
  };
}

/** 5. 신차·중고차 구매방식 비교 계산기 (현금·할부·리스·장기렌트) */
export function calculateCarPurchaseComparison(
  input: CarPurchaseComparisonInput
): CarPurchaseComparisonResult {
  const holdingMonths = Math.max(12, Math.round(input.holdingMonths));
  const resaleValue = Math.max(0, Math.round(input.expectedResaleValue));
  const holdingYears = holdingMonths / 12;

  const missingCommonCosts: string[] = [];
  if (input.annualInsuranceOwned === null || input.annualInsuranceOwned <= 0) {
    missingCommonCosts.push('자동차보험료(자차 보유 기준)');
  }
  if (input.annualTaxOwned === null || input.annualTaxOwned <= 0) {
    missingCommonCosts.push('연간 자동차세(자차 보유 기준)');
  }

  const ownedInsuranceTotal =
    input.annualInsuranceOwned !== null && input.annualInsuranceOwned > 0
      ? Math.round(input.annualInsuranceOwned * holdingYears)
      : 0;
  const ownedTaxTotal =
    input.annualTaxOwned !== null && input.annualTaxOwned > 0
      ? Math.round(input.annualTaxOwned * holdingYears)
      : 0;

  // 1) 현금 구매
  const cashGross =
    Math.round(input.vehiclePrice) +
    Math.round(input.cashPurchaseTax) +
    ownedInsuranceTotal +
    ownedTaxTotal;
  const cashNet = Math.max(0, cashGross - resaleValue);

  // 2) 할부 구매
  const down = Math.min(Math.round(input.vehiclePrice), Math.max(0, Math.round(input.installmentDownPayment)));
  const instPrincipal = Math.max(0, Math.round(input.vehiclePrice) - down);
  const instMonths = Math.max(1, Math.min(holdingMonths, Math.round(input.installmentMonths)));
  const instSchedule = buildAmortizationSchedule({
    principal: instPrincipal,
    annualRatePercent: input.installmentRatePercent,
    termMonths: instMonths,
    graceMonths: 0,
    repaymentMethod: 'equal-principal-interest',
  });
  const instTotalInterest = instSchedule.reduce((s, r) => s + r.interestPayment, 0);
  const instGross =
    Math.round(input.vehiclePrice) +
    instTotalInterest +
    Math.round(input.installmentPurchaseTax) +
    ownedInsuranceTotal +
    ownedTaxTotal;
  const instNet = Math.max(0, instGross - resaleValue);

  // 3) 리스
  const leaseExcluded: string[] = [];
  if (!input.leaseIncludesInsurance && (input.annualInsuranceOwned === null || input.annualInsuranceOwned <= 0)) {
    leaseExcluded.push('자동차보험료(리스 별도 시)');
  }
  if (!input.leaseIncludesTax && (input.annualTaxOwned === null || input.annualTaxOwned <= 0)) {
    leaseExcluded.push('자동차세(리스 별도 시)');
  }
  const leaseExtraInsurance = input.leaseIncludesInsurance ? 0 : ownedInsuranceTotal;
  const leaseExtraTax = input.leaseIncludesTax ? 0 : ownedTaxTotal;
  const leaseGross =
    Math.round(input.leaseDepositOrPrepay) +
    Math.round(input.leaseMonthlyFee) * holdingMonths +
    Math.round(input.leaseResidualBuyoutOrEnd) +
    leaseExtraInsurance +
    leaseExtraTax;
  const leaseNet = leaseGross;

  // 4) 장기렌트 (일반적으로 보험·자동차세 포함, 보증금 환급 여부에 따라 선납/총액 기준 비교)
  const rentGross =
    Math.round(input.rentDepositOrPrepay) + Math.round(input.rentMonthlyFee) * holdingMonths;
  const rentNet = rentGross;

  const options: CarPurchaseComparisonResult['options'] = [
    {
      key: 'cash',
      label: '현금 일시불 구매',
      monthlyOutflow: Math.round(cashGross / holdingMonths),
      grossTotalSpend: cashGross,
      resaleCredit: resaleValue,
      netHoldingCost: cashNet,
      includedSummary: `차량가격 + 취득세${ownedInsuranceTotal > 0 ? ' + 보험료' : ''}${
        ownedTaxTotal > 0 ? ' + 자동차세' : ''
      } (만기 매각가 차감)`,
      excludedItems: missingCommonCosts,
    },
    {
      key: 'installment',
      label: '할부 구매',
      monthlyOutflow: instSchedule[0]?.totalPayment ?? 0,
      grossTotalSpend: instGross,
      resaleCredit: resaleValue,
      netHoldingCost: instNet,
      includedSummary: `차량가격 + 할부이자 ${formatWon(instTotalInterest)} + 취득세${
        ownedInsuranceTotal > 0 ? ' + 보험료' : ''
      }${ownedTaxTotal > 0 ? ' + 자동차세' : ''}`,
      excludedItems: missingCommonCosts,
    },
    {
      key: 'lease',
      label: '자동차 리스 (반납 기준)',
      monthlyOutflow: Math.round(input.leaseMonthlyFee),
      grossTotalSpend: leaseGross,
      resaleCredit: 0,
      netHoldingCost: leaseNet,
      includedSummary: `선납금·초기비용 + 월 리스료×${holdingMonths}개월${
        input.leaseIncludesInsurance ? ' (보험 포함)' : ''
      }${input.leaseIncludesTax ? ' (자동차세 포함)' : ''}`,
      excludedItems: leaseExcluded,
    },
    {
      key: 'rent',
      label: '장기렌트 (반납 기준)',
      monthlyOutflow: Math.round(input.rentMonthlyFee),
      grossTotalSpend: rentGross,
      resaleCredit: 0,
      netHoldingCost: rentNet,
      includedSummary: `선납금·초기비용 + 월 렌트료×${holdingMonths}개월 (통상 보험·자동차세 포함)`,
      excludedItems: [],
    },
  ];

  const sorted = [...options].sort((a, b) => a.netHoldingCost - b.netHoldingCost);
  const lowestNetCostOptionKey = sorted[0].key;

  const excludedItemsNotice =
    missingCommonCosts.length > 0
      ? `사용자 미입력 항목(${missingCommonCosts.join(', ')})은 임의 추정치를 넣지 않고 현금·할부 합계에서 제외했습니다. 공정한 비교를 원하시면 보험료와 자동차세를 직접 입력해 주세요.`
      : '입력하신 차량가격, 취득세, 보험료, 자동차세, 리스·렌트 견적과 예상 잔존가치를 모두 반영하여 비교했습니다.';

  const steps: CalculationStep[] = options.map((opt, idx) => ({
    label: `${idx + 1}단계 · ${opt.label}`,
    formula: `총 지출 ${formatWon(opt.grossTotalSpend)}${
      opt.resaleCredit > 0 ? ` - 예상 매각가 ${formatWon(opt.resaleCredit)}` : ''
    }`,
    resultText: `보유기간 순비용 ${formatWon(opt.netHoldingCost)}`,
  }));

  const notes = [
    '현금·할부 구매는 보유 기간 종료 후 중고차 매각(예상 잔존가치 회수)을 반영한 순비용 기준이며, 리스·장기렌트는 반납형 견적(보증금 환급 시 초기 선납금에서 제외 필요) 기준으로 비교했습니다.',
    '장기렌트·리스는 보험 경력 단절 여부, 사업자 비용처리(경비 인정) 한도, 중도해지 위약금, 약정 주행거리 초과 수수료를 추가로 검토하시기 바랍니다.',
    excludedItemsNotice,
  ];

  return {
    holdingMonths,
    options,
    lowestNetCostOptionKey,
    excludedItemsNotice,
    steps,
    notes,
  };
}
