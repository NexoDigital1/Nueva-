import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  Compass,
  Filter,
  Flame,
  MapPin,
  MessageCircle,
  Navigation,
  Plus,
  RotateCcw,
  Sparkles,
  TrendingUp,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { LeadSubmission } from '../types/nexo.ts';

export interface MexicaliZoneDefinition {
  id: string;
  name: string;
  shortName: string;
  coordinates: [number, number]; // [lng, lat]
  polygon: [number, number][]; // Polígono aproximado del sector comercial en Mexicali
  dominantVerticals: string[];
  recommendedNexoSolution: string;
  bestVisitHours: string;
  parkingAndAccessNote: string;
  baseMarketPotential: number; // Potencial comercial base para ponderación
  keywords: string[];
}

export const MEXICALI_COMMERCIAL_ZONES: MexicaliZoneDefinition[] = [
  {
    id: 'zona-medica-nueva',
    name: 'Zona Médica / Col. Nueva & Garita Centro',
    shortName: 'Col. Nueva · Zona Médica',
    coordinates: [-115.475, 32.661],
    polygon: [
      [-115.492, 32.668],
      [-115.458, 32.668],
      [-115.458, 32.651],
      [-115.492, 32.651],
    ],
    dominantVerticals: [
      'Clínicas Dentales y Consultorios',
      'Ópticas y Farmacias Especializadas',
      'Estéticas, Barberías y Despachos',
    ],
    recommendedNexoSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
    bestVisitHours: '10:00 AM – 1:30 PM (Entre turnos de consulta)',
    parkingAndAccessNote:
      'Alta afluencia peatonal desde Garita Centro (Av. Madero y Reforma). Llevar Demo Dental Bilingüe lista.',
    baseMarketPotential: 9,
    keywords: [
      'nueva',
      'madero',
      'reforma',
      'garita',
      'frontera',
      'dental',
      'clínica',
      'clinica',
      'médic',
      'medic',
      'consultorio',
      'border',
    ],
  },
  {
    id: 'zona-dorada-cetys',
    name: 'Zona Dorada / Calzada Cetys & San Pedro',
    shortName: 'Zona Dorada · Cetys',
    coordinates: [-115.398, 32.638],
    polygon: [
      [-115.416, 32.652],
      [-115.378, 32.652],
      [-115.378, 32.624],
      [-115.416, 32.624],
    ],
    dominantVerticals: [
      'Restaurantes, Cafeterías y Reposterías',
      'Spas, Clínicas Estéticas y Boutiques',
      'Florerías y Concept Stores',
    ],
    recommendedNexoSolution: 'NEXO MENÚ & PICK-UP CACHANILLA (0% Comisión)',
    bestVisitHours: '3:30 PM – 6:00 PM (Previo al turno de cena)',
    parkingAndAccessNote:
      'Plazas comerciales sobre Calz. Cetys y Gómez Morín. Mostrar ahorro del 28% de comisión en pedidos Pick-Up.',
    baseMarketPotential: 8,
    keywords: [
      'dorada',
      'cetys',
      'san pedro',
      'gómez morín',
      'gomez morin',
      'reposter',
      'pastel',
      'café',
      'cafe',
      'restaurante',
      'boutique',
    ],
  },
  {
    id: 'rio-nuevo-civico',
    name: 'Río Nuevo / Centro Cívico & Independencia',
    shortName: 'Río Nuevo · Centro Cívico',
    coordinates: [-115.468, 32.636],
    polygon: [
      [-115.488, 32.65],
      [-115.454, 32.65],
      [-115.454, 32.624],
      [-115.488, 32.624],
    ],
    dominantVerticals: [
      'Talleres de A/C Automotriz y Mecánica',
      'Despachos Contables, Legales y Seguros',
      'Asaderos y Comida Ejecutiva',
    ],
    recommendedNexoSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO + Mini-CRM',
    bestVisitHours: '9:30 AM – 12:30 PM (Recepción de unidades y oficinas)',
    parkingAndAccessNote:
      'Corredor Río Nuevo y Calz. Independencia. Ideal para demostrar recordatorios de afinación/A/C en el Mini-CRM.',
    baseMarketPotential: 7,
    keywords: [
      'río nuevo',
      'rio nuevo',
      'cívico',
      'civico',
      'independencia',
      'taller',
      'a/c',
      'automotriz',
      'freno',
      'despacho',
    ],
  },
  {
    id: 'benito-juarez-jardines',
    name: 'Blvd. Benito Juárez / Jardines del Valle',
    shortName: 'Blvd. Benito Juárez',
    coordinates: [-115.442, 32.642],
    polygon: [
      [-115.454, 32.652],
      [-115.43, 32.652],
      [-115.43, 32.626],
      [-115.454, 32.626],
    ],
    dominantVerticals: [
      'Estéticas, Barberías y Salones de Uñas',
      'Florerías, Regalos y Pastelerías',
      'Gimnasios y Veterinarias',
    ],
    recommendedNexoSolution: 'NEXO RESERVAS & CITAS EXPRESS + Tarjeta NFC',
    bestVisitHours: '11:00 AM – 2:00 PM (Martes a Viernes)',
    parkingAndAccessNote:
      'Locales con vista directa al bulevar. Llevar soporte QR + NFC físico para prueba de toque en mostrador.',
    baseMarketPotential: 6,
    keywords: [
      'benito juárez',
      'benito juarez',
      'jardines',
      'maestros',
      'florer',
      'estética',
      'estetica',
      'barber',
      'salón',
      'salon',
    ],
  },
  {
    id: 'justo-sierra-aviacion',
    name: 'Calz. Justo Sierra / Aviación & Cuauhtémoc',
    shortName: 'Justo Sierra · Aviación',
    coordinates: [-115.434, 32.656],
    polygon: [
      [-115.456, 32.668],
      [-115.416, 32.668],
      [-115.416, 32.652],
      [-115.456, 32.652],
    ],
    dominantVerticals: [
      'Gastronomía, Asaderos y Cervecerías Artesanales',
      'Clínicas de Especialidades y Laboratorios',
      'Salones de Eventos y Banquetes',
    ],
    recommendedNexoSolution: 'NEXO MENÚ & PICK-UP + Lealtad Reseñas 5 Estrellas',
    bestVisitHours: '4:00 PM – 6:30 PM',
    parkingAndAccessNote:
      'Corredor gastronómico y médico consolidado. Muy receptivos a menús QR/NFC y reseñas en Google Maps.',
    baseMarketPotential: 7,
    keywords: [
      'justo sierra',
      'aviación',
      'aviacion',
      'cuauhtémoc',
      'cuauhtemoc',
      'pinos',
      'asadero',
      'evento',
    ],
  },
  {
    id: 'lazaro-cardenas-palaco',
    name: 'Blvd. Lázaro Cárdenas / Corredor Industrial Palaco',
    shortName: 'Lázaro Cárdenas · Palaco',
    coordinates: [-115.412, 32.608],
    polygon: [
      [-115.442, 32.624],
      [-115.382, 32.624],
      [-115.382, 32.594],
      [-115.442, 32.594],
    ],
    dominantVerticals: [
      'Refaccionarias, Llanteras y Talleres Diésel',
      'Proveeduría Industrial B2B y Ferreterías',
      'Comedores Industriales y Food Trucks',
    ],
    recommendedNexoSolution: 'NEXO B2B & PROVEEDURÍA INDUSTRIAL (Catálogo RFQ)',
    bestVisitHours: '8:30 AM – 12:00 PM (Horario operativo industrial)',
    parkingAndAccessNote:
      'Alto ticket promedio en refaccionarias y proveedores de maquiladoras sobre Blvd. Lázaro Cárdenas.',
    baseMarketPotential: 6,
    keywords: [
      'lázaro cárdenas',
      'lazaro cardenas',
      'palaco',
      'industrial',
      'refaccion',
      'ferreter',
      'b2b',
      'maquila',
      'llanter',
    ],
  },
  {
    id: 'anahuac-nuevo-mexicali',
    name: 'Corredor Anáhuac / Nuevo Mexicali & Terán Terán',
    shortName: 'Anáhuac · Nuevo Mexicali',
    coordinates: [-115.448, 32.598],
    polygon: [
      [-115.478, 32.622],
      [-115.442, 32.622],
      [-115.442, 32.586],
      [-115.478, 32.586],
    ],
    dominantVerticals: [
      'Comercio Local, Veterinarias y Gimnasios',
      'Autolavados, Detallado y Talleres',
      'Pizzerías, Sushi y Dark Kitchens',
    ],
    recommendedNexoSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    bestVisitHours: '11:00 AM – 3:00 PM',
    parkingAndAccessNote:
      'Alta densidad habitacional con comercios nuevos que aún no tienen presencia en Google Maps ni catálogo.',
    baseMarketPotential: 5,
    keywords: [
      'anáhuac',
      'anahuac',
      'nuevo mexicali',
      'terán',
      'teran',
      'veterinar',
      'gimnasio',
      'autolavado',
    ],
  },
];

// Avenidas estructurales de referencia en Mexicali para contexto cartográfico D3
const MEXICALI_MAIN_ARTERIES: {
  name: string;
  coords: [number, number][];
  isBorder?: boolean;
}[] = [
  {
    name: 'Línea Internacional (Frontera Calexico - Mexicali)',
    coords: [
      [-115.53, 32.6685],
      [-115.475, 32.6685],
      [-115.41, 32.6685],
      [-115.365, 32.6685],
    ],
    isBorder: true,
  },
  {
    name: 'Blvd. Lázaro Cárdenas (Eje Poniente - Oriente)',
    coords: [
      [-115.52, 32.615],
      [-115.468, 32.615],
      [-115.412, 32.612],
      [-115.37, 32.608],
    ],
  },
  {
    name: 'Blvd. Adolfo López Mateos / Río Nuevo',
    coords: [
      [-115.476, 32.668],
      [-115.468, 32.636],
      [-115.452, 32.602],
    ],
  },
  {
    name: 'Blvd. Benito Juárez / Calz. Cetys',
    coords: [
      [-115.458, 32.665],
      [-115.442, 32.642],
      [-115.398, 32.638],
      [-115.375, 32.638],
    ],
  },
];

export function matchLeadToMexicaliZone(lead: LeadSubmission): string {
  const combined =
    `${lead.businessName} ${lead.businessType} ${lead.interestedSolution} ${lead.needDescription} ${lead.followUpNotes || ''}`.toLowerCase();

  for (const zone of MEXICALI_COMMERCIAL_ZONES) {
    if (zone.keywords.some((kw) => combined.includes(kw))) {
      return zone.id;
    }
  }

  // Distribución determinística por hash si el lead no especificó colonia explícita
  let hash = 0;
  for (let i = 0; i < lead.id.length; i += 1) {
    hash = (hash << 5) - hash + lead.id.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % MEXICALI_COMMERCIAL_ZONES.length;
  return MEXICALI_COMMERCIAL_ZONES[index].id;
}

interface AdminMexicaliLeadMapProps {
  leads: LeadSubmission[];
  onFilterCrmByZoneKeyword: (keyword: string) => void;
  onAddSampleMexicaliLeads: () => Promise<void>;
  isSeedingLeads?: boolean;
}

export const AdminMexicaliLeadMap: React.FC<AdminMexicaliLeadMapProps> = ({
  leads,
  onFilterCrmByZoneKeyword,
  onAddSampleMexicaliLeads,
  isSeedingLeads = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<
    SVGSVGElement,
    unknown
  > | null>(null);

  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    MEXICALI_COMMERCIAL_ZONES[0].id
  );
  const [statusFilter, setStatusFilter] = useState<
    'all' | LeadSubmission['status']
  >('all');
  const [includeMarketPotential, setIncludeMarketPotential] =
    useState<boolean>(true);

  // Calcular métricas de concentración de leads por zona comercial de Mexicali
  const zoneStats = useMemo(() => {
    const filteredLeads =
      statusFilter === 'all'
        ? leads
        : leads.filter((l) => l.status === statusFilter);

    return MEXICALI_COMMERCIAL_ZONES.map((zone) => {
      const zoneLeads = filteredLeads.filter(
        (l) => matchLeadToMexicaliZone(l) === zone.id
      );
      const nuevosCount = zoneLeads.filter((l) => l.status === 'nuevo').length;
      const seguimientoCount = zoneLeads.filter(
        (l) => l.status === 'en_revision'
      ).length;
      const cerradosCount = zoneLeads.filter(
        (l) => l.status === 'atendido'
      ).length;

      // Índice de priorización comercial: pondera leads nuevos x3, en seguimiento x2, cerrados x1 + potencial de mercado opcional
      const rawLeadScore =
        nuevosCount * 3 + seguimientoCount * 2 + cerradosCount * 1;
      const concentrationScore = includeMarketPotential
        ? rawLeadScore + zone.baseMarketPotential
        : rawLeadScore;

      return {
        zone,
        leads: zoneLeads,
        totalLeads: zoneLeads.length,
        nuevosCount,
        seguimientoCount,
        cerradosCount,
        concentrationScore,
      };
    }).sort((a, b) => b.concentrationScore - a.concentrationScore);
  }, [leads, statusFilter, includeMarketPotential]);

  const selectedZoneStat = useMemo(
    () =>
      zoneStats.find((z) => z.zone.id === selectedZoneId) || zoneStats[0],
    [zoneStats, selectedZoneId]
  );

  // Renderizado y actualización interactiva del mapa con D3.js
  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const width = 760;
    const height = 460;

    const svg = d3.select(svgElement);
    svg.selectAll('*').remove();

    // Proyección geográfica D3 Mercator centrada en la mancha urbana de Mexicali, B.C.
    const projection = d3
      .geoMercator()
      .center([-115.442, 32.633])
      .scale(315000)
      .translate([width / 2, height / 2]);

    const geoPathGenerator = d3.geoPath().projection(projection);

    // Escalas D3 para radio de concentración y color de calor (Heatmap)
    const maxScore = d3.max(zoneStats, (d) => d.concentrationScore) || 10;
    const radiusScale = d3
      .scaleSqrt()
      .domain([0, Math.max(12, maxScore)])
      .range([18, 46]);

    const colorScale = d3
      .scaleSequential(d3.interpolateYlOrRd)
      .domain([0, Math.max(10, maxScore * 1.05)]);

    // Definición de filtros de resplandor y gradiente de fondo en SVG
    const defs = svg.append('defs');
    const radialBg = defs
      .append('radialGradient')
      .attr('id', 'mexicali-map-glow')
      .attr('cx', '50%')
      .attr('cy', '45%')
      .attr('r', '65%');
    radialBg
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0F172A')
      .attr('stop-opacity', 1);
    radialBg
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#060A12')
      .attr('stop-opacity', 1);

    // Fondo cartográfico oscuro ejecutivo
    svg
      .append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'url(#mexicali-map-glow)');

    // Grupo contenedor con soporte D3 Zoom & Pan
    const mapGroup = svg.append('g').attr('class', 'mexicali-d3-layer');

    // Retícula cartográfica de latitud y longitud de Mexicali
    const graticuleLinesLng = d3.range(-115.53, -115.35, 0.02);
    const graticuleLinesLat = d3.range(32.58, 32.68, 0.015);

    mapGroup
      .selectAll('.grid-lng')
      .data(graticuleLinesLng)
      .join('line')
      .attr('class', 'grid-lng')
      .attr('x1', (lng) => projection([lng, 32.58])?.[0] || 0)
      .attr('y1', (lng) => projection([lng, 32.58])?.[1] || 0)
      .attr('x2', (lng) => projection([lng, 32.68])?.[0] || 0)
      .attr('y2', (lng) => projection([lng, 32.68])?.[1] || 0)
      .attr('stroke', '#1E293B')
      .attr('stroke-width', 0.7)
      .attr('stroke-dasharray', '2,3');

    mapGroup
      .selectAll('.grid-lat')
      .data(graticuleLinesLat)
      .join('line')
      .attr('class', 'grid-lat')
      .attr('x1', (lat) => projection([-115.53, lat])?.[0] || 0)
      .attr('y1', (lat) => projection([-115.53, lat])?.[1] || 0)
      .attr('x2', (lat) => projection([-115.35, lat])?.[0] || 0)
      .attr('y2', (lat) => projection([-115.35, lat])?.[1] || 0)
      .attr('stroke', '#1E293B')
      .attr('stroke-width', 0.7)
      .attr('stroke-dasharray', '2,3');

    // Polígonos GeoJSON de los cuadrantes comerciales de Mexicali
    const zonePolygonsGroup = mapGroup
      .append('g')
      .attr('class', 'zone-polygons');

    zoneStats.forEach((stat) => {
      const closedRing = [...stat.zone.polygon, stat.zone.polygon[0]];
      const geoFeature: GeoJSON.Feature<GeoJSON.Polygon> = {
        type: 'Feature',
        properties: { id: stat.zone.id },
        geometry: {
          type: 'Polygon',
          coordinates: [closedRing],
        },
      };

      const isSelected = stat.zone.id === selectedZoneId;
      const heatColor = colorScale(stat.concentrationScore);

      zonePolygonsGroup
        .append('path')
        .datum(geoFeature)
        .attr('d', geoPathGenerator as unknown as string)
        .attr('fill', heatColor)
        .attr('fill-opacity', isSelected ? 0.34 : 0.16)
        .attr('stroke', isSelected ? '#38BDF8' : heatColor)
        .attr('stroke-width', isSelected ? 2.2 : 1)
        .attr('stroke-dasharray', isSelected ? 'none' : '4,3')
        .style('cursor', 'pointer')
        .on('click', () => {
          setSelectedZoneId(stat.zone.id);
        });
    });

    // Trazado de vialidades principales y Línea Fronteriza Calexico-Mexicali
    const lineGenerator = d3
      .line<[number, number]>()
      .x((d) => projection(d)?.[0] || 0)
      .y((d) => projection(d)?.[1] || 0)
      .curve(d3.curveCatmullRom.alpha(0.5));

    const arteriesGroup = mapGroup.append('g').attr('class', 'arteries');
    MEXICALI_MAIN_ARTERIES.forEach((artery) => {
      arteriesGroup
        .append('path')
        .datum(artery.coords)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', artery.isBorder ? '#F59E0B' : '#334155')
        .attr('stroke-width', artery.isBorder ? 2.5 : 2)
        .attr('stroke-dasharray', artery.isBorder ? '6,4' : 'none')
        .attr('opacity', artery.isBorder ? 0.85 : 0.75);

      const labelAnchor = artery.coords[1] || artery.coords[0];
      const projected = projection(labelAnchor);
      if (projected) {
        arteriesGroup
          .append('text')
          .attr('x', projected[0] + 6)
          .attr('y', projected[1] - 6)
          .attr('fill', artery.isBorder ? '#FBBF24' : '#64748B')
          .attr('font-size', artery.isBorder ? '10px' : '9px')
          .attr('font-family', 'monospace')
          .attr('font-weight', artery.isBorder ? '700' : '500')
          .text(artery.name);
      }
    });

    // Etiqueta de referencia de Garita Centro / Calexico USA
    const garitaPos = projection([-115.475, 32.6685]);
    if (garitaPos) {
      mapGroup
        .append('circle')
        .attr('cx', garitaPos[0])
        .attr('cy', garitaPos[1])
        .attr('r', 4.5)
        .attr('fill', '#F59E0B')
        .attr('stroke', '#0A0F1D')
        .attr('stroke-width', 1.5);
    }

    // Nodos D3 de Concentración de Leads por Zona Comercial (Burbujas de Calor + Ranking)
    const nodesGroup = mapGroup.append('g').attr('class', 'zone-nodes');

    zoneStats.forEach((stat, rankIdx) => {
      const coords = projection(stat.zone.coordinates);
      if (!coords) return;
      const [cx, cy] = coords;
      const r = radiusScale(stat.concentrationScore);
      const isSelected = stat.zone.id === selectedZoneId;
      const fillColor = colorScale(stat.concentrationScore);

      const nodeG = nodesGroup
        .append('g')
        .attr('transform', `translate(${cx}, ${cy})`)
        .style('cursor', 'pointer')
        .on('click', () => {
          setSelectedZoneId(stat.zone.id);
        });

      // Halo exterior para la zona seleccionada o la zona #1 en prioridad
      if (isSelected || rankIdx === 0) {
        nodeG
          .append('circle')
          .attr('r', r + 8)
          .attr('fill', 'none')
          .attr('stroke', isSelected ? '#38BDF8' : '#F97316')
          .attr('stroke-width', isSelected ? 2.5 : 1.5)
          .attr('stroke-opacity', 0.85)
          .attr('stroke-dasharray', isSelected ? 'none' : '3,3');
      }

      // Círculo de concentración D3
      nodeG
        .append('circle')
        .attr('r', r)
        .attr('fill', fillColor)
        .attr('fill-opacity', 0.88)
        .attr('stroke', isSelected ? '#FFFFFF' : '#0A0F1D')
        .attr('stroke-width', isSelected ? 2.5 : 1.5);

      // Etiqueta central de conteo de leads + prioridad
      nodeG
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '-2px')
        .attr('fill', '#0A0F1D')
        .attr('font-size', '12px')
        .attr('font-weight', '800')
        .attr('font-family', 'monospace')
        .text(
          stat.totalLeads > 0
            ? `${stat.totalLeads} ${stat.totalLeads === 1 ? 'lead' : 'leads'}`
            : `#${rankIdx + 1}`
        );

      nodeG
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '11px')
        .attr('fill', '#0F172A')
        .attr('font-size', '9px')
        .attr('font-weight', '700')
        .attr('font-family', 'monospace')
        .text(`P${rankIdx + 1} · Pts:${stat.concentrationScore}`);

      // Etiqueta con el nombre corto de la zona debajo de la burbuja
      const pillWidth = stat.zone.shortName.length * 6.2 + 16;
      nodeG
        .append('rect')
        .attr('x', -pillWidth / 2)
        .attr('y', r + 5)
        .attr('width', pillWidth)
        .attr('height', 18)
        .attr('rx', 6)
        .attr('fill', isSelected ? '#0284C7' : '#0F172A')
        .attr('stroke', isSelected ? '#7DD3FC' : '#334155')
        .attr('stroke-width', 1);

      nodeG
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('y', r + 17)
        .attr('fill', '#FFFFFF')
        .attr('font-size', '10px')
        .attr('font-weight', '700')
        .text(stat.zone.shortName);
    });

    // Configurar D3 Zoom interactivo
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.85, 3.5])
      .on('zoom', (event) => {
        mapGroup.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);
  }, [zoneStats, selectedZoneId]);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(300)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const topPriorityZones = zoneStats.slice(0, 3);

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6 shadow-xs">
      {/* Cabecera del Mapa D3 de Concentración de Leads en Mexicali */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#0284C7]">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>
              MAPA INTERACTIVO D3.JS · CONCENTRACIÓN DE LEADS Y PRIORIZACIÓN DE CAMBACEO EN MEXICALI
            </span>
          </div>
          <h4 className="font-display text-lg sm:text-xl font-bold text-[#0A0F1D]">
            Zonas calientes de prospección para priorizar tus visitas comerciales
          </h4>
          <p className="text-xs text-slate-600">
            Haz clic en cualquier corredor comercial del mapa D3 para inspeccionar sus prospectos, horarios óptimos de visita en Mexicali y filtrar tu cartera.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSeedingLeads}
            onClick={() => void onAddSampleMexicaliLeads()}
            className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 text-amber-700" />
            <span>
              {isSeedingLeads
                ? 'Cargando prospectos...'
                : '+ Simular lote de leads en zonas de Mexicali'}
            </span>
          </button>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeMarketPotential}
              onChange={(e) => setIncludeMarketPotential(e.target.checked)}
              className="accent-[#0284C7]"
            />
            <span>Ponderar densidad comercial de Mexicali</span>
          </label>
        </div>
      </div>

      {/* Franja superior: Top 3 Zonas Prioritarias para Visitar Hoy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {topPriorityZones.map((item, idx) => {
          const isSelected = item.zone.id === selectedZoneId;
          return (
            <button
              key={item.zone.id}
              type="button"
              onClick={() => setSelectedZoneId(item.zone.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-[#0A0F1D] text-white border-[#0284C7] shadow-md'
                  : 'bg-slate-50/80 hover:bg-sky-50/50 text-[#0A0F1D] border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                    idx === 0
                      ? 'bg-orange-500 text-white'
                      : idx === 1
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-400/40'
                        : 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
                  }`}
                >
                  PRIORIDAD #{idx + 1} DE VISITA
                </span>
                <span className="text-xs font-mono font-bold text-[#0284C7]">
                  {item.totalLeads}{' '}
                  {item.totalLeads === 1 ? 'prospecto' : 'prospectos'}
                </span>
              </div>

              <div className="font-display text-sm font-bold leading-snug">
                {item.zone.name}
              </div>

              <div
                className={`text-[11px] flex items-center justify-between pt-1 border-t ${
                  isSelected
                    ? 'border-slate-800 text-slate-300'
                    : 'border-slate-200 text-slate-500'
                }`}
              >
                <span>Horario ideal: {item.zone.bestVisitHours.split('(')[0]}</span>
                <span className="font-mono font-semibold text-cyan-400">
                  Score: {item.concentrationScore}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cuerpo principal: Lienzo cartográfico D3 a la izquierda + Panel Táctico de Zona a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Visualización D3 SVG */}
        <div className="lg:col-span-7 space-y-3">
          {/* Controles de filtro y zoom D3 */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-2 rounded-2xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-1">
              <span className="px-2 text-[11px] font-mono text-slate-500 inline-flex items-center gap-1">
                <Filter className="h-3 w-3" />
                <span>Filtrar mapa:</span>
              </span>
              {[
                { id: 'all', label: 'Todos' },
                { id: 'nuevo', label: 'Nuevos (Urgentes)' },
                { id: 'en_revision', label: 'En seguimiento' },
                { id: 'atendido', label: 'Cerrados' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setStatusFilter(tab.id as 'all' | LeadSubmission['status'])
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-[#0A0F1D] text-cyan-300 shadow-2xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleZoomBy(1.3)}
                title="Acercar mapa D3"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomBy(0.75)}
                title="Alejar mapa D3"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                title="Restablecer vista de Mexicali"
                className="px-2 py-1 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Centrar</span>
              </button>
            </div>
          </div>

          {/* Lienzo SVG controlado por D3 */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#060A12] shadow-lg">
            <svg
              ref={svgRef}
              viewBox="0 0 760 460"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Mapa interactivo D3 de concentración de leads comerciales en Mexicali"
            />

            {/* Leyenda de escala térmica de concentración */}
            <div className="bg-[#0A0F1D]/95 border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <span className="font-mono text-slate-400">
                  CONCENTRACIÓN D3:
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-300 inline-block" />
                  <span>Moderada</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500 inline-block" />
                  <span>Alta</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-600 inline-block" />
                  <span>Zona Caliente Prioritaria</span>
                </span>
              </div>
              <span className="font-mono text-cyan-400">
                Arrastra o usa la rueda del mouse para hacer zoom
              </span>
            </div>
          </div>
        </div>

        {/* Columna derecha: Ficha Táctica del Corredor Seleccionado para el Equipo de Ventas */}
        {selectedZoneStat && (
          <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#0284C7] uppercase">
                  CORREDOR SELECCIONADO EN MEXICALI
                </div>
                <h5 className="font-display text-base sm:text-lg font-bold text-[#0A0F1D] mt-0.5">
                  {selectedZoneStat.zone.name}
                </h5>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#0A0F1D] text-cyan-300 text-xs font-mono font-bold shrink-0">
                {selectedZoneStat.totalLeads} leads
              </span>
            </div>

            {/* Desglose por etapa en esta zona */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-500">
                  NUEVOS
                </div>
                <div className="font-display text-lg font-extrabold text-[#0284C7] font-mono">
                  {selectedZoneStat.nuevosCount}
                </div>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-500">
                  SEGUIMIENTO
                </div>
                <div className="font-display text-lg font-extrabold text-amber-600 font-mono">
                  {selectedZoneStat.seguimientoCount}
                </div>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-500">
                  CERRADOS
                </div>
                <div className="font-display text-lg font-extrabold text-emerald-600 font-mono">
                  {selectedZoneStat.cerradosCount}
                </div>
              </div>
            </div>

            {/* Recomendaciones de cambaceo en esta zona */}
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1">
                <div className="font-mono text-[10px] font-bold text-[#0284C7]">
                  PAQUETE GANCHO PARA ESTA ZONA:
                </div>
                <div className="font-bold text-[#0A0F1D]">
                  {selectedZoneStat.zone.recommendedNexoSolution}
                </div>
              </div>

              <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1">
                <div className="font-mono text-[10px] font-bold text-slate-500">
                  HORARIO ÓPTIMO DE VISITA COMERCIAL:
                </div>
                <div className="font-semibold text-slate-800">
                  {selectedZoneStat.zone.bestVisitHours}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed pt-0.5">
                  {selectedZoneStat.zone.parkingAndAccessNote}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
                <div className="font-mono text-[10px] font-bold text-slate-500">
                  GIROS CON MAYOR CONVERSIÓN EN ESTE SECTOR:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedZoneStat.zone.dominantVerticals.map((v) => (
                    <span
                      key={v}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-800"
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Lista rápida de prospectos ubicados en esta zona */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A0F1D]">
                <span>
                  Comercios registrados en esta zona ({selectedZoneStat.leads.length}):
                </span>
                {selectedZoneStat.leads.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onFilterCrmByZoneKeyword(
                        selectedZoneStat.zone.keywords[0] || ''
                      )
                    }
                    className="text-[11px] font-mono text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Filtrar lista abajo
                  </button>
                )}
              </div>

              {selectedZoneStat.leads.length === 0 ? (
                <div className="rounded-xl bg-white border border-dashed border-slate-300 p-3.5 text-xs text-slate-500 text-center">
                  Aún no hay prospectos registrados en este cuadrante. Usa el botón{' '}
                  <strong>&ldquo;+ Simular lote de leads&rdquo;</strong> arriba o registra una visita manual.
                </div>
              ) : (
                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {selectedZoneStat.leads.map((lead) => {
                    const digits = lead.phoneOrWhatsapp.replace(/\D/g, '');
                    const waDigits =
                      digits.length === 10 ? `52${digits}` : digits;
                    return (
                      <div
                        key={lead.id}
                        className="rounded-xl bg-white p-2.5 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0A0F1D] truncate">
                            {lead.businessName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {lead.contactName} · {lead.businessType}
                          </div>
                        </div>
                        {waDigits && (
                          <a
                            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                              `Hola ${lead.contactName}, te saludamos de NEXO DIGITAL MEXICALI. Hoy estaremos visitando comercios en la zona de ${selectedZoneStat.zone.shortName} y nos gustaría pasarte a mostrar la demostración para ${lead.businessName}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Agendar visita por WhatsApp"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>Visitar</span>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Botón para abrir la zona directamente en Google Maps para ruta de ventas */}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedZoneStat.zone.coordinates[1]},${selectedZoneStat.zone.coordinates[0]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="h-3.5 w-3.5 text-cyan-300" />
              <span>
                Abrir cuadrante {selectedZoneStat.zone.shortName} en Google Maps
              </span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
