import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fingerprint,
  RefreshCw,
  ScanFace,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import type { BranchId, GymState, Member, MembershipStatus, PaymentMethod } from '../types';
import { formatCurrency, formatDateShort, getMembershipStatus } from '../utils/gymHelpers';

interface MembersViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  showNewModal: boolean;
  onSetShowNewModal: (open: boolean) => void;
  onStateUpdated: (next: GymState) => void;
}

export function MembersView({
  state,
  activeBranch,
  showNewModal,
  onSetShowNewModal,
  onStateUpdated,
}: MembersViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MembershipStatus>('all');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renewTarget, setRenewTarget] = useState<Member | null>(null);
  const [renewPlanId, setRenewPlanId] = useState(state.plans[0]?.id ?? 'plan-full');
  const [renewPayment, setRenewPayment] = useState<PaymentMethod>('transferencia');
  const [renewDiscount, setRenewDiscount] = useState<number>(0);

  const [fullName, setFullName] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('+51');
  const [email, setEmail] = useState('');
  const [planId, setPlanId] = useState(state.plans[1]?.id ?? state.plans[0]?.id ?? 'plan-full');
  const [branchId, setBranchId] = useState<BranchId>(activeBranch === 'norte' ? 'norte' : 'central');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [goal, setGoal] = useState('Musculación y clases grupales');
  const [fingerprintEnrolled, setFingerprintEnrolled] = useState(true);
  const [faceEnrolled, setFaceEnrolled] = useState(false);

  const scoped = activeBranch === 'all' ? state.members : state.members.filter((m) => m.branchId === activeBranch);

  const filtered = scoped.filter((m) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.dni.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    return getMembershipStatus(m.expirationDate).status === statusFilter;
  });

  async function handleCreateMember(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          dni,
          phone,
          email,
          planId,
          branchId,
          paymentMethod,
          goal,
          fingerprintEnrolled,
          faceEnrolled,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al registrar cliente');
      onStateUpdated(data.state);
      setFullName('');
      setDni('');
      setPhone('+51');
      setEmail('');
      onSetShowNewModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRenewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!renewTarget) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/members/${renewTarget.id}/renew`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: renewPlanId,
          paymentMethod: renewPayment,
          discountPercent: renewDiscount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo renovar');
      onStateUpdated(data.state);
      setRenewTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleBiometric(member: Member, field: 'fingerprintEnrolled' | 'faceEnrolled') {
    try {
      const res = await fetch(`/api/members/${member.id}/biometric`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: !member[field] }),
      });
      const data = await res.json();
      if (res.ok) onStateUpdated(data.state);
    } catch {
      // handled silently
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
            Registro Digital de Clientes y Membresías
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Fichas digitales, control automático de vencimientos, enrolamiento biométrico y renovaciones en un clic.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSetShowNewModal(true)}
          className="inline-flex items-center gap-2 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo Cliente
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-[#16191F]">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, DNI o WhatsApp..."
              className="w-full rounded-lg border border-white/15 bg-[#0E1013] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#E5192D] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#0E1013] p-1 overflow-x-auto border border-white/10">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'activo', label: 'Activos' },
                { id: 'por_vencer', label: 'Por vencer' },
                { id: 'vencido', label: 'Vencidos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-[#E5192D] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-xs font-medium text-slate-400">
                <th className="py-3 pl-4 pr-3">Cliente</th>
                <th className="py-3 px-3">Plan / Sede</th>
                <th className="py-3 px-3">Vencimiento</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3">Biometría</th>
                <th className="py-3 px-3 text-right">Visitas/mes</th>
                <th className="py-3 pl-3 pr-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                    No hay clientes que coincidan con el filtro actual.
                  </td>
                </tr>
              ) : (
                filtered.map((member) => {
                  const { status, label } = getMembershipStatus(member.expirationDate);
                  return (
                    <tr key={member.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 pl-4 pr-3">
                        <div className="font-medium text-white">{member.fullName}</div>
                        <div className="font-mono text-xs text-slate-400 tabular-nums">
                          DNI {member.dni} · {member.phone}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-200">{member.planName}</div>
                        <div className="text-xs text-slate-400">
                          {member.branchId === 'central' ? 'Sede Central' : 'Sede Norte'}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-300 tabular-nums">
                        {formatDateShort(member.expirationDate)}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        {status === 'activo' && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {label}
                          </span>
                        )}
                        {status === 'por_vencer' && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
                            <Clock className="h-3.5 w-3.5" />
                            {label}
                          </span>
                        )}
                        {status === 'vencido' && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-rose-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {label}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleBiometric(member, 'fingerprintEnrolled')}
                            title="Alternar registro de huella"
                            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium transition-colors ${
                              member.fingerprintEnrolled
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                : 'border-white/10 bg-white/5 text-slate-500 hover:text-slate-200'
                            }`}
                          >
                            <Fingerprint className="h-3.5 w-3.5" />
                            Huella
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBiometric(member, 'faceEnrolled')}
                            title="Alternar reconocimiento facial"
                            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium transition-colors ${
                              member.faceEnrolled
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                : 'border-white/10 bg-white/5 text-slate-500 hover:text-slate-200'
                            }`}
                          >
                            <ScanFace className="h-3.5 w-3.5" />
                            Rostro
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {member.totalVisitsMonth}
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setRenewTarget(member);
                            setRenewPlanId(member.planId);
                            setRenewDiscount(0);
                          }}
                          className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-[#E5192D]" />
                          Renovar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#16191F] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl font-semibold uppercase text-white">Registrar Nuevo Cliente</h2>
              <button
                type="button"
                onClick={() => onSetShowNewModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMember} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">Nombre Completo</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. Andrés Mendoza"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">DNI / Documento</label>
                  <input
                    required
                    value={dni}
                    onChange={(e) => setDni(e.target.value)}
                    placeholder="74123980"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 font-mono text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">WhatsApp</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+51987654321"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 font-mono text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Plan de Entrenamiento</label>
                  <select
                    value={planId}
                    onChange={(e) => setPlanId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  >
                    {state.plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatCurrency(p.price)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Sucursal</label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value as BranchId)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  >
                    <option value="central">Sede Central (270 m²)</option>
                    <option value="norte">Sede Norte (540 m²)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Método de Pago</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  >
                    <option value="efectivo">Efectivo en Caja</option>
                    <option value="transferencia">Transferencia / QR</option>
                    <option value="tarjeta">Tarjeta POS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Correo (opcional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cliente@correo.com"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">Objetivo / Clases de interés</label>
                  <input
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white focus:border-[#E5192D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-white/10 bg-[#0E1013] p-3 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={fingerprintEnrolled}
                    onChange={(e) => setFingerprintEnrolled(e.target.checked)}
                    className="h-4 w-4 accent-[#E5192D]"
                  />
                  Enrolar Huella Digital ahora
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={faceEnrolled}
                    onChange={(e) => setFaceEnrolled(e.target.checked)}
                    className="h-4 w-4 accent-[#E5192D]"
                  />
                  Enrolar Reconocimiento Facial
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onSetShowNewModal(false)}
                  className="rounded border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : 'Registrar y Cobrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {renewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#16191F] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl font-semibold uppercase text-white">Renovar Membresía</h2>
              <button
                type="button"
                onClick={() => setRenewTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRenewSubmit} className="mt-4 space-y-4">
              <p className="text-sm text-slate-300">
                Cliente: <strong className="text-white">{renewTarget.fullName}</strong> (vencimiento actual{' '}
                <span className="font-mono">{formatDateShort(renewTarget.expirationDate)}</span>)
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-300">Plan a Renovar</label>
                <select
                  value={renewPlanId}
                  onChange={(e) => setRenewPlanId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
                >
                  {state.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatCurrency(p.price)} ({p.durationDays} días)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Método de Pago</label>
                  <select
                    value={renewPayment}
                    onChange={(e) => setRenewPayment(e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Promoción (%)</label>
                  <select
                    value={renewDiscount}
                    onChange={(e) => setRenewDiscount(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
                  >
                    <option value={0}>Sin descuento (0%)</option>
                    <option value={10}>Fidelidad (-10%)</option>
                    <option value={15}>Renovación Anticipada (-15%)</option>
                    <option value={20}>Dúo / Promo (-20%)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenewTarget(null)}
                  className="rounded border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50"
                >
                  {submitting ? 'Procesando...' : 'Confirmar Renovación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
