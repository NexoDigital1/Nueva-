/**
 * Contratos oficiales del AGENTE DE VENTAS Y ESTRATEGIA DIGITAL — NEXO AI
 * NEXO DIGITAL MEXICALI
 */

export type NexoAgentToolName =
  | 'registerLead'
  | 'analyzeBusiness'
  | 'generateProposal'
  | 'scheduleFollowUp'
  | 'createMarketingPlan'
  | 'getServicesCatalog'
  | 'getLeadStatus';

export type NexoSalesObjectiveId =
  | 'prospecto_identificado'
  | 'necesidad_detectada'
  | 'solucion_recomendada'
  | 'propuesta_presentada'
  | 'demostracion_solicitada'
  | 'prospecto_registrado'
  | 'seguimiento_programado'
  | 'venta_cerrada';

export interface NexoSalesObjectiveStep {
  id: NexoSalesObjectiveId;
  order: number;
  label: string;
  description: string;
  completed: boolean;
  completedAt?: string;
}

export interface NexoToolExecutionRecord {
  id: string;
  toolName: NexoAgentToolName;
  executedAt: string;
  latencyMs: number;
  status: 'executed' | 'awaiting_authorization' | 'rejected';
  requiresAuthorization: boolean;
  authorizedByUser?: boolean;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface NexoBusinessAnalysisArtifact {
  businessType: string;
  businessName: string;
  digitalPresenceDiagnosis: string;
  salesProblemsDetected: string[];
  digitizationOpportunities: string[];
  recommendedArchitectureSummary: string;
  mexicaliMarketFactor: string;
}

export interface NexoProposalArtifact {
  proposalId: string;
  createdAt: string;
  businessName: string;
  businessType: string;
  recommendedPackageName: string;
  authorizedInvestmentMxn: string;
  authorizedInvestmentUsd: string;
  deliveryDays: string;
  includedServices: Array<{
    code: string;
    title: string;
    purpose: string;
  }>;
  estimatedRoiMexicali: string;
  nextStepCallToAction: string;
}

export interface NexoMarketingPlanArtifact {
  planId: string;
  businessType: string;
  hookOffer: string;
  averageTicketStrategy: string;
  nfcQrCounterStrategy: string;
  whatsappRetentionFlow: string;
  localTrafficAction: string;
}

export interface NexoScheduledFollowUpRecord {
  followUpId: string;
  businessId: string;
  businessName: string;
  contactName: string;
  phoneOrWhatsapp: string;
  scheduledDate: string;
  scheduledTime: string;
  channel: 'WhatsApp Oficial' | 'Visita en Sucursal Mexicali' | 'Videollamada Demo';
  objective: string;
  status: 'programado' | 'confirmado';
  createdAt: string;
}

export interface NexoPendingAuthorizationAction {
  actionId: string;
  toolName: 'registerLead' | 'scheduleFollowUp';
  title: string;
  description: string;
  proposedArgs: Record<string, unknown>;
  createdAt: string;
}

export interface NexoSalesAgentMemory {
  businessId: string;
  businessName: string;
  contactName: string;
  phoneOrWhatsapp: string;
  businessType: string;
  colonia: string;
  currentDigitalPresence: string;
  primaryGoal: string;
  detectedProblems: string[];
  digitizationOpportunities: string[];
  recommendedPackage: string;
  recommendedModules: string[];
  latestAnalysis?: NexoBusinessAnalysisArtifact;
  latestProposal?: NexoProposalArtifact;
  latestMarketingPlan?: NexoMarketingPlanArtifact;
  registeredLeadId?: string;
  scheduledFollowUps: NexoScheduledFollowUpRecord[];
  demoRequested: boolean;
  saleClosedConfirmed: boolean;
  completedObjectives: NexoSalesObjectiveId[];
  currentObjective: NexoSalesObjectiveId;
  pendingAuthorizations: NexoPendingAuthorizationAction[];
  toolExecutions: NexoToolExecutionRecord[];
  updatedAt: string;
}

export interface NexoAgentTurnResponse {
  ok: boolean;
  businessId: string;
  reply: string;
  agentIdentityBadge: string;
  strategicNextQuestion?: string;
  suggestedQuickReplies: string[];
  memory: NexoSalesAgentMemory;
  objectives: NexoSalesObjectiveStep[];
  toolExecutionsThisTurn: NexoToolExecutionRecord[];
  pendingAuthorizations: NexoPendingAuthorizationAction[];
  mode: 'LIVE_AI';
}

export type NexoMandatoryScenarioId = 'A' | 'B' | 'C' | 'D';

export interface NexoMandatoryScenarioReport {
  scenarioId: NexoMandatoryScenarioId;
  title: string;
  clientPrompt: string;
  businessId: string;
  executedAt: string;
  totalLatencyMs: number;
  toolsInvoked: NexoToolExecutionRecord[];
  analysis: NexoBusinessAnalysisArtifact;
  marketingPlan: NexoMarketingPlanArtifact;
  proposal: NexoProposalArtifact;
  leadStatus: Record<string, unknown>;
  agentExecutiveResponse: string;
  objectivesCompleted: NexoSalesObjectiveId[];
}
