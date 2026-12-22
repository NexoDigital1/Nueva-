export type NexoAvatarExpression =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'speaking'
  | 'happy'
  | 'alert';

export type NexoQuickActionId =
  | 'services'
  | 'miniapps'
  | 'nfc_qr'
  | 'ai_solutions'
  | 'commercial_info'
  | 'contact_team';

export type NexoTenantVertical =
  | 'agency_hq'
  | 'cafeteria'
  | 'restaurante'
  | 'taller'
  | 'barberia'
  | 'boutique';

export type NexoStrategyFocus = 'nexo-growth' | 'nexo-roi';

export interface NexoAssistantActionLink {
  label: string;
  type: 'scroll_section' | 'whatsapp' | 'email' | 'prefill_lead';
  target: string;
  prefillSolution?: string;
  prefillSummary?: string;
}

export interface NexoAssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  expression?: NexoAvatarExpression;
  strategyFocus?: NexoStrategyFocus;
  actions?: NexoAssistantActionLink[];
  suggestedPrompts?: string[];
  sourceMode?: 'gemini_interactions' | 'verified_kb' | 'error';
  isError?: boolean;
}

export interface NexoTenantKnowledgeProfile {
  tenantId: string;
  displayName: string;
  vertical: NexoTenantVertical;
  city: string;
  isProductionPrimary: boolean;
  greetingMessage: string;
  aboutSummary: string;
  catalogOrServices: Array<{
    code?: string;
    name: string;
    summary: string;
    deliverables?: string[];
  }>;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  hoursOrCoverage?: string;
  contactChannels: {
    whatsapp?: string;
    email?: string;
    actionHint: string;
  };
  strictBoundaries: string[];
}

export interface NexoAssistantApiRequest {
  tenantId?: string;
  strategyFocus?: NexoStrategyFocus;
  message: string;
  quickActionId?: NexoQuickActionId;
  history?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export interface NexoAssistantApiResponse {
  ok: boolean;
  tenantId: string;
  tenantDisplayName: string;
  strategyFocus?: NexoStrategyFocus;
  reply: string;
  expression: NexoAvatarExpression;
  actions: NexoAssistantActionLink[];
  suggestedPrompts: string[];
  sourceMode: 'gemini_interactions' | 'verified_kb' | 'error';
  aiConnected: boolean;
  privacyNotice: string;
  errorCode?: string;
}
