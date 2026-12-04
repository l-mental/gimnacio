import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Cloud,
  Cpu,
  Download,
  HardDrive,
  Headphones,
  Shield,
  Wrench,
} from 'lucide-react';
import type { BranchId, GymState, StaffUser } from '../types';
import { formatTimeShort } from '../utils/gymHelpers';

interface SettingsBranchesProposalViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onSelectBranch: (b: BranchId | 'all') => void;
  onStateUpdated: (next: GymState) => void;
}

export function SettingsBranchesProposalView({
  state,
  activeBranch,
  onSelectBranch,
  onStateUpdated,
}: SettingsBranchesProposalViewProps) {
  const [backupLabel, setBackupLabel] = useState('');
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function togglePermission(staffMember: StaffUser, key: keyof StaffUser['permissions']) {
    const nextPerms = {
      ...staffMember.permissions,
      [key]: !staffMember.permissions[key],
    };
    try {
      const res = await fetch(`/api/staff/${staffMember.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions: nextPerms }),
      });
      const data = await res.json();
      if (res.ok) {
        onStateUpdated(data.state);
        setStatusMessage(`Permisos actualizados para ${staffMember.fullName}.`);
      }
    } catch {
      // ignore
    }
  }

  async function handleCreateBackup() {
    setCreatingBackup(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: backupLabel || 'Copia Manual en la Nube' }),
      });
      const data = await res.json();
      if (res.ok) {
        onStateUpdated(data.state);
        setBackupLabel('');
        setStatusMessage('Copia de seguridad guardada en la nube correctamente.');
      }
    } finally {
      setCreatingBackup(false);
    }
  }

  function handleDownloadJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ethos-gym-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
          Multi-Sucursal, Permisos, Nube y Propuesta Técnica
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Escalabilidad multi-sede para ETHOS GYM, control de acceso del personal, copias en la nube, equipos requeridos, costos y soporte técnico.
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {statusMessage}
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#E5192D]" />
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-white">
            Arquitectura Multi-Sucursal (1 sola plataforma)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {state.branches.map((branch) => {
            const isActive = activeBranch === branch.id;
            return (
              <div key={branch.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#16191F]">
                <div className="relative h-48 w-full bg-[#0E1013]">
                  <img
                    src={branch.imageUrl}
                    alt={branch.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-xs font-semibold uppercase text-[#E5192D]">{branch.status}</p>
                      <h3 className="font-display text-lg font-bold uppercase">{branch.name}</h3>
                    </div>
                    <span className="font-mono text-xs text-slate-200">{branch.areaSqm} m²</span>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs text-slate-400">
                    {branch.address} · Capacidad {branch.capacity} socios · Base activa{' '}
                    <span className="font-mono font-semibold text-white">{branch.activeMembersBaseline}</span>
                  </p>
                  <p className="text-xs text-slate-300">
                    Áreas: {branch.areas.join(' · ')}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectBranch(branch.id)}
                      className={`rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                        isActive
                          ? 'bg-[#E5192D] text-white'
                          : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {isActive ? 'Sucursal Seleccionada' : 'Filtrar Panel en esta Sede'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#16191F] p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#E5192D]" />
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
            Usuarios y Permisos del Personal
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Activa o restringe módulos críticos por perfil para evitar fugas de caja o ediciones no autorizadas.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-medium text-slate-400">
                <th className="py-2.5 pr-3">Usuario / Rol</th>
                <th className="py-2.5 px-2 text-center">Check-In</th>
                <th className="py-2.5 px-2 text-center">Editar Socios</th>
                <th className="py-2.5 px-2 text-center">Caja</th>
                <th className="py-2.5 px-2 text-center">POS Stock</th>
                <th className="py-2.5 px-2 text-center">Reportes</th>
                <th className="py-2.5 pl-2 text-center">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {state.staff.map((st) => (
                <tr key={st.id} className="hover:bg-white/[0.03]">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-white">{st.fullName}</div>
                    <div className="text-slate-400">
                      {st.role} · {st.branchAccess}
                    </div>
                  </td>
                  {(
                    [
                      'checkIn',
                      'membersEdit',
                      'cashRegister',
                      'inventoryPos',
                      'financialReports',
                      'staffAdmin',
                    ] as const
                  ).map((perm) => (
                    <td key={perm} className="px-2 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={st.permissions[perm]}
                        onChange={() => togglePermission(st, perm)}
                        className="h-4 w-4 cursor-pointer accent-[#E5192D]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#16191F] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-[#E5192D]" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Nube, Copias de Seguridad y Portabilidad
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Acceso desde celular o computadora con respaldo automático diario cifrado y exportación JSON local.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Etiqueta de respaldo..."
              className="rounded-lg border border-white/15 bg-[#0E1013] px-3 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={handleCreateBackup}
              disabled={creatingBackup}
              className="rounded bg-[#E5192D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c81426] disabled:opacity-50"
            >
              {creatingBackup ? 'Respaldando...' : 'Crear Copia en Nube'}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar JSON
            </button>
          </div>
        </div>

        <div className="mt-4 divide-y divide-white/5">
          {state.backups.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <span className="font-medium text-white">{b.label}</span>
                <span className="ml-2 text-slate-400">· {b.destination}</span>
              </div>
              <div className="font-mono text-slate-400 tabular-nums">
                {b.sizeKb} KB · {formatTimeShort(b.createdAt)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#16191F] p-6 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
            Propuesta Técnica, Hardware, Costos y Soporte para ETHOS GYM
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Detalle completo para modernizar la Sede Central (270 m², 150–180 socios) y escalar a la 2ª sucursal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <HardDrive className="h-4 w-4 text-[#E5192D]" />
              1. Equipos Necesarios (Hardware Recomendado)
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">Computadora o All-in-One en Recepción:</strong> Windows 10/11 o macOS con 8 GB RAM y conexión estable a internet.
              </li>
              <li>
                <strong className="text-white">Lector Biométrico de Huella USB:</strong> ZKTeco ZK4500/ZK9500 o DigitalPersona U.are.U 4500 ($65 – $95 USD aprox.).
              </li>
              <li>
                <strong className="text-white">Reconocimiento Facial (Opcional / Recomendado 2ª Sede):</strong> Cámara USB Full HD en mostrador o terminal IP ZKTeco SpeedFace V5L ($190 – $320 USD) con apertura de molinete.
              </li>
              <li>
                <strong className="text-white">Periféricos POS Opcionales:</strong> Impresora térmica 80mm ($45 USD) y lector de código de barras USB ($25 USD) para agilizar venta de suplementos y bebidas.
              </li>
            </ul>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Wrench className="h-4 w-4 text-[#E5192D]" />
              2. Posibilidades de Personalización para ETHOS GYM
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">Identidad Visual Propia:</strong> Logotipo, colores de ETHOS GYM, comprobantes de caja y plantillas de WhatsApp personalizadas.
              </li>
              <li>
                <strong className="text-white">Reglas Operativas a Medida:</strong> Días de tolerancia post-vencimiento, horarios restringidos (ej. Estudiante Mañana), alertas de stock y comisiones por instructor grupal.
              </li>
              <li>
                <strong className="text-white">Migración de Datos Actuales:</strong> Carga inicial de sus 150–180 socios actuales desde Excel/cuadernos sin detener la operación del gimnasio.
              </li>
              <li>
                <strong className="text-white">Acceso Web y Móvil Responsivo:</strong> Monitoreo de caja y asistencias desde cualquier smartphone o laptop del propietario.
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-[#0E1013] p-4">
            <p className="text-xs font-medium text-slate-400">Implementación Inicial (Pago Único)</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-white">$280 USD</p>
            <p className="mt-2 text-xs text-slate-400">
              Configuración en nube, branding ETHOS GYM, migración de socios, conexión de lector biométrico y capacitación del personal.
            </p>
          </div>
          <div className="rounded-lg border border-[#E5192D] bg-[#1A1216] p-4">
            <p className="text-xs font-medium text-[#E5192D]">Plan Nube Mensual — Sede Central</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-white">$49 USD / mes</p>
            <p className="mt-2 text-xs text-slate-300">
              Hasta 500 clientes activos, copias de seguridad diarias, módulo POS, WhatsApp y soporte técnico permanente.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#0E1013] p-4">
            <p className="text-xs font-medium text-slate-400">Escalamiento 2ª Sucursal (Adicional)</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-white">+$29 USD / mes</p>
            <p className="mt-2 text-xs text-slate-400">
              Gestión unificada desde un mismo panel, caja independiente por sede, socios multi-sucursal y reportes consolidados.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0E1013] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Headphones className="mt-0.5 h-5 w-5 shrink-0 text-[#E5192D]" />
            <div>
              <p className="text-sm font-semibold text-white">
                Soporte Técnico Permanente y Actualizaciones en la Nube
              </p>
              <p className="text-xs text-slate-400">
                Atención directa por WhatsApp y asistencia remota (AnyDesk/TeamViewer) de lunes a sábado, monitoreo de respaldos y actualizaciones continuas sin costo extra.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
            <CheckCircle2 className="h-4 w-4" />
            <Cpu className="h-4 w-4" />
            SLA Garantizado
          </span>
        </div>
      </section>
    </div>
  );
}
