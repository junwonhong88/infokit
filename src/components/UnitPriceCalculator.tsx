import {useMemo, useState} from 'react';
import {AlertCircle, Plus, RotateCcw, ShoppingBag, Trash2} from 'lucide-react';
import type {
  UnitPriceDimension,
  UnitPriceProductInput,
  UnitPriceUnit,
} from '../types/newTools2026';
import {compareUnitPrices} from '../utils/newToolsCalculations';
import {DevToolShareActions} from './DevToolShareActions';

const DIMENSION_CONFIG: Record<
  UnitPriceDimension,
  {
    label: string;
    standardLabel: string;
    units: Array<{value: UnitPriceUnit; label: string}>;
    defaults: UnitPriceProductInput[];
  }
> = {
  mass: {
    label: '무게 (g · kg)',
    standardLabel: '100g당',
    units: [
      {value: 'g', label: 'g (그램)'},
      {value: 'kg', label: 'kg (킬로그램)'},
    ],
    defaults: [
      {id: 'p-1', name: '상품 A (소용량)', price: 3200, quantity: 500, packCount: 1, unit: 'g'},
      {id: 'p-2', name: '상품 B (대용량)', price: 6600, quantity: 1.2, packCount: 1, unit: 'kg'},
    ],
  },
  volume: {
    label: '부피 (ml · L)',
    standardLabel: '100ml당',
    units: [
      {value: 'ml', label: 'ml (밀리리터)'},
      {value: 'L', label: 'L (리터)'},
    ],
    defaults: [
      {id: 'p-1', name: '상품 A (4팩 묶음)', price: 4000, quantity: 250, packCount: 4, unit: 'ml'},
      {id: 'p-2', name: '상품 B (페트형)', price: 4500, quantity: 1.5, packCount: 1, unit: 'L'},
    ],
  },
  count: {
    label: '개수 (개 · 매)',
    standardLabel: '1개당',
    units: [{value: 'ea', label: '개 (매/롤)'}],
    defaults: [
      {id: 'p-1', name: '상품 A (12입)', price: 9600, quantity: 12, packCount: 1, unit: 'ea'},
      {id: 'p-2', name: '상품 B (30입 대용량)', price: 21000, quantity: 30, packCount: 1, unit: 'ea'},
    ],
  },
};

export function UnitPriceCalculator() {
  const [dimension, setDimension] = useState<UnitPriceDimension>('mass');
  const [products, setProducts] = useState<UnitPriceProductInput[]>(
    DIMENSION_CONFIG.mass.defaults
  );

  const handleDimensionChange = (nextDim: UnitPriceDimension) => {
    setDimension(nextDim);
    setProducts(DIMENSION_CONFIG[nextDim].defaults.map((item) => ({...item})));
  };

  const handleUpdateProduct = (
    id: string,
    patch: Partial<UnitPriceProductInput>
  ) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? {...item, ...patch} : item))
    );
  };

  const handleAddProduct = () => {
    if (products.length >= 6) return;
    const defaultUnit = DIMENSION_CONFIG[dimension].units[0].value;
    const letter = String.fromCharCode(65 + products.length);
    setProducts((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: `상품 ${letter}`,
        price: 5000,
        quantity: dimension === 'count' ? 10 : 500,
        packCount: 1,
        unit: defaultUnit,
      },
    ]);
  };

  const handleRemoveProduct = (id: string) => {
    if (products.length <= 2) return;
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setProducts(DIMENSION_CONFIG[dimension].defaults.map((item) => ({...item})));
  };

  const {result, errorMessage} = useMemo(() => {
    try {
      const comparison = compareUnitPrices(dimension, products);
      return {result: comparison, errorMessage: null as string | null};
    } catch (err) {
      return {
        result: null,
        errorMessage:
          err instanceof Error ? err.message : '상품 가격과 용량을 확인해 주세요.',
      };
    }
  }, [dimension, products]);

  const copySummaryText = useMemo(() => {
    if (!result) return '';
    return [
      `[인포킷 단위당 가격 비교 (${result.standardLabel} 기준)]`,
      ...result.items.map(
        (item) =>
          `- ${item.name}: ${result.standardLabel} ${Math.round(item.unitPricePerStandard).toLocaleString('ko-KR')}원` +
          (item.isCheapest ? ' ★최저가' : ` (+${item.diffPercentFromCheapest.toFixed(1)}%)`)
      ),
      `최저가 상품: ${result.cheapestItem.name}`,
    ].join('\n');
  }, [result]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: '단위당 가격 비교기',
      primaryLabel: `${DIMENSION_CONFIG[dimension].standardLabel} 최저가`,
      primaryValue: result
        ? `${result.cheapestItem.name} · ${Math.round(result.cheapestItem.unitPricePerStandard).toLocaleString('ko-KR')}원`
        : '-',
      summaryLines: result
        ? [
            `비교 기준: ${DIMENSION_CONFIG[dimension].label}`,
            `최고가 대비 최대 ${result.maxSavingsPercent.toFixed(1)}% 절약`,
          ]
        : [],
    }),
    [dimension, result]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">상품 단위당 가성비 비교</h2>
            <p className="mt-1 text-sm text-[#718096]">
              마트·온라인 쇼핑에서 용량(g/kg, ml/L)과 묶음 수량이 다른 상품들의 실제 단위당 단가({DIMENSION_CONFIG[dimension].standardLabel})를 즉시 비교하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        {/* 비교 차원 선택 탭 (무게/부피/개수 분리) */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {(['mass', 'volume', 'count'] as UnitPriceDimension[]).map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => handleDimensionChange(dim)}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                dimension === dim
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
              }`}
            >
              {DIMENSION_CONFIG[dim].label}
            </button>
          ))}
        </div>

        {/* 상품 입력 행 */}
        <div className="mt-5 space-y-3">
          {products.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#263B53]">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#B64758]" aria-hidden="true" />
                  상품 {idx + 1}
                </span>
                {products.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4A5568] hover:bg-[#F4F6F8]"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#718096]">
                    상품명 (구분용)
                  </label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdateProduct(item.id, {name: e.target.value})}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#718096]">
                    판매 가격 (원)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={item.price || ''}
                    onChange={(e) =>
                      handleUpdateProduct(item.id, {price: Number(e.target.value) || 0})
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#273444] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#718096]">
                    1개 용량 · 단위
                  </label>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="number"
                      step="any"
                      min={0.01}
                      value={item.quantity || ''}
                      onChange={(e) =>
                        handleUpdateProduct(item.id, {
                          quantity: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#273444] tabular-nums"
                    />
                    <select
                      value={item.unit}
                      onChange={(e) =>
                        handleUpdateProduct(item.id, {
                          unit: e.target.value as UnitPriceUnit,
                        })
                      }
                      className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-bold text-[#273444]"
                    >
                      {DIMENSION_CONFIG[dimension].units.map((u) => (
                        <option key={u.value} value={u.value}>
                          {u.value}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#718096]">
                    묶음 개수 (팩/입)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={item.packCount || 1}
                    onChange={(e) =>
                      handleUpdateProduct(item.id, {
                        packCount: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#273444] tabular-nums"
                  />
                </div>
              </div>
            </div>
          ))}

          {products.length < 6 && (
            <button
              type="button"
              onClick={handleAddProduct}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#263B53] hover:bg-[#F4F6F8]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>비교 상품 추가하기 (최대 6개)</span>
            </button>
          )}
        </div>
      </section>

      {/* 비교 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <h3 className="text-lg font-bold text-[#273444]">
            단위당 가격 비교 결과 ({DIMENSION_CONFIG[dimension].standardLabel} 기준)
          </h3>
          {result && (
            <DevToolShareActions
              payload={sharePayload}
              copyText={copySummaryText}
              copyButtonLabel="비교 결과 복사"
            />
          )}
        </div>

        {errorMessage ? (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : result ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#357345]/25 bg-[#EEF7F0] p-4 sm:p-5">
              <p className="text-xs font-bold text-[#357345]">가장 유리한 가성비 상품</p>
              <p className="mt-1 text-lg font-extrabold text-[#1F2D3D]">
                {result.cheapestItem.name} ·{' '}
                <span className="font-mono-num">
                  {result.standardLabel} {Math.round(result.cheapestItem.unitPricePerStandard).toLocaleString('ko-KR')}원
                </span>
              </p>
              {result.maxSavingsPercent > 0.05 && (
                <p className="mt-1 text-xs font-medium text-[#357345]">
                  가장 비싼 상품({result.mostExpensiveItem.name})보다 약{' '}
                  <strong className="font-mono-num">{result.maxSavingsPercent.toFixed(1)}%</strong> 더 저렴합니다.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {result.items.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl border bg-white p-4 shadow-sm ${
                    item.isCheapest ? 'border-[#357345] ring-1 ring-[#357345]/25' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          item.isCheapest
                            ? 'bg-[#EEF7F0] text-[#357345]'
                            : 'bg-[#F4F6F8] text-[#4A5568]'
                        }`}
                      >
                        {item.isCheapest ? '최저가 1위' : `${item.rank}위`}
                      </span>
                      <h4 className="mt-1.5 text-base font-bold text-[#273444]">{item.name}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-[#718096]">
                        {item.standardLabel} 단가
                      </p>
                      <p className="font-mono-num text-xl font-extrabold text-[#263B53]">
                        {Math.round(item.unitPricePerStandard).toLocaleString('ko-KR')}원
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-xs text-[#718096]">
                    <span className="font-mono-num">
                      총 {item.price.toLocaleString('ko-KR')}원 · {item.quantity}
                      {item.unit} × {item.packCount}개
                    </span>
                    <span className="font-mono-num font-semibold text-[#4A5568]">
                      {item.isCheapest
                        ? '기준 최저 단가'
                        : `+${Math.round(item.diffWonPerStandard).toLocaleString('ko-KR')}원 (+${item.diffPercentFromCheapest.toFixed(1)}%)`}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
