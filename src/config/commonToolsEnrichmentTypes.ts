export interface CommonToolExample {
  label?: string;
  input: string;
  output: string;
  note?: string;
}

export interface CommonToolComparisonLink {
  slug: string;
  label: string;
  reason: string;
}

export interface CommonToolEnrichment {
  seoDescription: string;
  whenToUse: string;
  howToSteps: [string, string, string];
  example: CommonToolExample;
  inputOptions: string;
  resultGuide: string;
  commonMistakes: [string, string];
  faqs: Array<{question: string; answer: string}>;
  comparison?: CommonToolComparisonLink[];
}
