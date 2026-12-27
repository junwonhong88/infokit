import {COMMON_TOOLS_ENRICHMENT_PART1} from './commonToolsEnrichmentPart1';
import {COMMON_TOOLS_ENRICHMENT_PART2} from './commonToolsEnrichmentPart2';
import type {CommonToolEnrichment} from './commonToolsEnrichmentTypes';

export type {
  CommonToolComparisonLink,
  CommonToolEnrichment,
  CommonToolExample,
} from './commonToolsEnrichmentTypes';

export const COMMON_TOOLS_ENRICHMENT: Record<string, CommonToolEnrichment> = {
  ...COMMON_TOOLS_ENRICHMENT_PART1,
  ...COMMON_TOOLS_ENRICHMENT_PART2,
};

export function getCommonToolEnrichment(slug: string): CommonToolEnrichment | undefined {
  return COMMON_TOOLS_ENRICHMENT[slug];
}
