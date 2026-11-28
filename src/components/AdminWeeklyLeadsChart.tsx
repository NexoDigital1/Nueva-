import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  useActiveTooltipLabel,
  useChartHeight,
  useChartWidth,
  useIsTooltipActive,
} from 'recharts';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Filter,
  Layers,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { LeadSubmission } from '../types/nexo.ts';
import {
  useWeeklyLeadsRecharts,
  type WeeklyLeadBucket,
} from '../hooks/useWeeklyLeadsRecharts.ts';

interface AdminWeeklyLeadsChartProps {
  leads: LeadSubmission[];
  selectedSolutionFilter?: string;
  onSelectSolutionFilter?: (solution: string) => void;
  onSeedMultiWeekLeads?: () => Promise<void> | void;
}

/**
 * Subcomponente interno montado dentro de <BarChart> que consume los hooks nativos
 * de Recharts v3 (useChartWidth, useChartHeight, useIsTooltipActive, useActiveTooltipLabel)
 * para reportar telemetría interactiva del lienzo SVG en tiempo real.
 */
const RechartsHookCanvasBadge: React.FC<{
  onHoverWeekChange?: (label: string | null) => void;
}> = ({ onHoverWeekChange }) => {
  const chartWidth = useChartWidth();
  const chartHeight = useChartHeight();
  const isTooltipActive = useIsTooltipActive();
  const activeLabel = useActiveTooltipLabel();

  React.useEffect(() => {
    if (!onHoverWeekChange) return;
    if (isTooltipActive && activeLabel) {
      onHoverWeekChange(String(activeLabel));
    } else {
      onHoverWeekChange(null);
    }
  }, [isTooltipActive, activeLabel, onHoverWeekChange]);

  if (!chartWidth || !chartHeight) return null;

  return (
    <g>
      <text
        x={chartWidth - 14}
        y={14}
        textAnchor="end"
        fill="#64748b"
        fontSize={10}
        fontFamily="monospace"
      >
        {isTooltipActive && activeLabel
          ? `INSPECCIONANDO: ${String(activeLabel).toUpperCase()}`
          : `LIENZO RECHARTS ${chartWidth}×${chartHeight}PX`}
      </text>
    </g>
  );
};

export const AdminWeeklyLeadsChart: React.FC<AdminWeeklyLeadsChartProps> = ({
  leads,
  selectedSolutionFilter,
  onSelectSolutionFilter,
  onSeedMultiWeekLeads,
}) => {
  const [internalSolution, setInternalSolution] = useState<string>('ALL');
  const [weeksCount, setWeeksCount] = useState<4 | 8 | 12>(8);
  const [chartMode, setChartMode] = useState<
    'total' | 'stacked-status' | 'stacked-source'
  >('total');
  const [selectedWeekKey, setSelectedWeekKey] = useState<string | null>(null);
  const [hoveredWeekLabel, setHoveredWeekLabel] = useState<string | null>(null);
  const [isSeedingHistory, setIsSeedingHistory] = useState<boolean>(false);

  const activeSolution =
    selectedSolutionFilter !== undefined ? selectedSolutionFilter : internalSolution;

  const handleSolutionChange = (nextSolution: string) => {
    setInternalSolution(nextSolution);
    onSelectSolutionFilter?.(nextSolution);
  };

  const {
    weeklyData,
    solutionOptions,
    totalFilteredLeads,
    weeklyAverage,
    peakWeek,
    currentWeekCount,
    weekOverWeekDeltaPct,
    conversionRatePct,
  } = useWeeklyLeadsRecharts({
    leads,
    selectedSolution: activeSolution,
    weeksCount,
  });

  const activeWeekDetail: WeeklyLeadBucket | null =
    weeklyData.find((w) => w.weekKey === selectedWeekKey) ||
    (peakWeek && peakWeek.total > 0 ? peakWeek : null);

  const handleTriggerSeed = async () => {
    if (!onSeedMultiWeekLeads || isSeedingHistory) return;
    setIsSeedingHistory(true);
    try {
      await onSeedMultiWeekLeads();
    } finally {
      setIsSeedingHistory(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#0A0F1D] text-white border border-slate-800 p-5 sm:p-6 space-y-5 shadow-lg">
      {/* Encabezado Ejecutivo y Acciones de Simulación Multi-Semana */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            <span>ANALÍTICA SEMANAL DE PROSPECTOS · HOOK RECHARTS</span>
            {hoveredWeekLabel && (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px]">
                {hoveredWeekLabel}
              </span>
            )}
          </div>
          <h4 className="font-display text-lg font-bold text-white">
            Flujo de Leads por Semana y Filtro por Solución (`interestedSolution`)
          </h4>
          <p className="text-xs text-slate-400">
            Visualiza la velocidad de captación semanal recolectada en el formulario de prospectos, filtra por paquete o módulo NEXO de interés y haz clic en cualquier barra para auditar los negocios registrados esa semana.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onSeedMultiWeekLeads && (
            <button
              type="button"
              disabled={isSeedingHistory}
              onClick={handleTriggerSeed}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-cyan-500 hover:from-[#0369A1] hover:to-cyan-400 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isSeedingHistory
                  ? 'Generando historial...'
                  : 'Simular Flujo de 8 Semanas (Mexicali)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Barra de Controles: Filtro por interestedSolution, Ventana de Semanas y Modo de Barras */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        {/* Selector principal por campo interestedSolution */}
        <div className="lg:col-span-6 space-y-1.5">
          <label
            htmlFor="recharts-solution-filter"
            className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-cyan-300 uppercase"
          >
            <Filter className="h-3.5 w-3.5 text-cyan-400" />
            <span>Filtrar por campo `interestedSolution` (Solución de interés):</span>
          </label>
          <select
            id="recharts-solution-filter"
            value={activeSolution}
            onChange={(e) => handleSolutionChange(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs sm:text-sm text-white font-medium focus:border-cyan-400 focus:outline-none"
          >
            <option value="ALL">
              Todas las soluciones NEXO ({leads.length} prospectos totales)
            </option>
            {solutionOptions.map((opt) => (
              <option key={opt.solution} value={opt.solution}>
                {opt.solution} ({opt.count} leads · {opt.percentage}%)
              </option>
            ))}
          </select>
        </div>

        {/* Selector de ventana de semanas */}
        <div className="lg:col-span-3 space-y-1.5">
          <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-400 uppercase">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" />
            <span>Ventana Temporal:</span>
          </span>
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {([4, 8, 12] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeeksCount(w)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  weeksCount === w
                    ? 'bg-[#0284C7] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {w} sem
              </button>
            ))}
          </div>
        </div>

        {/* Selector de desglose de barras */}
        <div className="lg:col-span-3 space-y-1.5">
          <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-400 uppercase">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            <span>Desglose de Barras:</span>
          </span>
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'total', label: 'Volumen' },
              { id: 'stacked-status', label: 'Por Estado' },
              { id: 'stacked-source', label: 'Por Canal' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  setChartMode(
                    mode.id as 'total' | 'stacked-status' | 'stacked-source'
                  )
                }
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  chartMode === mode.id
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chips rápidos para filtrar en 1 toque las soluciones con mayor demanda */}
        <div className="lg:col-span-12 pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono text-slate-400 mr-1">
            FILTRO RÁPIDO:
          </span>
          <button
            type="button"
            onClick={() => handleSolutionChange('ALL')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
              activeSolution === 'ALL'
                ? 'bg-cyan-500/25 border-cyan-400 text-white'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todas ({leads.length})
          </button>
          {solutionOptions
            .filter((s) => s.count > 0)
            .slice(0, 5)
            .map((opt) => {
              const isSelected =
                activeSolution.toLowerCase() === opt.solution.toLowerCase();
              return (
                <button
                  key={opt.solution}
                  type="button"
                  onClick={() => handleSolutionChange(opt.solution)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border truncate max-w-[260px] ${
                    isSelected
                      ? 'bg-cyan-500/25 border-cyan-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt.solution} ({opt.count})
                </button>
              );
            })}
        </div>
      </div>

      {/* 4 KPIs Ejecutivos del Flujo Semanal Filtrado */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>LEADS FILTRADOS</span>
            <Users className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="font-display text-2xl font-extrabold text-white font-mono tabular-nums">
            {totalFilteredLeads}
          </div>
          <div className="text-[11px] text-cyan-300 truncate">
            {activeSolution === 'ALL' ? 'Todas las soluciones' : activeSolution}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>PROMEDIO POR SEMANA</span>
            <BarChart3 className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <div className="font-display text-2xl font-extrabold text-sky-400 font-mono tabular-nums">
            {weeklyAverage}
          </div>
          <div className="text-[11px] text-slate-400">
            Últimas {weeksCount} semanas analizadas
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>RITMO SEMANA ACTUAL</span>
            <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-amber-300 font-mono tabular-nums">
              {currentWeekCount}
            </span>
            <span
              className={`text-xs font-mono font-bold ${
                weekOverWeekDeltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {weekOverWeekDeltaPct >= 0 ? `+${weekOverWeekDeltaPct}%` : `${weekOverWeekDeltaPct}%`}{' '}
              vs sem. ant.
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Pico: {peakWeek ? `${peakWeek.weekLabel} (${peakWeek.total})` : 'Sin pico'}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>TASA DE ATENCIÓN / CIERRE</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="font-display text-2xl font-extrabold text-emerald-400 font-mono tabular-nums">
            {conversionRatePct}%
          </div>
          <div className="text-[11px] text-slate-400">
            Prospectos en estado Cerrado / Atendido
          </div>
        </div>
      </div>

      {/* Lienzo Principal del Gráfico de Barras Recharts */}
      <div className="rounded-2xl bg-slate-950/90 border border-slate-800/90 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono text-slate-300">
            <span className="text-cyan-400 font-bold">▸ GRÁFICO DE BARRAS RECHARTS:</span>{' '}
            {activeSolution === 'ALL'
              ? 'Flujo Semanal de Todos los Prospectos'
              : `Flujo Semanal para "${activeSolution}"`}
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Haz clic en una barra para ver los comercios de esa semana
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyData}
              margin={{ top: 24, right: 16, left: -12, bottom: 8 }}
              onClick={(state) => {
                if (state && state.activeLabel) {
                  const clickedBucket = weeklyData.find(
                    (w) => w.weekLabel === String(state.activeLabel)
                  );
                  if (clickedBucket) {
                    setSelectedWeekKey(clickedBucket.weekKey);
                  }
                }
              }}
            >
              <defs>
                <linearGradient id="nexoBarTotalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity={0.85} />
                </linearGradient>
                <linearGradient id="nexoBarPeakGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#d97706" stopOpacity={0.85} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={false}
              />
              <XAxis
                dataKey="weekLabel"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                allowDecimals={false}
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const bucket = payload[0].payload as WeeklyLeadBucket;
                  return (
                    <div className="rounded-2xl bg-slate-900/98 border border-cyan-500/40 p-3.5 shadow-2xl text-xs space-y-2 min-w-[230px]">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
                        <span className="font-mono font-bold text-cyan-300">
                          {bucket.weekLabel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {bucket.weekRangeLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-white text-sm">
                        <span>Total de Prospectos:</span>
                        <span className="font-mono text-cyan-300">
                          {bucket.total} leads
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
                        <div className="rounded-lg bg-slate-950 p-1.5 text-center border border-slate-800">
                          <div className="text-sky-400 font-mono font-bold">
                            {bucket.nuevos}
                          </div>
                          <div className="text-slate-400 text-[10px]">Nuevos</div>
                        </div>
                        <div className="rounded-lg bg-slate-950 p-1.5 text-center border border-slate-800">
                          <div className="text-amber-400 font-mono font-bold">
                            {bucket.enRevision}
                          </div>
                          <div className="text-slate-400 text-[10px]">Seguimiento</div>
                        </div>
                        <div className="rounded-lg bg-slate-950 p-1.5 text-center border border-slate-800">
                          <div className="text-emerald-400 font-mono font-bold">
                            {bucket.atendidos}
                          </div>
                          <div className="text-slate-400 text-[10px]">Cerrados</div>
                        </div>
                      </div>
                      {bucket.total > 0 && (
                        <div className="pt-1 border-t border-slate-800 text-[11px] text-slate-300">
                          <span className="text-slate-400">Solución top: </span>
                          <span className="text-amber-300 font-semibold">
                            {bucket.topSolutionInWeek}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
              />

              {/* Subcomponente que utiliza los hooks nativos de Recharts */}
              <RechartsHookCanvasBadge onHoverWeekChange={setHoveredWeekLabel} />

              {weeklyAverage > 0 && (
                <ReferenceLine
                  y={weeklyAverage}
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  label={{
                    value: `Prom: ${weeklyAverage}`,
                    position: 'insideTopLeft',
                    fill: '#38bdf8',
                    fontSize: 10,
                  }}
                />
              )}

              {chartMode === 'total' && (
                <Bar
                  dataKey="total"
                  name="Prospectos por Semana"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={48}
                  cursor="pointer"
                >
                  {weeklyData.map((entry) => {
                    const isSelectedWeek =
                      activeWeekDetail?.weekKey === entry.weekKey;
                    const isPeak =
                      peakWeek &&
                      peakWeek.weekKey === entry.weekKey &&
                      entry.total > 0;
                    return (
                      <Cell
                        key={entry.weekKey}
                        fill={
                          isSelectedWeek
                            ? '#22d3ee'
                            : isPeak
                              ? 'url(#nexoBarPeakGrad)'
                              : 'url(#nexoBarTotalGrad)'
                        }
                        stroke={isSelectedWeek ? '#ffffff' : 'none'}
                        strokeWidth={isSelectedWeek ? 1.5 : 0}
                      />
                    );
                  })}
                </Bar>
              )}

              {chartMode === 'stacked-status' && (
                <>
                  <Bar
                    dataKey="nuevos"
                    name="Nuevos"
                    stackId="status"
                    fill="#0284c7"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={48}
                    cursor="pointer"
                  />
                  <Bar
                    dataKey="enRevision"
                    name="En Seguimiento"
                    stackId="status"
                    fill="#f59e0b"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={48}
                    cursor="pointer"
                  />
                  <Bar
                    dataKey="atendidos"
                    name="Cerrados / Atendidos"
                    stackId="status"
                    fill="#10b981"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                    cursor="pointer"
                  />
                </>
              )}

              {chartMode === 'stacked-source' && (
                <>
                  <Bar
                    dataKey="fromForm"
                    name="Formulario Directo"
                    stackId="source"
                    fill="#0284c7"
                    maxBarSize={48}
                    cursor="pointer"
                  />
                  <Bar
                    dataKey="fromAi"
                    name="NEXO AI / Avatar"
                    stackId="source"
                    fill="#22d3ee"
                    maxBarSize={48}
                    cursor="pointer"
                  />
                  <Bar
                    dataKey="fromDemo"
                    name="Demo Interactiva"
                    stackId="source"
                    fill="#a855f7"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                    cursor="pointer"
                  />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Panel Inferior de Inspección de la Semana Seleccionada */}
      {activeWeekDetail && activeWeekDetail.leadsInWeek.length > 0 && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-300">
                DETALLE DE SEMANA · {activeWeekDetail.weekLabel.toUpperCase()}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                ({activeWeekDetail.weekRangeLabel}) · {activeWeekDetail.total} prospecto(s)
              </span>
            </div>
            {selectedWeekKey && (
              <button
                type="button"
                onClick={() => setSelectedWeekKey(null)}
                className="text-[11px] font-mono text-slate-400 hover:text-white cursor-pointer"
              >
                Ver semana pico
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeWeekDetail.leadsInWeek.slice(0, 6).map((lead) => (
              <div
                key={lead.id}
                className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-white truncate">
                    {lead.businessName}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase shrink-0 ${
                      lead.status === 'atendido'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : lead.status === 'en_revision'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {lead.status === 'atendido'
                      ? 'Cerrado'
                      : lead.status === 'en_revision'
                        ? 'Seguimiento'
                        : 'Nuevo'}
                  </span>
                </div>
                <div className="text-[11px] text-cyan-300 font-medium truncate">
                  {lead.interestedSolution}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className="truncate">{lead.contactName}</span>
                  <span>{new Date(lead.createdAt).toLocaleDateString('es-MX')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
