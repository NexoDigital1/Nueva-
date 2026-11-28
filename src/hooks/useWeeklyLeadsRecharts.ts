import { useMemo } from 'react';
import type { LeadSubmission } from '../types/nexo.ts';

export const OFFICIAL_NEXO_SOLUTIONS: string[] = [
  'Paquete NEXO NEGOCIO EN CRECIMIENTO',
  'Mini App Comercial',
  'Catálogo Digital Editable',
  'NEXO CONNECT: QR + NFC',
  'Google Business Profile',
  'Automatización Comercial y NEXO AI',
  'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
  'NEXO RESERVAS & CITAS EXPRESS',
  'NEXO MENÚ & PICK-UP CACHANILLA',
  'NEXO LEALTAD & RESEÑAS 5 ESTRELLAS',
  'NEXO ADS LAUNCHPAD: Tráfico Local',
  'NEXO B2B & PROVEEDURÍA INDUSTRIAL',
  'Quiero una demostración para mi negocio',
];

export interface WeeklyLeadBucket {
  weekKey: string;
  weekLabel: string;
  weekRangeLabel: string;
  total: number;
  nuevos: number;
  enRevision: number;
  atendidos: number;
  fromForm: number;
  fromAi: number;
  fromDemo: number;
  topSolutionInWeek: string;
  leadsInWeek: LeadSubmission[];
}

export interface SolutionOptionMetric {
  solution: string;
  count: number;
  percentage: number;
}

export interface UseWeeklyLeadsRechartsParams {
  leads: LeadSubmission[];
  selectedSolution: string;
  weeksCount: 4 | 8 | 12;
}

export interface UseWeeklyLeadsRechartsResult {
  weeklyData: WeeklyLeadBucket[];
  filteredLeads: LeadSubmission[];
  solutionOptions: SolutionOptionMetric[];
  totalFilteredLeads: number;
  weeklyAverage: number;
  peakWeek: WeeklyLeadBucket | null;
  currentWeekCount: number;
  previousWeekCount: number;
  weekOverWeekDeltaPct: number;
  conversionRatePct: number;
}

function getStartOfWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Domingo, 1 = Lunes...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekKey(monday: Date): string {
  const year = monday.getFullYear();
  const month = String(monday.getMonth() + 1).padStart(2, '0');
  const day = String(monday.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useWeeklyLeadsRecharts({
  leads,
  selectedSolution,
  weeksCount,
}: UseWeeklyLeadsRechartsParams): UseWeeklyLeadsRechartsResult {
  return useMemo(() => {
    // 1. Contabilizar todas las soluciones de interés presentes en la cartera + catálogo oficial
    const countsBySolution = new Map<string, number>();
    for (const official of OFFICIAL_NEXO_SOLUTIONS) {
      countsBySolution.set(official, 0);
    }

    for (const lead of leads) {
      const sol = (lead.interestedSolution || 'Paquete NEXO NEGOCIO EN CRECIMIENTO').trim();
      countsBySolution.set(sol, (countsBySolution.get(sol) || 0) + 1);
    }

    const totalAllLeads = leads.length;
    const solutionOptions: SolutionOptionMetric[] = Array.from(countsBySolution.entries())
      .map(([solution, count]) => ({
        solution,
        count,
        percentage: totalAllLeads > 0 ? Math.round((count / totalAllLeads) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || a.solution.localeCompare(b.solution));

    // 2. Filtrar leads por el campo `interestedSolution`
    const filteredLeads =
      selectedSolution === 'ALL'
        ? leads
        : leads.filter(
            (lead) =>
              (lead.interestedSolution || '').trim().toLowerCase() ===
              selectedSolution.trim().toLowerCase()
          );

    // 3. Construir las cubetas de las últimas N semanas (de lunes a domingo)
    // Si existen prospectos con fechas más recientes o más antiguas, anclamos a la fecha máxima entre hoy y el lead más reciente
    let referenceDate = new Date();
    for (const lead of leads) {
      const parsed = Date.parse(lead.createdAt);
      if (!Number.isNaN(parsed) && parsed > referenceDate.getTime()) {
        referenceDate = new Date(parsed);
      }
    }

    const currentMonday = getStartOfWeekMonday(referenceDate);
    const bucketsMap = new Map<string, WeeklyLeadBucket>();
    const orderedKeys: string[] = [];

    const shortFormatter = new Intl.DateTimeFormat('es-MX', {
      day: '2-digit',
      month: 'short',
    });

    for (let i = weeksCount - 1; i >= 0; i--) {
      const weekMonday = new Date(currentMonday);
      weekMonday.setDate(currentMonday.getDate() - i * 7);
      const weekSunday = new Date(weekMonday);
      weekSunday.setDate(weekMonday.getDate() + 6);

      const key = formatWeekKey(weekMonday);
      const startStr = shortFormatter.format(weekMonday).replace('.', '');
      const endStr = shortFormatter.format(weekSunday).replace('.', '');

      orderedKeys.push(key);
      bucketsMap.set(key, {
        weekKey: key,
        weekLabel: `Sem ${startStr}`,
        weekRangeLabel: `${startStr} – ${endStr}`,
        total: 0,
        nuevos: 0,
        enRevision: 0,
        atendidos: 0,
        fromForm: 0,
        fromAi: 0,
        fromDemo: 0,
        topSolutionInWeek: 'Sin registros',
        leadsInWeek: [],
      });
    }

    // 4. Asignar cada lead filtrado a su semana correspondiente
    for (const lead of filteredLeads) {
      const parsed = Date.parse(lead.createdAt);
      const leadDate = Number.isNaN(parsed) ? referenceDate : new Date(parsed);
      const monday = getStartOfWeekMonday(leadDate);
      const key = formatWeekKey(monday);

      let bucket = bucketsMap.get(key);
      // Si un lead cae fuera del rango inferior pero dentro del historial, lo agrupamos en la primera semana visible si queremos no perderlo, o solo si existe la cubeta
      if (!bucket && orderedKeys.length > 0) {
        const firstKey = orderedKeys[0];
        if (key < firstKey) {
          bucket = bucketsMap.get(firstKey);
        }
      }

      if (bucket) {
        bucket.total += 1;
        if (lead.status === 'nuevo') bucket.nuevos += 1;
        else if (lead.status === 'en_revision') bucket.enRevision += 1;
        else if (lead.status === 'atendido') bucket.atendidos += 1;

        if (lead.source === 'nexo_ai') bucket.fromAi += 1;
        else if (lead.source === 'demo_request') bucket.fromDemo += 1;
        else bucket.fromForm += 1;

        bucket.leadsInWeek.push(lead);
      }
    }

    // 5. Determinar la solución principal por semana y métricas agregadas
    const weeklyData: WeeklyLeadBucket[] = orderedKeys.map((key) => {
      const bucket = bucketsMap.get(key)!;
      if (bucket.leadsInWeek.length > 0) {
        const solCounter = new Map<string, number>();
        for (const l of bucket.leadsInWeek) {
          const s = (l.interestedSolution || 'Paquete NEXO NEGOCIO EN CRECIMIENTO').trim();
          solCounter.set(s, (solCounter.get(s) || 0) + 1);
        }
        let bestSol = '';
        let bestCount = -1;
        solCounter.forEach((cnt, sol) => {
          if (cnt > bestCount) {
            bestCount = cnt;
            bestSol = sol;
          }
        });
        bucket.topSolutionInWeek = bestSol;
      }
      return bucket;
    });

    const totalFilteredLeads = filteredLeads.length;
    const weeklyAverage =
      weeklyData.length > 0
        ? Number(
            (
              weeklyData.reduce((acc, item) => acc + item.total, 0) /
              weeklyData.length
            ).toFixed(1)
          )
        : 0;

    let peakWeek: WeeklyLeadBucket | null = null;
    for (const w of weeklyData) {
      if (!peakWeek || w.total > peakWeek.total) {
        peakWeek = w;
      }
    }

    const currentWeekCount =
      weeklyData.length > 0 ? weeklyData[weeklyData.length - 1].total : 0;
    const previousWeekCount =
      weeklyData.length > 1 ? weeklyData[weeklyData.length - 2].total : 0;

    const weekOverWeekDeltaPct =
      previousWeekCount === 0
        ? currentWeekCount > 0
          ? 100
          : 0
        : Math.round(((currentWeekCount - previousWeekCount) / previousWeekCount) * 100);

    const closedCount = filteredLeads.filter((l) => l.status === 'atendido').length;
    const conversionRatePct =
      totalFilteredLeads > 0
        ? Math.round((closedCount / totalFilteredLeads) * 100)
        : 0;

    return {
      weeklyData,
      filteredLeads,
      solutionOptions,
      totalFilteredLeads,
      weeklyAverage,
      peakWeek,
      currentWeekCount,
      previousWeekCount,
      weekOverWeekDeltaPct,
      conversionRatePct,
    };
  }, [leads, selectedSolution, weeksCount]);
}
