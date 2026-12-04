import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageSquare } from 'lucide-react';
import type { BranchId, GymState, Member } from '../types';
import { buildWhatsAppUrl, formatDateShort, formatTimeShort, getMembershipStatus } from '../utils/gymHelpers';

interface WhatsAppViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onStateUpdated: (next: GymState) => void;
}

export function WhatsAppView({ state, activeBranch, onStateUpdated }: WhatsAppViewProps) {
  const scopedMembers =
    activeBranch === 'all' ? state.members : state.members.filter((m) => m.branchId === activeBranch);

  const prioritized = [...scopedMembers].sort((a, b) => {
    return getMembershipStatus(a.expirationDate).daysLeft - getMembershipStatus(b.expirationDate).daysLeft;
  });

  const [selectedMemberId, setSelectedMemberId] = useState<string>(prioritized[0]?.id ?? '');
  const [messageText, setMessageText] = useState<string>(() => {
    const first = prioritized[0];
    if (!first) return '';
    return `Hola ${first.fullName.split(' ')[0]}, te escribimos de ETHOS GYM. Tu plan ${first.planName} vence el ${formatDateShort(first.expirationDate)}. Renueva hoy para mantener tu acceso sin interrupciones a musculación y clases.`;
  });
  const [savingLog, setSavingLog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedMember: Member | undefined =
    scopedMembers.find((m) => m.id === selectedMemberId) ?? prioritized[0];

  function handleSelectMember(member: Member) {
    setSelectedMemberId(member.id);
    const info = getMembershipStatus(member.expirationDate);
    if (info.status === 'vencido') {
      setMessageText(
        `Hola ${member.fullName.split(' ')[0]}, en ETHOS GYM te extrañamos. Tu plan ${member.planName} venció hace ${Math.abs(info.daysLeft)} día(s). Reactiva hoy con 10% de descuento y vuelve a Spinning, Power Combat o sala de pesas.`
      );
    } else if (info.status === 'por_vencer') {
      setMessageText(
        `Hola ${member.fullName.split(' ')[0]}, recordatorio amigable de ETHOS GYM: tu plan ${member.planName} vence en ${info.daysLeft} día(s) (${formatDateShort(member.expirationDate)}). Si renuevas antes del vencimiento accedes al beneficio ETHOS15.`
      );
    } else {
      setMessageText(
        `Hola ${member.fullName.split(' ')[0]}, gracias por entrenar con nosotros en ETHOS GYM. Recuerda que esta semana tenemos cupos en Spinning, Zumba y Power Combat. ¿Te reservamos lugar?`
      );
    }
    setErrorMsg(null);
  }

  async function handleLogDispatch() {
    if (!selectedMember || !messageText.trim()) return;
    setSavingLog(true);
    setErrorMsg(null);
    const info = getMembershipStatus(selectedMember.expirationDate);
    const type =
      info.status === 'vencido'
        ? 'Reactivación'
        : info.status === 'por_vencer'
          ? 'Recordatorio Renovación'
          : 'Promoción';
    try {
      const res = await fetch('/api/whatsapp/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: selectedMember.id, type, message: messageText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo registrar el envío');
      onStateUpdated(data.state);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al registrar envío');
    } finally {
      setSavingLog(false);
    }
  }

  async function handleCopy() {
    if (!messageText) return;
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
          Notificaciones y Renovaciones por WhatsApp
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Cola priorizada por fecha de vencimiento, plantillas editables de recordatorio y envío directo por WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#16191F] lg:col-span-5">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Cola de Renovación Priorizada
            </h2>
            <p className="text-xs text-slate-400">Ordenado desde vencidos hasta renovaciones próximas</p>
          </div>
          <div className="max-h-[480px] divide-y divide-white/5 overflow-y-auto">
            {prioritized.map((member) => {
              const info = getMembershipStatus(member.expirationDate);
              const isSelected = selectedMember?.id === member.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectMember(member)}
                  className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors ${
                    isSelected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{member.fullName}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {member.planName} · <span className="font-mono">{member.phone}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`text-xs font-semibold ${
                        info.status === 'vencido'
                          ? 'text-rose-400'
                          : info.status === 'por_vencer'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                      }`}
                    >
                      {info.label}
                    </span>
                    <div className="font-mono text-[11px] text-slate-500">
                      {formatDateShort(member.expirationDate)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#16191F] p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                  {selectedMember ? `Mensaje para ${selectedMember.fullName}` : 'Selecciona un cliente'}
                </h2>
                {selectedMember && (
                  <p className="text-xs text-slate-400">
                    Objetivo: {selectedMember.goal} · WhatsApp{' '}
                    <span className="font-mono">{selectedMember.phone}</span>
                  </p>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                {errorMsg}
              </div>
            )}

            <textarea
              rows={5}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="mt-4 w-full rounded-lg border border-white/15 bg-[#0E1013] p-3 text-sm text-white focus:border-[#E5192D] focus:outline-none"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copiado' : 'Copiar texto'}
                </button>
                <button
                  type="button"
                  onClick={handleLogDispatch}
                  disabled={savingLog || !selectedMember}
                  className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                  {savingLog ? 'Registrando...' : 'Marcar como enviado'}
                </button>
              </div>

              {selectedMember && (
                <a
                  href={buildWhatsAppUrl(selectedMember.phone, messageText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLogDispatch}
                  className="inline-flex items-center gap-2 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] transition-colors whitespace-nowrap"
                >
                  Abrir en WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#16191F] p-6">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Historial de Recordatorios Enviados
            </h2>
            <div className="mt-3 divide-y divide-white/10">
              {state.whatsAppLogs.map((log) => (
                <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {log.memberName} · <span className="font-normal text-slate-400">{log.type}</span>
                    </span>
                    <span className="font-mono text-slate-400">{formatTimeShort(log.sentAt)}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
