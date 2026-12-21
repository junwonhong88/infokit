export type ImageOutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

export interface ImageCompressionOptions {
  quality: number; // 0.1 ~ 1.0
  maxWidth: number | null;
  maxHeight: number | null;
  outputFormat: 'auto' | ImageOutputFormat;
}

export interface CompressedImageItem {
  id: string;
  fileName: string;
  originalMimeType: string;
  outputMimeType: string;
  originalSize: number;
  compressedSize: number;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  savingsPercent: number;
  isLargerThanOriginal: boolean;
  originalPreviewUrl: string;
  compressedPreviewUrl: string;
  compressedBlob: Blob;
  downloadFileName: string;
}

export type SplitRoundingUnit = 1 | 10 | 100 | 1000;
export type RemainderAllocationMode = 'organizer' | 'first_n' | 'round_up_all';

export interface SplitParticipantInput {
  id: string;
  name: string;
  extraAmount: number;
}

export interface SplitBillInput {
  totalBill: number;
  participantCount: number;
  participants: SplitParticipantInput[];
  roundingUnit: SplitRoundingUnit;
  remainderMode: RemainderAllocationMode;
  organizerIndex: number;
}

export interface SplitParticipantResult {
  id: string;
  name: string;
  baseShare: number;
  extraAmount: number;
  remainderDelta: number;
  finalPayable: number;
  isOrganizer: boolean;
}

export interface SplitBillResult {
  totalBill: number;
  totalExtras: number;
  sharedPoolAmount: number;
  participantCount: number;
  roundingUnit: SplitRoundingUnit;
  remainderMode: RemainderAllocationMode;
  exactPerPersonBase: number;
  roundedPerPersonBase: number;
  allocatedTotal: number;
  roundingVariance: number;
  isExactTotalMatched: boolean;
  participants: SplitParticipantResult[];
  warnings: string[];
}

export interface RandomPickerInput {
  rawItemsText: string;
  winnerCount: number;
  allowDuplicates: boolean;
}

export interface RandomPickerResult {
  candidates: string[];
  winners: string[];
  winnerCount: number;
  allowDuplicates: boolean;
  totalCandidates: number;
  uniqueCandidates: number;
}

export type UnitPriceDimension = 'mass' | 'volume' | 'count';
export type MassUnit = 'g' | 'kg';
export type VolumeUnit = 'ml' | 'L';
export type CountUnit = 'ea';
export type UnitPriceUnit = MassUnit | VolumeUnit | CountUnit;

export interface UnitPriceProductInput {
  id: string;
  name: string;
  price: number;
  quantity: number;
  packCount: number;
  unit: UnitPriceUnit;
}

export interface UnitPriceComparisonItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  packCount: number;
  unit: UnitPriceUnit;
  totalBaseUnits: number;
  standardReferenceUnits: number;
  standardLabel: string;
  unitPricePerStandard: number;
  unitPricePerSingleBase: number;
  diffPercentFromCheapest: number;
  diffWonPerStandard: number;
  isCheapest: boolean;
  rank: number;
}

export interface UnitPriceComparisonResult {
  dimension: UnitPriceDimension;
  standardLabel: string;
  items: UnitPriceComparisonItem[];
  cheapestItem: UnitPriceComparisonItem;
  mostExpensiveItem: UnitPriceComparisonItem;
  maxSavingsPercent: number;
}
