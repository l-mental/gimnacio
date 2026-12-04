import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Fingerprint, KeyRound, ScanFace, ShieldCheck } from 'lucide-react';
import type { BiometricMethod, BranchId, CheckInLog, GymState } from '../types';
import { formatTimeShort } from '../utils/gymHelpers';

interface BiometricAccessViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onStateUpdated: (next: GymState) => void;
}

export function BiometricAccessView({ state, activeBranch, onStateUpdated }: BiometricAccessViewProps) {
  const [method, setMethod] = useState<BiometricMethod>('huella');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<{
    log: CheckInLog;
    status: string;
    daysLeft: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const targetBranch: BranchId = activeBranch === 'norte' ? 'norte' : 'central';
  const scopedLogs =
    activeBranch === 'all' ? state.checkIns : state.checkIns.filter((c) => c.branchId === activeBranch);

  async function triggerCheckIn(searchValue: string, selectedMethod: BiometricMethod) {
    if (!searchValue.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchValue.trim(),
          method: selectedMethod,
          branchId: targetBranch,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en validación de acceso');
      setLastResult({ log: data.log, status: data.status, daysLeft: data.daysLeft });
      onStateUpdated(data.state);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de lectura biométrica');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
          Control de Ingreso Biométrico y Asistencias
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Validación automática por huella digital, reconocimiento facial o DNI con bloqueo inmediato de membresías vencidas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Terminal de Recepción en Vivo
            </h2>
            <span className="font-mono text-xs text-slate-400">
              {targetBranch === 'central' ? 'Sede Central' : 'Sede Norte'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-[#0E1013] p-1">
            {(
              [
                { id: 'huella', label: 'Huella USB', icon: Fingerprint },
                { id: 'facial', label: 'Cámara Facial', icon: ScanFace },
                { id: 'dni', label: 'DNI / Código', icon: KeyRound },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    method === opt.id
                      ? 'bg-[#E5192D] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerCheckIn(query, method);
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Simular lectura (ingresa DNI o nombre del cliente)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ej. 45891203 o Lucía"
                  className="w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#E5192D] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {loading ? 'Validando...' : 'Validar'}
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4">
            <p className="text-xs font-medium text-slate-400">Prueba rápida con socios registrados:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {state.members.slice(0, 5).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setQuery(m.dni);
                    triggerCheckIn(m.id, method);
                  }}
                  className="rounded border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
                >
                  {m.fullName.split(' ')[0]} ({m.dni.slice(-4)})
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          {lastResult && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                lastResult.log.granted
                  ? 'border-emerald-500/30 bg-emerald-500/10'
                  : 'border-rose-500/30 bg-rose-500/10'
              }`}
            >
              <div className="flex items-start gap-3">
                {lastResult.log.granted ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">{lastResult.log.memberName}</p>
                  <p
                    className={`mt-0.5 text-xs font-medium ${
                      lastResult.log.granted ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {lastResult.log.reason}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    Plan: {lastResult.log.planName} · Método: {lastResult.log.method.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-400">
            <div className="flex items-center gap-2 font-medium text-slate-200">
              <ShieldCheck className="h-4 w-4 text-[#E5192D]" />
              Integración física compatible
            </div>
            <p className="mt-1 leading-relaxed">
              Compatible con lectores USB ZKTeco ZK4500/ZK9500, DigitalPersona U.are.U 4500, terminales faciales IP ZKTeco SpeedFace y apertura automática de molinete por relé.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#16191F] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Bitácora de Asistencias
              </h2>
              <p className="text-xs text-slate-400">
                Cada lectura válida suma asistencia mensual y alimenta el mapa de concurrencia
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {scopedLogs.length} eventos
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-3">Hora</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Plan</th>
                  <th className="py-2.5 px-3">Biometría</th>
                  <th className="py-2.5 pl-3">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {scopedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-300 tabular-nums">
                      {formatTimeShort(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-white">{log.memberName}</div>
                      <div className="font-mono text-[11px] text-slate-400">DNI {log.dni}</div>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-300">{log.planName}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-300 capitalize">{log.method}</td>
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
      </div>
    </div>
  );
}
