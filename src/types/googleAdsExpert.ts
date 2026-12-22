export type GoogleAdsLanguage = 'es' | 'en' | 'bilingual';

export type GoogleAdsObjective =
  | 'calls'
  | 'whatsapp'
  | 'quotes'
  | 'store_visits'
  | 'catalog_sales';

export type GoogleAdsCurrency = 'MXN' | 'USD';

export interface GoogleAdsBusinessProfileOption {
  id: string;
  businessName: string;
  businessType: string;
  primaryOffer: string;
  targetLocations: string;
  whatsappNumber: string;
  destinationUrl: string;
  currency: GoogleAdsCurrency;
  differentiator: string;
}

export interface GoogleAdsBriefInput {
  profileId?: string;
  businessName: string;
  businessType: string;
  primaryOffer: string;
  targetLocations: string;
  language: GoogleAdsLanguage;
  objective: GoogleAdsObjective;
  monthlyBudget: number;
  currency: GoogleAdsCurrency;
  differentiator: string;
  destinationUrl: string;
  whatsappNumber: string;
}

export interface GoogleAdsKeywordGroup {
  groupName: string;
  intentSummary: string;
  phraseKeywords: string[];
  exactKeywords: string[];
}

export interface GoogleAdsSitelink {
  title: string;
  description: string;
}

export interface GoogleAdsStructuredSnippet {
  header: string;
  values: string[];
}

export interface GoogleAdsPlanResult {
  campaignStructure: {
    campaignName: string;
    campaignType: string;
    network: string;
    biddingStrategy: string;
    budgetRecommendation: string;
    warnings: string[];
  };
  adGroups: GoogleAdsKeywordGroup[];
  negativeKeywords: {
    local: string[];
    generic: string[];
  };
  rsaAds: {
    headlines: string[];
    descriptions: string[];
  };
  extensions: {
    sitelinks: GoogleAdsSitelink[];
    callouts: string[];
    structuredSnippets: GoogleAdsStructuredSnippet[];
    callNote: string;
    whatsappNote: string;
  };
  landingRecommendation: {
    recommendedUrl: string;
    headlineSuggestion: string;
    requiredElements: string[];
    conversionTips: string[];
  };
  weeklyChecklist: string[];
  commonMistakes: string[];
  clientSummaryWhatsapp: string;
  disclaimer: string;
}

export interface GoogleAdsAuditResult {
  executiveSummary: string;
  budgetLeaks: Array<{
    termOrIssue: string;
    reason: string;
    action: string;
  }>;
  suggestedNegatives: string[];
  keywordOpportunities: string[];
  quickWins: string[];
  clientSummaryWhatsapp: string;
  disclaimer: string;
}

export interface GoogleAdsSavedPlan {
  id: string;
  title: string;
  mode: 'plan' | 'audit';
  input: GoogleAdsBriefInput;
  plan?: GoogleAdsPlanResult;
  auditSourceText?: string;
  auditResult?: GoogleAdsAuditResult;
  createdAt: string;
  updatedAt: string;
}
