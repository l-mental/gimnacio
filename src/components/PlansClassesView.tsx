import { useState } from 'react';
import { Calendar, CheckCircle2, Tag, Users } from 'lucide-react';
import type { BranchId, GymState } from '../types';
import { formatCurrency, formatDateShort } from '../utils/gymHelpers';

interface PlansClassesViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onStateUpdated: (next: GymState) => void;
}

export function PlansClassesView({ state, activeBranch, onStateUpdated }: PlansClassesViewProps) {
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const scopedClasses =
    activeBranch === 'all' ? state.classes : state.classes.filter((c) => c.branchId === activeBranch);

  async function handleBookSeat(classId: string) {
    setBookingId(classId);
    setMessage(null);
    try {
      const res = await fetch(`/api/classes/${classId}/book`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo reservar');
      onStateUpdated(data.state);
      setMessage(`Cupo confirmado en ${data.gymClass.name}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Error al reservar');
    } finally {
      setBookingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
          Planes, Promociones y Clases Grupales
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configuración comercial de membresías, códigos promocionales y control de cupos en Spinning, Zumba, Aeróbicos y Power Combat.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {state.plans.map((plan) => (
          <div key={plan.id} className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16191F] p-5">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{plan.durationDays} días</span>
                <span className="font-mono">{plan.activeCount} socios</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold uppercase tracking-wide text-white">
                {plan.name}
              </h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{plan.description}</p>
            </div>
            <div className="mt-5 border-t border-white/10 pt-3">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                  {formatCurrency(plan.price)}
                </span>
                <span className="text-xs font-medium text-[#E5192D]">
                  {plan.multiBranchAccess ? 'Multi-Sede' : plan.includesClasses ? 'Incluye Clases' : 'Sala Pesas'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#E5192D]" />
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Parrilla de Clases Grupales
            </h2>
          </div>

          <div className="mt-4 divide-y divide-white/10">
            {scopedClasses.map((cls) => {
              const full = cls.enrolled >= cls.capacity;
              return (
                <div key={cls.id} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{cls.name}</span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="text-xs text-slate-400">
                        {cls.branchId === 'central' ? 'Sede Central' : 'Sede Norte'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {cls.days} · {cls.time} hrs · Instructor: {cls.instructor}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 tabular-nums">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {cls.enrolled}/{cls.capacity}
                    </span>
                    <button
                      type="button"
                      disabled={full || bookingId === cls.id}
                      onClick={() => handleBookSeat(cls.id)}
                      className="rounded bg-[#E5192D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c81426] disabled:opacity-40 whitespace-nowrap"
                    >
                      {full ? 'Cupo Completo' : bookingId === cls.id ? 'Reservando...' : 'Reservar Cupo'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#E5192D]" />
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Promociones Vigentes
            </h2>
          </div>

          <div className="mt-4 divide-y divide-white/10">
            {state.promotions.map((promo) => (
              <div key={promo.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{promo.title}</span>
                  <span className="font-mono text-xs font-semibold text-[#E5192D]">
                    -{promo.discountPercent}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{promo.appliesTo}</p>
                <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>Código: {promo.code}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    {promo.redemptions} canjes · Hasta {formatDateShort(promo.validUntil)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
