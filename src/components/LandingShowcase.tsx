import {
  ArrowRight,
  Check,
  Dumbbell,
  Fingerprint,
  Flame,
  LayoutDashboard,
  ShoppingBag,
} from 'lucide-react';
import type { GymState } from '../types';
import { formatCurrency } from '../utils/gymHelpers';
import type { NavTabId } from './OverviewView';

interface LandingShowcaseProps {
  state: GymState | null;
  onEnterAdmin: (tab?: NavTabId, openNewMember?: boolean) => void;
}

const FACILITY_IMG = '/src/assets/images/ethos_gym_facility_1796346890749.jpg';
const EXPANSION_IMG = '/src/assets/images/ethos_expansion_render_1796346890378.jpg';

export function LandingShowcase({ state, onEnterAdmin }: LandingShowcaseProps) {
  const plans = state?.plans ?? [
    {
      id: 'plan-musc',
      name: 'Musculación + Cardio',
      description: 'Acceso completo a sala de musculación, peso libre y zona cardio en horario continuo.',
      durationDays: 30,
      price: 38,
      includesClasses: false,
      multiBranchAccess: false,
      activeCount: 74,
    },
    {
      id: 'plan-full',
      name: 'ETHOS Full Clases',
      description: 'Musculación, cardio y clases ilimitadas de Spinning, Zumba, Aeróbicos y Power Combat.',
      durationDays: 30,
      price: 49,
      includesClasses: true,
      multiBranchAccess: false,
      activeCount: 62,
    },
    {
      id: 'plan-trimestral',
      name: 'Trimestral Black Multi-Sede',
      description: '90 días de acceso total con evaluación física mensual y acceso a todas las sucursales.',
      durationDays: 90,
      price: 129,
      includesClasses: true,
      multiBranchAccess: true,
      activeCount: 19,
    },
  ];

  const activeClientsCount = state
    ? state.branches.reduce((acc, b) => acc + b.activeMembersBaseline, 0) + Math.max(0, state.members.length - 10)
    : 192;

  return (
    <div className="min-h-screen bg-[#0E1013] text-slate-100">
      {/* Top Bar Contract: 3 zones only */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E1013]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#inicio"
            className="font-display text-2xl font-bold tracking-wider text-white whitespace-nowrap shrink-0"
          >
            ETHOS <span className="text-[#E5192D]">GYM</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#inicio" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Inicio
            </a>
            <a href="#nosotros" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Nosotros
            </a>
            <a href="#planes" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Planes
            </a>
            <a href="#servicios" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Servicios
            </a>
            <a href="#sedes" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Sedes
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onEnterAdmin('overview')}
            className="inline-flex items-center gap-2 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Panel de Gestión
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="inicio" className="relative overflow-hidden">
        <div className="relative min-h-[540px] lg:min-h-[600px] flex items-center">
          <img
            src={FACILITY_IMG}
            alt="ETHOS GYM Sede Central"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E1013] via-[#0E1013]/80 to-[#0E1013]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1013] via-transparent to-black/30" />

          <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 py-20 sm:px-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">
              Sede Central 270 m² · Próxima Sede Norte 540 m²
            </p>
            <h1 className="mx-auto mt-3 max-w-3xl font-display text-5xl font-bold uppercase tracking-tight text-white sm:text-6xl lg:text-7xl text-balance">
              ETHOS <span className="text-[#E5192D]">GYM</span> FITNESS
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Sala de musculación, área cardio y clases grupales de Spinning, Zumba, Aeróbicos y Power Combat con control biométrico, recordatorios por WhatsApp y gestión financiera en la nube.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onEnterAdmin('overview')}
                className="inline-flex items-center gap-2 rounded bg-[#E5192D] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#c81426] transition-colors whitespace-nowrap"
              >
                Abrir Sistema de Gestión
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#planes"
                className="inline-flex items-center gap-2 rounded border border-white/25 bg-white/10 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                Ver Planes y Precios
              </a>
            </div>
          </div>

          {/* Sharp Crimson Angled Divider matching reference */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 overflow-hidden">
            <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="h-full w-full">
              <polygon points="0,48 480,14 960,48 1440,8 1440,48" fill="#E5192D" />
              <polygon points="0,48 520,26 1020,48 1440,22 1440,48" fill="#0E1013" />
            </svg>
          </div>
        </div>
      </section>

      {/* Discipline Athletic Strip */}
      <div className="border-y border-white/10 bg-[#14171C] py-5">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 font-display text-xl sm:text-2xl font-bold uppercase tracking-widest">
          <span className="athletic-outline">MUSCULACIÓN</span>
          <span className="text-[#E5192D]">·</span>
          <span className="text-white">SPINNING</span>
          <span className="text-[#E5192D]">·</span>
          <span className="athletic-outline">ZUMBA</span>
          <span className="text-[#E5192D]">·</span>
          <span className="text-white">POWER COMBAT</span>
          <span className="text-[#E5192D]">·</span>
          <span className="athletic-outline">AERÓBICOS</span>
        </div>
      </div>

      {/* Kettlebell Split Section */}
      <section id="nosotros" className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Kettlebell Silhouette Frame */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-72 sm:w-80">
              <svg viewBox="0 0 320 350" className="w-full drop-shadow-2xl">
                <defs>
                  <clipPath id="kettlebellClip">
                    <path d="M105,95 C105,35 215,35 215,95 L215,118 C252,135 280,175 280,225 C280,295 230,332 160,332 C90,332 40,295 40,225 C40,175 68,135 105,118 Z M125,95 L195,95 C195,58 125,58 125,95 Z" />
                  </clipPath>
                </defs>
                {/* Handle */}
                <path
                  d="M102,115 C102,26 218,26 218,115"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M102,115 C102,26 218,26 218,115"
                  fill="none"
                  stroke="#181B20"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Body Image */}
                <image
                  href={FACILITY_IMG}
                  x="20"
                  y="90"
                  width="280"
                  height="260"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#kettlebellClip)"
                />
                {/* Kettlebell Rim */}
                <path
                  d="M105,118 C68,135 40,175 40,225 C40,295 90,332 160,332 C230,332 280,295 280,225 C280,175 252,135 215,118"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                />
              </svg>
            </div>
          </div>

          {/* Copy + Key Metrics */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5192D]">
              Sobre ETHOS GYM & Tecnología
            </p>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl text-balance">
              Nada es imposible cuando <span className="text-[#E5192D]">combinas disciplina y gestión inteligente</span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              Operamos con más de 160 socios activos en 270 m² de equipamiento especializado y nos preparamos para inaugurar una segunda sede de mayor capacidad desde una única plataforma en la nube.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-[#16191F] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Fingerprint className="h-4 w-4 text-[#E5192D]" />
                  Acceso Biométrico Automático
                </div>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                  Huella digital y reconocimiento facial sincronizados con el vencimiento de cada mensualidad.
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#16191F] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Flame className="h-4 w-4 text-[#E5192D]" />
                  Recordatorios WhatsApp & Caja
                </div>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                  Alertas de renovación antes del vencimiento, control de caja, suplementos y reportes financieros.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-8 pt-3">
              <button
                type="button"
                onClick={() => onEnterAdmin('access')}
                className="rounded bg-[#E5192D] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#c81426] transition-colors"
              >
                Probar Control Biométrico
              </button>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-[#E5192D] tabular-nums">
                  {activeClientsCount}+
                </span>
                <span className="text-xs text-slate-400">Clientes Activos en Red</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section matching template */}
      <section id="planes" className="border-t border-white/10 bg-[#13161B] py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5192D]">
              Membresías Flexibles
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Planes de Entrenamiento ETHOS GYM
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, idx) => {
              const featured = idx === 1;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-lg border p-6 transition-colors ${
                    featured
                      ? 'border-[#E5192D] bg-[#1A1D24]'
                      : 'border-white/10 bg-[#16191F] hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{plan.durationDays} días</span>
                      <span className="font-mono tabular-nums">{plan.activeCount} activos</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold uppercase tracking-wide text-white">
                      {plan.name}
                    </h3>
                    <p className="mt-2 text-xs text-slate-400 leading-relaxed">{plan.description}</p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs text-slate-300">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E5192D]" />
                        Sala de Musculación y Cardio
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E5192D]" />
                        Ingreso por Huella o Rostro
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E5192D]" />
                        {plan.includesClasses
                          ? 'Spinning, Zumba, Aeróbicos y Power Combat'
                          : 'Evaluación inicial de rutina'}
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E5192D]" />
                        {plan.multiBranchAccess ? 'Acceso Multi-Sucursal incluido' : 'Sede Central 270 m²'}
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-3xl font-bold text-white tabular-nums">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-xs text-slate-400">/ {plan.durationDays} días</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterAdmin('members', true)}
                      className="mt-4 w-full rounded bg-[#E5192D] py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#c81426] transition-colors"
                    >
                      Inscribir Cliente
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services & Management Capabilities Grid */}
      <section id="servicios" className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5192D]">
              Ecosistema Operativo
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Servicios y Gestión Inteligente
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onEnterAdmin('settings')}
            className="rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#c81426] transition-colors whitespace-nowrap shrink-0"
          >
            Ver Equipos y Costos
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Musculación & Clases',
              desc: 'Control de cupos para Spinning, Zumba, Aeróbicos y Power Combat en vivo.',
              icon: Dumbbell,
              tab: 'classes' as NavTabId,
            },
            {
              title: 'Control Biométrico',
              desc: 'Huella digital y reconocimiento facial para validar membresías al instante.',
              icon: Fingerprint,
              tab: 'access' as NavTabId,
            },
            {
              title: 'Caja & Suplementos POS',
              desc: 'Venta de proteínas, bebidas e isotónicos con cierre de caja automático.',
              icon: ShoppingBag,
              tab: 'finance' as NavTabId,
            },
            {
              title: 'WhatsApp y Renovaciones',
              desc: 'Recordatorios de renovación personalizados y seguimiento de vencimientos.',
              icon: Flame,
              tab: 'whatsapp' as NavTabId,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#16191F] p-6 hover:border-[#E5192D]/60 transition-colors"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded bg-[#E5192D]/15 text-[#E5192D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold uppercase tracking-wide text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterAdmin(card.tab)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E5192D] hover:text-white transition-colors"
                >
                  Abrir Módulo
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Bold Crimson Stats Row matching reference */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-y border-white/10 py-10 lg:grid-cols-4">
          <div>
            <p className="font-display text-4xl font-bold text-[#E5192D] sm:text-5xl tabular-nums">
              {activeClientsCount}+
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Clientes Activos
            </p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-[#E5192D] sm:text-5xl tabular-nums">
              270 m²
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Sede Central Operativa
            </p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-[#E5192D] sm:text-5xl tabular-nums">
              4
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Disciplinas Grupales
            </p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-[#E5192D] sm:text-5xl tabular-nums">
              540 m²
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
              2ª Sucursal Proyectada
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Branch Gallery & Proposal CTA */}
      <section id="sedes" className="bg-[#13161B] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="group relative overflow-hidden rounded-lg border border-white/10">
              <img
                src={FACILITY_IMG}
                alt="ETHOS GYM Sede Central"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E5192D]">
                    Sede Central · 270 m²
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                    Musculación, Cardio y Clases
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterAdmin('overview')}
                  className="rounded bg-[#E5192D] px-3.5 py-2 text-xs font-semibold uppercase text-white hover:bg-[#c81426]"
                >
                  Gestionar
                </button>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-lg border border-white/10">
              <img
                src={EXPANSION_IMG}
                alt="ETHOS GYM Sede Norte Expansión"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E5192D]">
                    2ª Sucursal · 540 m²
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                    Escalable Multi-Sucursal en la Nube
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterAdmin('settings')}
                  className="rounded border border-white/30 bg-black/50 px-3.5 py-2 text-xs font-semibold uppercase text-white hover:bg-black/75"
                >
                  Equipos y Costos
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#0E1013] py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <span className="font-display text-sm font-bold tracking-wider text-white">
            ETHOS <span className="text-[#E5192D]">GYM</span>
          </span>
          <span>Plataforma Integral de Gestión Inteligente · Acceso Web y Móvil en la Nube</span>
        </div>
      </footer>
    </div>
  );
}
