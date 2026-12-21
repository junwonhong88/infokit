import type {
  RandomPickerInput,
  RandomPickerResult,
  SplitBillInput,
  SplitBillResult,
  SplitParticipantResult,
  UnitPriceComparisonItem,
  UnitPriceComparisonResult,
  UnitPriceDimension,
  UnitPriceProductInput,
  UnitPriceUnit,
} from '../types/newTools2026';

function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error('유효한 난수 범위가 아닙니다.');
  }
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues) {
    throw new Error('브라우저 보안 난수(crypto.getRandomValues)를 사용할 수 없습니다.');
  }
  const range = 0x100000000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    cryptoObj.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export function calculateSplitBill(input: SplitBillInput): SplitBillResult {
  const totalBill = Math.round(input.totalBill);
  const participantCount = Math.round(input.participantCount);

  if (!Number.isFinite(totalBill) || totalBill < 0) {
    throw new Error('총 결제 금액은 0원 이상이어야 합니다.');
  }
  if (!Number.isFinite(participantCount) || participantCount < 1 || participantCount > 100) {
    throw new Error('참여 인원은 1명 이상 100명 이하로 입력해 주세요.');
  }

  const roundingUnit = input.roundingUnit;
  const organizerIndex = Math.max(0, Math.min(participantCount - 1, Math.round(input.organizerIndex)));

  const normalizedInputs = Array.from({length: participantCount}, (_, idx) => {
    const existing = input.participants[idx];
    const name = existing?.name?.trim() || `참여자 ${idx + 1}`;
    const rawExtra = existing?.extraAmount ?? 0;
    const extraAmount = Number.isFinite(rawExtra) && rawExtra > 0 ? Math.round(rawExtra) : 0;
    return {
      id: existing?.id || `p-${idx + 1}`,
      name,
      extraAmount,
    };
  });

  const totalExtras = normalizedInputs.reduce((acc, item) => acc + item.extraAmount, 0);
  if (totalExtras > totalBill) {
    throw new Error(
      `개인별 추가 부담 합계(${totalExtras.toLocaleString('ko-KR')}원)가 총 결제 금액(${totalBill.toLocaleString('ko-KR')}원)을 초과했습니다.`
    );
  }

  const sharedPoolAmount = totalBill - totalExtras;
  const exactPerPersonBase = sharedPoolAmount / participantCount;

  const warnings: string[] = [];

  if (input.remainderMode === 'round_up_all') {
    const roundedPerPersonBase = Math.ceil(exactPerPersonBase / roundingUnit) * roundingUnit;
    const participants: SplitParticipantResult[] = normalizedInputs.map((item, idx) => ({
      id: item.id,
      name: item.name,
      baseShare: roundedPerPersonBase,
      extraAmount: item.extraAmount,
      remainderDelta: 0,
      finalPayable: roundedPerPersonBase + item.extraAmount,
      isOrganizer: idx === organizerIndex,
    }));
    const allocatedTotal = participants.reduce((acc, p) => acc + p.finalPayable, 0);
    const roundingVariance = allocatedTotal - totalBill;
    if (roundingVariance > 0) {
      warnings.push(
        `전원 ${roundingUnit.toLocaleString('ko-KR')}원 단위 올림 정산으로 총 결제 금액보다 ${roundingVariance.toLocaleString('ko-KR')}원이 더 걷힙니다.`
      );
    }
    return {
      totalBill,
      totalExtras,
      sharedPoolAmount,
      participantCount,
      roundingUnit,
      remainderMode: input.remainderMode,
      exactPerPersonBase,
      roundedPerPersonBase,
      allocatedTotal,
      roundingVariance,
      isExactTotalMatched: roundingVariance === 0,
      participants,
      warnings,
    };
  }

  // Exact conservation path ('organizer' or 'first_n')
  const floorBaseShare = Math.floor(exactPerPersonBase / roundingUnit) * roundingUnit;
  const remainder = sharedPoolAmount - floorBaseShare * participantCount;

  const deltas = new Array<number>(participantCount).fill(0);

  if (input.remainderMode === 'organizer') {
    deltas[organizerIndex] = remainder;
  } else {
    // 'first_n': distribute roundingUnit steps across first N non-organizer/participants starting from index 0
    const wholeSteps = Math.floor(remainder / roundingUnit);
    const subUnitRemainder = remainder % roundingUnit;
    for (let i = 0; i < wholeSteps; i++) {
      deltas[i % participantCount] += roundingUnit;
    }
    if (subUnitRemainder !== 0) {
      deltas[organizerIndex] += subUnitRemainder;
      warnings.push(
        `${roundingUnit.toLocaleString('ko-KR')}원 단위 미만 자투리 ${subUnitRemainder.toLocaleString('ko-KR')}원은 총무(${normalizedInputs[organizerIndex].name}) 정산 금액에 정확히 합산되었습니다.`
      );
    }
  }

  const participants: SplitParticipantResult[] = normalizedInputs.map((item, idx) => {
    const remainderDelta = deltas[idx];
    const finalPayable = floorBaseShare + remainderDelta + item.extraAmount;
    return {
      id: item.id,
      name: item.name,
      baseShare: floorBaseShare,
      extraAmount: item.extraAmount,
      remainderDelta,
      finalPayable,
      isOrganizer: idx === organizerIndex,
    };
  });

  const allocatedTotal = participants.reduce((acc, p) => acc + p.finalPayable, 0);
  const roundingVariance = allocatedTotal - totalBill;

  return {
    totalBill,
    totalExtras,
    sharedPoolAmount,
    participantCount,
    roundingUnit,
    remainderMode: input.remainderMode,
    exactPerPersonBase,
    roundedPerPersonBase: floorBaseShare,
    allocatedTotal,
    roundingVariance,
    isExactTotalMatched: roundingVariance === 0,
    participants,
    warnings,
  };
}

export function parseRandomCandidates(rawText: string): string[] {
  return rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function drawRandomWinners(input: RandomPickerInput): RandomPickerResult {
  const candidates = parseRandomCandidates(input.rawItemsText);
  if (candidates.length === 0) {
    throw new Error('추첨 후보 항목을 한 줄에 하나씩 1개 이상 입력해 주세요.');
  }

  const winnerCount = Math.round(input.winnerCount);
  if (!Number.isFinite(winnerCount) || winnerCount < 1) {
    throw new Error('당첨자 수는 1명 이상이어야 합니다.');
  }
  if (winnerCount > 500) {
    throw new Error('한 번에 최대 500개까지 추첨할 수 있습니다.');
  }

  const uniqueCount = new Set(candidates).size;

  if (!input.allowDuplicates && winnerCount > candidates.length) {
    throw new Error(
      `중복 당첨을 허용하지 않을 때는 당첨자 수(${winnerCount})가 전체 항목 수(${candidates.length})보다 클 수 없습니다.`
    );
  }

  const winners: string[] = [];

  if (input.allowDuplicates) {
    for (let i = 0; i < winnerCount; i++) {
      winners.push(candidates[secureRandomInt(candidates.length)]);
    }
  } else {
    const pool = [...candidates];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      const temp = pool[i];
      pool[i] = pool[j];
      pool[j] = temp;
    }
    winners.push(...pool.slice(0, winnerCount));
  }

  return {
    candidates,
    winners,
    winnerCount,
    allowDuplicates: input.allowDuplicates,
    totalCandidates: candidates.length,
    uniqueCandidates: uniqueCount,
  };
}

const DIMENSION_UNITS: Record<UnitPriceDimension, ReadonlyArray<UnitPriceUnit>> = {
  mass: ['g', 'kg'],
  volume: ['ml', 'L'],
  count: ['ea'],
};

const STANDARD_REFERENCE: Record<UnitPriceDimension, {units: number; label: string}> = {
  mass: {units: 100, label: '100g'},
  volume: {units: 100, label: '100ml'},
  count: {units: 1, label: '1개'},
};

function getBaseFactor(unit: UnitPriceUnit): number {
  if (unit === 'kg' || unit === 'L') return 1000;
  return 1;
}

export function compareUnitPrices(
  dimension: UnitPriceDimension,
  products: UnitPriceProductInput[]
): UnitPriceComparisonResult {
  if (products.length < 2) {
    throw new Error('단위당 가격 비교를 위해 상품을 2개 이상 입력해 주세요.');
  }

  const allowedUnits = DIMENSION_UNITS[dimension];
  const standard = STANDARD_REFERENCE[dimension];

  const baseItems = products.map((product, idx) => {
    const name = product.name.trim() || `상품 ${String.fromCharCode(65 + idx)}`;
    const price = Number(product.price);
    const quantity = Number(product.quantity);
    const packCount = Number(product.packCount || 1);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`"${name}"의 판매 가격은 0원보다 커야 합니다.`);
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error(`"${name}"의 용량/수량은 0보다 커야 합니다.`);
    }
    if (!Number.isFinite(packCount) || packCount < 1) {
      throw new Error(`"${name}"의 묶음 개수는 1 이상이어야 합니다.`);
    }
    if (!allowedUnits.includes(product.unit)) {
      throw new Error(
        `"${name}"의 단위(${product.unit})가 현재 비교 기준(${dimension})과 일치하지 않습니다.`
      );
    }

    const totalBaseUnits = quantity * getBaseFactor(product.unit) * packCount;
    const unitPricePerSingleBase = price / totalBaseUnits;
    const unitPricePerStandard = unitPricePerSingleBase * standard.units;

    return {
      id: product.id,
      name,
      price,
      quantity,
      packCount,
      unit: product.unit,
      totalBaseUnits,
      standardReferenceUnits: standard.units,
      standardLabel: standard.label,
      unitPricePerStandard,
      unitPricePerSingleBase,
    };
  });

  const minUnitPrice = Math.min(...baseItems.map((i) => i.unitPricePerStandard));
  const maxUnitPrice = Math.max(...baseItems.map((i) => i.unitPricePerStandard));

  const sortedByPrice = [...baseItems].sort(
    (a, b) => a.unitPricePerStandard - b.unitPricePerStandard
  );
  const rankMap = new Map<string, number>();
  let currentRank = 1;
  sortedByPrice.forEach((item, index) => {
    if (
      index > 0 &&
      Math.abs(item.unitPricePerStandard - sortedByPrice[index - 1].unitPricePerStandard) > 1e-9
    ) {
      currentRank = index + 1;
    }
    rankMap.set(item.id, currentRank);
  });

  const items: UnitPriceComparisonItem[] = baseItems.map((item) => {
    const diffWonPerStandard = Math.max(0, item.unitPricePerStandard - minUnitPrice);
    const diffPercentFromCheapest =
      minUnitPrice > 0 ? (diffWonPerStandard / minUnitPrice) * 100 : 0;
    const isCheapest = Math.abs(item.unitPricePerStandard - minUnitPrice) <= 1e-9;

    return {
      ...item,
      diffPercentFromCheapest,
      diffWonPerStandard,
      isCheapest,
      rank: rankMap.get(item.id) ?? 1,
    };
  });

  const cheapestItem = items.find((i) => i.isCheapest) ?? items[0];
  const mostExpensiveItem = items.reduce((prev, curr) =>
    curr.unitPricePerStandard > prev.unitPricePerStandard ? curr : prev
  );
  const maxSavingsPercent =
    maxUnitPrice > 0 ? ((maxUnitPrice - minUnitPrice) / maxUnitPrice) * 100 : 0;

  return {
    dimension,
    standardLabel: standard.label,
    items,
    cheapestItem,
    mostExpensiveItem,
    maxSavingsPercent,
  };
}
