import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Fingerprint,
  MessageSquare,
  Package,
  Users,
} from 'lucide-react';
import type { BranchId, GymState } from '../types';
import { formatCurrency, formatTimeShort, getMembershipStatus } from '../utils/gymHelpers';

export type NavTabId =
  | 'overview'
  | 'members'
  | 'access'
  | 'whatsapp'
  | 'finance'
  | 'classes'
  | 'settings';

interface OverviewViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onNavigate: (tab: NavTabId) => void;
  onOpenNewMember: () => void;
}

const PEAK_HOURS_DATA = [
  { hour: '06h', occupancy: 24, label: '06:00' },
  { hour: '07h', occupancy: 42, label: '07:00' },
  { hour: '08h', occupancy: 36, label: '08:00' },
  { hour: '10h', occupancy: 21, label: '10:00' },
  { hour: '12h', occupancy: 28, label: '12:00' },
  { hour: '15h', occupancy: 31, label: '15:00' },
  { hour: '17h', occupancy: 54, label: '17:00' },
  { hour: '18h', occupancy: 72, label: '18:00' },
  { hour: '19h', occupancy: 84, label: '19:00' },
  { hour: '20h', occupancy: 68, label: '20:00' },
  { hour: '21h', occupancy: 39, label: '21:00' },
];

export function OverviewView({ state, activeBranch, onNavigate, onOpenNewMember }: OverviewViewProps) {
  const scopedMembers =
    activeBranch === 'all' ? state.members : state.members.filter((m) => m.branchId === activeBranch);
  const scopedTransactions =
    activeBranch === 'all' ? state.transactions : state.transactions.filter((t) => t.branchId === activeBranch);
  const scopedClasses =
    activeBranch === 'all' ? state.classes : state.classes.filter((c) => c.branchId === activeBranch);
  const scopedCheckIns =
    activeBranch === 'all' ? state.checkIns : state.checkIns.filter((c) => c.branchId === activeBranch);

  const baselineActive =
    activeBranch === 'all'
      ? state.branches.reduce((acc, b) => acc + b.activeMembersBaseline, 0)
      : state.branches.find((b) => b.id === activeBranch)?.activeMembersBaseline ?? 164;

  const extraMembersAdded = Math.max(0, state.members.length - 10);
  const totalActiveDisplay = baselineActive + extraMembersAdded;

  const renewalQueue = scopedMembers
    .map((m) => ({ member: m, ...getMembershipStatus(m.expirationDate) }))
    .filter((item) => item.status === 'por_vencer' || item.status === 'vencido');

  const todayIncome = scopedTransactions
    .filter((t) => t.type === 'ingreso')
    .reduce((acc, t) => acc + t.amount, 0);

  const lowStockItems = state.inventory.filter((i) => i.stock <= i.minStock);

  const currentOccupancy = activeBranch === 'norte' ? 14 : 46;
  const maxCapacity =
    activeBranch === 'all' ? 565 : state.branches.find((b) => b.id === activeBranch)?.capacity ?? 185;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
            Resumen Operativo — {activeBranch === 'all' ? 'Todas las Sedes' : activeBranch === 'central' ? 'Sede Central (270 m²)' : 'Sede Norte (540 m²)'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Control centralizado de socios activos, accesos biométricos, horarios pico y flujo de caja en tiempo real.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('access')}
            className="inline-flex items-center gap-2 rounded border border-white/15 bg-[#16191F] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Fingerprint className="h-4 w-4 text-[#E5192D]" />
            Terminal Biométrica
          </button>
          <button
            type="button"
            onClick={onOpenNewMember}
            className="inline-flex items-center gap-2 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] transition-colors whitespace-nowrap shrink-0"
          >
            <Users className="h-4 w-4" />
            Registrar Cliente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Clientes Activos</span>
            <span>Meta 180</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {totalActiveDisplay}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
              <ArrowUpRight className="h-3.5 w-3.5" />
              +8.4% mensual
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {scopedMembers.filter((m) => m.fingerprintEnrolled || m.faceEnrolled).length}/{scopedMembers.length} perfiles biométricos en muestra
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Por Vencer / Vencidos</span>
            <span>Alerta WhatsApp</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {renewalQueue.length}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('whatsapp')}
              className="text-xs font-medium text-amber-400 hover:underline whitespace-nowrap"
            >
              Gestionar envíos
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Vencimientos en los próximos 5 días o con mora activa
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Ingresos Registrados</span>
            <span>Membresías + POS</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {formatCurrency(todayIncome)}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="text-xs font-medium text-[#E5192D] hover:underline whitespace-nowrap"
            >
              Ver caja
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {scopedTransactions.filter((t) => t.type === 'ingreso').length} operaciones cobradas en período
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Concurrencia en Sala</span>
            <span>Aforo {maxCapacity}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {currentOccupancy} pers.
            </span>
            <span className="text-xs font-medium text-slate-300 tabular-nums">
              {Math.round((currentOccupancy / maxCapacity) * 100)}% ocupación
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Franja pico habitual: 18:00 a 20:30 hrs
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Horarios de Mayor Concurrencia
              </h2>
              <p className="text-xs text-slate-400">
                Asistencias promedio por hora en musculación, cardio y clases grupales
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">Pico 19:00 · 84 socios</span>
          </div>

          <div className="mt-6 flex h-52 items-end gap-2 border-b border-white/10 pb-3">
            {PEAK_HOURS_DATA.map((slot) => {
              const heightPct = Math.round((slot.occupancy / 90) * 100);
              const isPeak = slot.occupancy >= 65;
              return (
                <div key={slot.hour} className="flex flex-1 flex-col items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {slot.occupancy}
                  </span>
                  <div className="flex h-36 w-full items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-sm transition-colors ${
                        isPeak ? 'bg-[#E5192D]' : 'bg-white/20 hover:bg-white/30'
                      }`}
                      title={`${slot.label}: ${slot.occupancy} ingresos promedio`}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">{slot.hour}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Mayor demanda: 17:00 – 20:30 (Spinning, Zumba y Power Combat)</span>
            <span>Recomendación: tarifa estudiante en valle 10:00 – 15:00</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Clases Grupales Activas
              </h2>
              <p className="text-xs text-slate-400">Cupos y ocupación por disciplina</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('classes')}
              className="text-xs font-medium text-[#E5192D] hover:underline whitespace-nowrap"
            >
              Ver parrilla
            </button>
          </div>

          <div className="mt-4 divide-y divide-white/10">
            {scopedClasses.slice(0, 5).map((cls) => {
              const pct = Math.round((cls.enrolled / cls.capacity) * 100);
              return (
                <div key={cls.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-white">{cls.name}</span>
                    <span className="font-mono text-xs text-slate-300 tabular-nums">
                      {cls.enrolled}/{cls.capacity} cupos
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {cls.days} · {cls.time} · Prof. {cls.instructor}
                    </span>
                    <span className={pct >= 90 ? 'font-medium text-amber-400' : 'text-slate-400'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${pct >= 90 ? 'bg-amber-500' : 'bg-[#E5192D]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Últimos Ingresos Biométricos
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('access')}
              className="text-xs font-medium text-[#E5192D] hover:underline"
            >
              Abrir terminal
            </button>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-3">Cliente</th>
                  <th className="py-2.5 px-3">Método</th>
                  <th className="py-2.5 px-3">Hora</th>
                  <th className="py-2.5 pl-3">Estado de Acceso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {scopedCheckIns.slice(0, 5).map((log) => (
                  <tr key={log.id} className="hover:bg-white/5">
                    <td className="py-2.5 pr-3 font-medium text-white">{log.memberName}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-300 capitalize">{log.method}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-400 tabular-nums">
                      {formatTimeShort(log.timestamp)}
                    </td>
                    <td className="py-2.5 pl-3 text-xs">
                      {log.granted ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          {log.reason}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-rose-400">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          {log.reason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
            Alertas Prioritarias
          </h2>
          <p className="text-xs text-slate-400">Acciones recomendadas para hoy</p>

          <div className="mt-4 divide-y divide-white/10">
            {renewalQueue.slice(0, 3).map(({ member, status, label }) => (
              <div key={member.id} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{member.fullName}</p>
                  <p className="text-xs text-slate-400">
                    {member.planName} ·{' '}
                    <span className={status === 'vencido' ? 'font-medium text-rose-400' : 'font-medium text-amber-400'}>
                      {label}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('whatsapp')}
                  className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#E5192D]" />
                  Recordar
                </button>
              </div>
            ))}

            {lowStockItems.slice(0, 2).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-3 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.name}</p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                    <Package className="h-3.5 w-3.5" />
                    Stock bajo: {item.stock} {item.unit} (mín. {item.minStock})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('finance')}
                  className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Reponer
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
