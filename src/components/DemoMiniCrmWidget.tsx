import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import type { DemoBusinessConfig } from '../types/nexo.ts';
import type { ToastData } from './ToastNotification.tsx';

interface DemoCustomerRecord {
  id: string;
  clientName: string;
  zoneOrOrigin: string;
  phone: string;
  lastService: string;
  lastVisitDate: string;
  nextReminderLabel: string;
  totalSpent: string;
  visitsCount: number;
  status: 'due_today' | 'upcoming' | 'sent';
  whatsappReminderText: string;
}

interface DemoMiniCrmWidgetProps {
  demo: DemoBusinessConfig;
  officialWhatsapp: string;
  onRequestDemoForMyBusiness: (demoName: string) => void;
  onShowToast: (toast: ToastData) => void;
}

function getInitialCustomersForDemo(demo: DemoBusinessConfig): DemoCustomerRecord[] {
  if (demo.id === 'auto') {
    return [
      {
        id: 'cust-auto-1',
        clientName: 'Ing. Carlos Ramírez (Ford Lobo Platinum)',
        zoneOrOrigin: 'San Pedro Residencial · Mexicali',
        phone: '686 142 8890',
        lastService: 'Mantenimiento de A/C Automotriz + Gas R134a',
        lastVisitDate: 'Hace 6 meses',
        nextReminderLabel: 'Toca revisión preventiva pre-verano hoy',
        totalSpent: '$4,850 MXN',
        visitsCount: 4,
        status: 'due_today',
        whatsappReminderText:
          'Hola Ing. Carlos, te saludamos de {negocio}. Notamos que se cumplen 6 meses del servicio de A/C de tu Ford Lobo. Antes de que suba la temperatura en Mexicali, tenemos revisión preventiva con prioridad de bahía esta semana. ¿Te agendamos espacio?',
      },
      {
        id: 'cust-auto-2',
        clientName: 'Lic. Sofía Valenzuela (Honda CR-V)',
        zoneOrOrigin: 'Zona Dorada · Mexicali',
        phone: '686 219 4410',
        lastService: 'Afinación Mayor + Frenos Cerámicos',
        lastVisitDate: 'Hace 5 meses (10,000 km)',
        nextReminderLabel: 'Toca cambio de aceite sintético esta semana',
        totalSpent: '$6,200 MXN',
        visitsCount: 3,
        status: 'due_today',
        whatsappReminderText:
          'Hola Sofía, te escribimos de {negocio}. Tu Honda CR-V está próxima a su servicio de 10,000 km. Puedes elegir horario de recepción en nuestra Mini App o responder este mensaje para apartar tu bahía.',
      },
      {
        id: 'cust-auto-3',
        clientName: 'Arq. Roberto Méndez ( Flotilla 3 Pick-ups )',
        zoneOrOrigin: 'Parque Industrial PIMSA · Mexicali',
        phone: '686 305 7721',
        lastService: 'Diagnóstico por Escáner y Suspensión',
        lastVisitDate: 'Hace 2 meses',
        nextReminderLabel: 'Próxima revisión programada en 30 días',
        totalSpent: '$14,900 MXN',
        visitsCount: 7,
        status: 'upcoming',
        whatsappReminderText:
          'Hola Arq. Roberto, de parte de {negocio}: te recordamos que la próxima semana tenemos disponible el mantenimiento programado para las unidades de tu empresa sin tiempo muerto.',
      },
    ];
  }

  if (demo.id === 'border-med') {
    return [
      {
        id: 'cust-med-1',
        clientName: 'Robert & Linda Miller',
        zoneOrOrigin: 'Calexico, CA (Cruza por Garita Centro)',
        phone: '760 554 3190',
        lastService: 'Ultrasonic Dental Cleaning & Whitening',
        lastVisitDate: 'Hace 6 meses',
        nextReminderLabel: '6-Month Checkup Due This Week (Bilingüe)',
        totalSpent: '$420 USD',
        visitsCount: 5,
        status: 'due_today',
        whatsappReminderText:
          'Hello Robert! Warm greetings from {negocio} in Mexicali (5 mins from the border). It has been 6 months since your last dental cleaning. Would you like to book your checkup for this Friday or Saturday via WhatsApp?',
      },
      {
        id: 'cust-med-2',
        clientName: 'Dra. Mariana Gámez',
        zoneOrOrigin: 'Colonia Nueva · Mexicali',
        phone: '686 198 6320',
        lastService: 'Valoración Especializada + Limpieza Ultrasónica',
        lastVisitDate: 'Hace 6 meses',
        nextReminderLabel: 'Toca limpieza semestral preventiva hoy',
        totalSpent: '$3,900 MXN',
        visitsCount: 3,
        status: 'due_today',
        whatsappReminderText:
          'Hola Dra. Mariana, te saludamos de {negocio}. Ya se cumplió tu semestre de limpieza dental preventiva. ¿Te gustaría que te reservemos horario esta semana?',
      },
      {
        id: 'cust-med-3',
        clientName: 'David Hernández',
        zoneOrOrigin: 'El Centro, CA',
        phone: '760 892 1104',
        lastService: 'Resina Estética Alta Precisión',
        lastVisitDate: 'Hace 1 mes',
        nextReminderLabel: 'Revisión de seguimiento en 2 semanas',
        totalSpent: '$290 USD',
        visitsCount: 2,
        status: 'upcoming',
        whatsappReminderText:
          'Hi David, checking in from {negocio} in Mexicali! Everything going great after your dental visit? Let us know if you need to schedule your follow-up.',
      },
    ];
  }

  if (demo.id === 'floreria') {
    return [
      {
        id: 'cust-flo-1',
        clientName: 'Arq. Daniel Osuna',
        zoneOrOrigin: 'San Pedro Residencial · Mexicali',
        phone: '686 244 9012',
        lastService: 'Ramo Buchón 100 Rosas de Invernadero',
        lastVisitDate: 'Hace 1 año (Aniversario)',
        nextReminderLabel: 'Aniversario de bodas en 3 días',
        totalSpent: '$5,400 MXN',
        visitsCount: 4,
        status: 'due_today',
        whatsappReminderText:
          'Hola Daniel, te saludamos de {negocio}. Se acerca la fecha especial de tu aniversario y queríamos avisarte que hoy llegaron rosas frescas de invernadero con envío refrigerado en Mexicali. ¿Te apartamos tu arreglo con dedicatoria?',
      },
      {
        id: 'cust-flo-2',
        clientName: 'Lic. Valeria Beltrán',
        zoneOrOrigin: 'Cataviña · Mexicali',
        phone: '686 177 5034',
        lastService: 'Caja Floral de Autor + Globos',
        lastVisitDate: 'Hace 4 meses',
        nextReminderLabel: 'Cumpleaños familiar esta semana',
        totalSpent: '$3,150 MXN',
        visitsCount: 3,
        status: 'due_today',
        whatsappReminderText:
          'Hola Valeria, de parte de {negocio}: recuerda que puedes pedir tu arreglo floral con entrega el mismo día en toda la Zona Dorada y San Pedro desde nuestra Mini App.',
      },
    ];
  }

  return [
    {
      id: 'cust-cake-1',
      clientName: 'Familia Montoya Grijalva',
      zoneOrOrigin: 'Villafontana · Mexicali',
      phone: '686 281 3349',
      lastService: 'Pastel Personalizado 30 Porciones (Red Velvet)',
      lastVisitDate: 'Hace 11 meses',
      nextReminderLabel: 'Cumpleaños familiar próximo fin de semana',
      totalSpent: '$3,600 MXN',
      visitsCount: 5,
      status: 'due_today',
      whatsappReminderText:
        'Hola Familia Montoya, los saludamos con gusto de {negocio}. Sabemos que este mes celebran cumpleaños en casa y ya tenemos abierta la agenda de pasteles personalizados y postres de vitrina. ¿Les apartamos fecha de entrega?',
    },
    {
      id: 'cust-cake-2',
      clientName: 'Lic. Fernanda Lugo',
      zoneOrOrigin: 'Zona Dorada · Mexicali',
      phone: '686 150 9982',
      lastService: 'Cheesecake Vasco + Caja de Macarons',
      lastVisitDate: 'Hace 3 semanas',
      nextReminderLabel: 'Cliente frecuente de fin de semana (Pick-Up)',
      totalSpent: '$2,450 MXN',
      visitsCount: 6,
      status: 'due_today',
      whatsappReminderText:
        'Hola Fernanda, en {negocio} acabamos de hornear los postres frescos del fin de semana listos para Pick-Up sin hacer fila. ¿Te apartamos tu favorito hoy?',
    },
  ];
}

export const DemoMiniCrmWidget: React.FC<DemoMiniCrmWidgetProps> = ({
  demo,
  officialWhatsapp,
  onRequestDemoForMyBusiness,
  onShowToast,
}) => {
  const [customers, setCustomers] = useState<DemoCustomerRecord[]>(() =>
    getInitialCustomersForDemo(demo)
  );
  const [statusFilter, setStatusFilter] = useState<'all' | 'due_today' | 'sent'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientService, setNewClientService] = useState('');
  const [isAddingClient, setIsAddingClient] = useState(false);

  // Sincronizar si el usuario cambia de demo arriba en el modal
  React.useEffect(() => {
    setCustomers(getInitialCustomersForDemo(demo));
    setStatusFilter('all');
    setSearchQuery('');
  }, [demo.id]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (statusFilter === 'due_today' && c.status !== 'due_today') return false;
      if (statusFilter === 'sent' && c.status !== 'sent') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.clientName.toLowerCase().includes(q) ||
          c.lastService.toLowerCase().includes(q) ||
          c.zoneOrOrigin.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, statusFilter, searchQuery]);

  const dueTodayCount = customers.filter((c) => c.status === 'due_today').length;
  const sentCount = customers.filter((c) => c.status === 'sent').length;

  const handleMarkReminderSent = (customer: DemoCustomerRecord) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customer.id ? { ...c, status: 'sent' } : c))
    );
    onShowToast({
      id: `crm-rem-${Date.now()}`,
      title: 'Recordatorio de recompra preparado',
      message: `Mensaje personalizado listo para ${customer.clientName}. Así recuperas clientes cada mes con un solo toque.`,
      variant: 'success',
      durationMs: 4500,
    });
  };

  const handleAddQuickCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    const sampleItem =
      newClientService.trim() ||
      demo.catalog[0]?.name ||
      'Servicio principal del negocio';
    const created: DemoCustomerRecord = {
      id: `cust-custom-${Date.now()}`,
      clientName: newClientName.trim(),
      zoneOrOrigin: demo.neighborhood || 'Mexicali, B.C.',
      phone: '686 555 0199',
      lastService: sampleItem,
      lastVisitDate: 'Registrado hoy en Mini App',
      nextReminderLabel: 'Recordatorio programado automáticamente',
      totalSpent: demo.catalog[0]?.examplePrice.replace(' (Precio de ejemplo)', '') || '$850 MXN',
      visitsCount: 1,
      status: 'due_today',
      whatsappReminderText: `Hola ${newClientName.trim()}, gracias por tu preferencia en {negocio}. Te escribimos para confirmar si deseas agendar tu próximo servicio de ${sampleItem} con atención prioritaria.`,
    };
    setCustomers((prev) => [created, ...prev]);
    setNewClientName('');
    setNewClientService('');
    setIsAddingClient(false);
    onShowToast({
      id: `crm-new-${Date.now()}`,
      title: 'Cliente agregado al Mini-CRM de demostración',
      message: `${created.clientName} quedó registrado con su guion de recompra por WhatsApp.`,
      variant: 'info',
      durationMs: 4000,
    });
  };

  const rawDigits = (officialWhatsapp || '686 281 3710').replace(/\D/g, '');
  const cleanOfficialPhone =
    rawDigits.length === 10 ? `52${rawDigits}` : rawDigits;

  return (
    <div className="space-y-6">
      {/* Banner explicativo para el dueño del negocio */}
      <div className="rounded-3xl bg-[#0A0F1D] text-white p-6 sm:p-8 border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300">
              <Users className="h-4 w-4" />
              <span>VISTA DEL DUEÑO · MINI-CRM DE RECOMPRA Y RECORDATORIOS</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Haz que los clientes de {demo.name} regresen con 1 toque por WhatsApp
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Un CRM tradicional es complicado y nadie lo llena. En cambio, el{' '}
              <strong className="text-white">Mini-CRM de NEXO DIGITAL</strong> guarda a cada cliente que pide desde tu Mini App, calcula cuándo le toca su próximo servicio (mantenimiento, limpieza, cita o aniversario) y te da un botón listo para escribirle por WhatsApp.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 text-center">
              <div className="font-mono text-xl font-extrabold text-white tabular-nums">
                {customers.length}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                CLIENTES VIP
              </div>
            </div>
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/30 p-3.5 text-center">
              <div className="font-mono text-xl font-extrabold text-amber-300 tabular-nums">
                {dueTodayCount}
              </div>
              <div className="text-[10px] font-mono text-amber-200/90 mt-0.5">
                TOCA RECORDAR
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 text-center">
              <div className="font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
                {sentCount}
              </div>
              <div className="text-[10px] font-mono text-emerald-200/90 mt-0.5">
                CONTACTADOS
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de herramientas del Mini-CRM: filtros, buscador y alta rápida */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/75 p-1 rounded-xl">
          {[
            { id: 'all', label: `Todos (${customers.length})` },
            { id: 'due_today', label: `Toca recordar hoy (${dueTodayCount})` },
            { id: 'sent', label: `Recordatorio enviado (${sentCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setStatusFilter(tab.id as 'all' | 'due_today' | 'sent')
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-[#0A0F1D] shadow-xs'
                  : 'text-slate-600 hover:text-[#0A0F1D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cliente o servicio..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsAddingClient((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Simular nuevo cliente</span>
          </button>
        </div>
      </div>

      {/* Formulario rápido para probar agregar un cliente al Mini-CRM */}
      {isAddingClient && (
        <form
          onSubmit={handleAddQuickCustomer}
          className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Nombre del cliente (ejemplo)
            </label>
            <input
              type="text"
              required
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="Ej. Lic. Jorge Valenzuela"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Último servicio o producto comprado
            </label>
            <input
              type="text"
              value={newClientService}
              onChange={(e) => setNewClientService(e.target.value)}
              placeholder={`Ej. ${demo.catalog[0]?.name || 'Servicio principal'}`}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
            >
              Agregar
            </button>
          </div>
        </form>
      )}

      {/* Lista de clientes del Mini-CRM con botón de recordatorio en 1 toque */}
      <div className="grid grid-cols-1 gap-4">
        {filteredCustomers.map((customer) => {
          const personalizedMsg = customer.whatsappReminderText.replace(
            /\{negocio\}/g,
            demo.name
          );
          const waHref = cleanOfficialPhone
            ? `https://wa.me/${cleanOfficialPhone}?text=${encodeURIComponent(
                personalizedMsg
              )}`
            : '';

          return (
            <div
              key={customer.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4 hover:border-[#0284C7]/50 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-[#0A0F1D]">
                      {customer.clientName}
                    </span>
                    <span className="text-xs text-slate-500">
                      · {customer.zoneOrOrigin}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 font-mono">
                    <span>Tel: {customer.phone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0284C7] font-semibold">
                      {customer.visitsCount}{' '}
                      {customer.visitsCount === 1 ? 'visita' : 'visitas'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-emerald-700">
                      Valor acumulado: {customer.totalSpent}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {customer.status === 'sent' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Recordatorio enviado</span>
                    </span>
                  ) : customer.status === 'due_today' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                      <BellRing className="h-3.5 w-3.5 text-amber-600" />
                      <span>{customer.nextReminderLabel}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium">
                      <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
                      <span>{customer.nextReminderLabel}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-4 rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 space-y-1">
                  <div className="text-[10px] font-mono text-slate-500 font-semibold">
                    ÚLTIMO SERVICIO / COMPRA ({customer.lastVisitDate.toUpperCase()}):
                  </div>
                  <div className="text-xs font-bold text-[#0A0F1D]">
                    {customer.lastService}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-xl bg-emerald-50/50 p-3.5 border border-emerald-200/80 space-y-1">
                  <div className="text-[10px] font-mono text-emerald-800 font-semibold">
                    MENSAJE DE RECOMPRA PRE-LLENADO PARA WHATSAPP:
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    &ldquo;{personalizedMsg}&rdquo;
                  </p>
                </div>

                <div className="lg:col-span-3 flex flex-col gap-2">
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleMarkReminderSent(customer)}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 text-center whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Enviar por WhatsApp</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleMarkReminderSent(customer)}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 text-center whitespace-nowrap cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Simular envío por WhatsApp</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pie de conversión para el dueño del negocio */}
      <div className="rounded-2xl bg-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
            <Sparkles className="h-4 w-4" />
            <span>VENTAJA COMERCIAL PARA TU NEGOCIO EN MEXICALI</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Con este Mini-CRM integrado en tu paquete NEXO, cada cliente que te compra o agenda queda registrado para que puedas invitarlo a regresar en 1 toque sin pagar publicidad extra.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRequestDemoForMyBusiness(demo.name)}
          className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Incluir Mini-CRM en mi propuesta
        </button>
      </div>
    </div>
  );
};
