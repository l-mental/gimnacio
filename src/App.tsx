import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Fingerprint,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Plus,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { BiometricAccessView } from './components/BiometricAccessView';
import { FinancePosView } from './components/FinancePosView';
import { LandingShowcase } from './components/LandingShowcase';
import { MembersView } from './components/MembersView';
import { OverviewView, type NavTabId } from './components/OverviewView';
import { PlansClassesView } from './components/PlansClassesView';
import { SettingsBranchesProposalView } from './components/SettingsBranchesProposalView';
import { WhatsAppView } from './components/WhatsAppView';
import type { BranchId, GymState } from './types';

const NAV_ITEMS: Array<{ id: NavTabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Resumen Operativo', icon: LayoutDashboard },
  { id: 'members', label: 'Clientes y Membresías', icon: Users },
  { id: 'access', label: 'Control Biométrico', icon: Fingerprint },
  { id: 'whatsapp', label: 'WhatsApp Renovaciones', icon: MessageSquare },
  { id: 'finance', label: 'Caja, POS e Inventario', icon: ShoppingBag },
  { id: 'classes', label: 'Planes y Clases', icon: Calendar },
  { id: 'settings', label: 'Sedes, Nube y Propuesta', icon: Building2 },
];

export default function App() {
  const [state, setState] = useState<GymState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<'landing' | 'admin'>('landing');
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [activeBranch, setActiveBranch] = useState<BranchId | 'all'>('central');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNewMemberModal, setShowNewMemberModal] = useState(false);

  async function fetchState() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('No se pudo cargar la información del sistema.');
      const data = (await res.json()) as GymState;
      setState(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchState();
  }, []);

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Resumen';
  const branchLabel =
    activeBranch === 'all' ? 'Consolidado Multi-Sede' : activeBranch === 'central' ? 'Sede Central' : 'Sede Norte';

  function handleOpenNewMember() {
    setMode('admin');
    setActiveTab('members');
    setShowNewMemberModal(true);
  }

  function handleEnterAdmin(tab: NavTabId = 'overview', openNewMember = false) {
    setMode('admin');
    setActiveTab(tab);
    if (openNewMember) {
      setShowNewMemberModal(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (mode === 'landing') {
    return <LandingShowcase state={state} onEnterAdmin={handleEnterAdmin} />;
  }

  return (
    <div className="min-h-screen bg-[#0E1013] text-slate-100 flex">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#13161B] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <span className="font-display text-xl font-bold tracking-wider text-white whitespace-nowrap shrink-0">
            ETHOS <span className="text-[#E5192D]">GYM</span>
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/10 p-4">
          <label htmlFor="branch-selector" className="block text-xs font-medium text-slate-400">
            Sucursal Activa
          </label>
          <select
            id="branch-selector"
            value={activeBranch}
            onChange={(e) => setActiveBranch(e.target.value as BranchId | 'all')}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#1B1F26] px-3 py-2 text-xs font-medium text-white focus:border-[#E5192D] focus:outline-none"
          >
            <option value="central">Sede Central (270 m²)</option>
            <option value="norte">Sede Norte (Expansión 540 m²)</option>
            <option value="all">Todas las Sucursales</option>
          </select>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E5192D] text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2.5">
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ver Sitio Web ETHOS GYM
          </button>
          <p className="text-[11px] text-slate-500">Acceso Web y Móvil en la Nube</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#13161B]/95 backdrop-blur-md px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-medium text-slate-400 sm:inline whitespace-nowrap">ETHOS GYM</span>
              <span className="hidden text-slate-600 sm:inline">/</span>
              <span className="hidden text-slate-300 md:inline whitespace-nowrap">{branchLabel}</span>
              <span className="hidden text-slate-600 md:inline">/</span>
              <span className="truncate font-semibold text-white">{currentNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenNewMember}
            className="inline-flex items-center gap-1.5 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo Cliente
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-8 w-72 animate-pulse rounded bg-white/10" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-28 animate-pulse rounded-xl border border-white/10 bg-[#16191F]" />
                ))}
              </div>
              <div className="h-72 animate-pulse rounded-xl border border-white/10 bg-[#16191F]" />
            </div>
          ) : loadError || !state ? (
            <div className="rounded-xl border border-rose-500/30 bg-[#16191F] p-8 text-center">
              <p className="text-sm font-medium text-rose-400">{loadError || 'Error al cargar datos.'}</p>
              <button
                type="button"
                onClick={fetchState}
                className="mt-4 rounded bg-[#E5192D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c81426]"
              >
                Reintentar Conexión
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  state={state}
                  activeBranch={activeBranch}
                  onNavigate={setActiveTab}
                  onOpenNewMember={handleOpenNewMember}
                />
              )}
              {activeTab === 'members' && (
                <MembersView
                  state={state}
                  activeBranch={activeBranch}
                  showNewModal={showNewMemberModal}
                  onSetShowNewModal={setShowNewMemberModal}
                  onStateUpdated={setState}
                />
              )}
              {activeTab === 'access' && (
                <BiometricAccessView
                  state={state}
                  activeBranch={activeBranch}
                  onStateUpdated={setState}
                />
              )}
              {activeTab === 'whatsapp' && (
                <WhatsAppView
                  state={state}
                  activeBranch={activeBranch}
                  onStateUpdated={setState}
                />
              )}
              {activeTab === 'finance' && (
                <FinancePosView
                  state={state}
                  activeBranch={activeBranch}
                  onStateUpdated={setState}
                />
              )}
              {activeTab === 'classes' && (
                <PlansClassesView
                  state={state}
                  activeBranch={activeBranch}
                  onStateUpdated={setState}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsBranchesProposalView
                  state={state}
                  activeBranch={activeBranch}
                  onSelectBranch={setActiveBranch}
                  onStateUpdated={setState}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
