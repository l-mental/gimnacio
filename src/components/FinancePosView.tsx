import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { BranchId, FinancialTransaction, GymState, PaymentMethod } from '../types';
import { formatCurrency, formatDateShort, formatTimeShort } from '../utils/gymHelpers';

interface FinancePosViewProps {
  state: GymState;
  activeBranch: BranchId | 'all';
  onStateUpdated: (next: GymState) => void;
}

type FinanceTab = 'pos' | 'ledger' | 'closure' | 'reports';

const MONTHLY_GROWTH = [
  { month: 'Jul', income: 5420, expense: 2910 },
  { month: 'Ago', income: 5890, expense: 3040 },
  { month: 'Sep', income: 6240, expense: 3120 },
  { month: 'Oct', income: 6780, expense: 3250 },
  { month: 'Nov', income: 7310, expense: 3340 },
  { month: 'Dic', income: 7940, expense: 3420 },
];

export function FinancePosView({ state, activeBranch, onStateUpdated }: FinancePosViewProps) {
  const [subTab, setSubTab] = useState<FinanceTab>('pos');
  const [cart, setCart] = useState<Array<{ itemId: string; quantity: number }>>([]);
  const [posPayment, setPosPayment] = useState<PaymentMethod>('efectivo');
  const [customerNote, setCustomerNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [txType, setTxType] = useState<'ingreso' | 'egreso'>('egreso');
  const [txCategory, setTxCategory] = useState<FinancialTransaction['category']>('Servicios');
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txMethod, setTxMethod] = useState<PaymentMethod>('efectivo');

  const [closureShift, setClosureShift] = useState<'Mañana' | 'Tarde / Noche' | 'Día Completo'>('Día Completo');
  const [countedCash, setCountedCash] = useState('');
  const [closureNotes, setClosureNotes] = useState('');

  const targetBranch: BranchId = activeBranch === 'norte' ? 'norte' : 'central';
  const scopedTx =
    activeBranch === 'all' ? state.transactions : state.transactions.filter((t) => t.branchId === activeBranch);

  const totalIngresos = scopedTx.filter((t) => t.type === 'ingreso').reduce((acc, t) => acc + t.amount, 0);
  const totalEgresos = scopedTx.filter((t) => t.type === 'egreso').reduce((acc, t) => acc + t.amount, 0);
  const cashInflows = scopedTx
    .filter((t) => t.type === 'ingreso' && t.paymentMethod === 'efectivo')
    .reduce((acc, t) => acc + t.amount, 0);
  const cashOutflows = scopedTx
    .filter((t) => t.type === 'egreso' && t.paymentMethod === 'efectivo')
    .reduce((acc, t) => acc + t.amount, 0);
  const expectedCash = Math.max(0, cashInflows - cashOutflows);
  const transfersTotal = scopedTx
    .filter((t) => t.type === 'ingreso' && t.paymentMethod === 'transferencia')
    .reduce((acc, t) => acc + t.amount, 0);
  const cardsTotal = scopedTx
    .filter((t) => t.type === 'ingreso' && t.paymentMethod === 'tarjeta')
    .reduce((acc, t) => acc + t.amount, 0);

  function addToCart(itemId: string) {
    setCart((prev) => {
      const existing = prev.find((line) => line.itemId === itemId);
      if (existing) {
        return prev.map((line) => (line.itemId === itemId ? { ...line, quantity: line.quantity + 1 } : line));
      }
      return [...prev, { itemId, quantity: 1 }];
    });
  }

  function removeFromCart(itemId: string) {
    setCart((prev) => prev.filter((line) => line.itemId !== itemId));
  }

  const cartTotal = cart.reduce((acc, line) => {
    const item = state.inventory.find((i) => i.id === line.itemId);
    return acc + (item ? item.salePrice * line.quantity : 0);
  }, 0);

  async function handleCheckout() {
    if (cart.length === 0) return;
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/pos/sale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          paymentMethod: posPayment,
          branchId: targetBranch,
          customerNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al registrar venta');
      onStateUpdated(data.state);
      setCart([]);
      setCustomerNote('');
      setFeedback('Venta registrada en caja e inventario actualizado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setBusy(false);
    }
  }

  async function handleRestock(itemId: string, quantity: number) {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/inventory/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al reponer');
      onStateUpdated(data.state);
      setFeedback(`Stock actualizado (+${quantity} unidades).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de red');
    }
  }

  async function handleAddTransaction(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: targetBranch,
          type: txType,
          category: txCategory,
          description: txDesc,
          amount: Number(txAmount),
          paymentMethod: txMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al registrar movimiento');
      onStateUpdated(data.state);
      setTxDesc('');
      setTxAmount('');
      setFeedback('Movimiento registrado correctamente.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setBusy(false);
    }
  }

  async function handleClosureSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/cash-closure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: targetBranch,
          shift: closureShift,
          expectedCash,
          countedCash: Number(countedCash),
          transfersTotal,
          cardsTotal,
          expensesTotal: totalEgresos,
          closedBy: 'Propietario / Caja',
          notes: closureNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cerrar caja');
      onStateUpdated(data.state);
      setCountedCash('');
      setClosureNotes('');
      setFeedback('Cierre de caja registrado y archivado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
            Finanzas, Cierre de Caja e Inventario POS
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Venta rápida de suplementos y bebidas con descuento automático de stock, flujo de ingresos/egresos y arqueo de caja.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#16191F] p-1 overflow-x-auto shrink-0">
          {(
            [
              { id: 'pos', label: 'POS & Stock' },
              { id: 'ledger', label: 'Ingresos / Egresos' },
              { id: 'closure', label: 'Cierre de Caja' },
              { id: 'reports', label: 'Reportes Crecimiento' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                setFeedback(null);
                setErrorMsg(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subTab === t.id ? 'bg-[#E5192D] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Ingresos Totales</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatCurrency(totalIngresos)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Egresos / Gastos</span>
            <ArrowDownRight className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatCurrency(totalEgresos)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Saldo Neto en Caja (Efectivo)</span>
            <Calculator className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {formatCurrency(expectedCash)}
          </p>
        </div>
      </div>

      {subTab === 'pos' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Catálogo de Suplementos, Bebidas y Accesorios
              </h2>
              <span className="text-xs text-slate-400">{state.inventory.length} productos</span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                    <th className="py-2.5 pr-3">Producto</th>
                    <th className="py-2.5 px-3">Categoría</th>
                    <th className="py-2.5 px-3 text-right">Precio</th>
                    <th className="py-2.5 px-3 text-right">Stock</th>
                    <th className="py-2.5 pl-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {state.inventory.map((item) => {
                    const isLow = item.stock <= item.minStock;
                    return (
                      <tr key={item.id} className="hover:bg-white/[0.03]">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-white">{item.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">{item.sku}</div>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-300">{item.category}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-white tabular-nums">
                          {formatCurrency(item.salePrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                          <span className={isLow ? 'font-semibold text-amber-400' : 'text-slate-300'}>
                            {isLow && <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />}
                            {item.stock} {item.unit}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isLow && (
                              <button
                                type="button"
                                onClick={() => handleRestock(item.id, 10)}
                                className="rounded border border-amber-500/30 bg-amber-500/15 px-2 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
                              >
                                +10
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={item.stock <= 0}
                              onClick={() => addToCart(item.id)}
                              className="inline-flex items-center gap-1 rounded bg-[#E5192D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#c81426] disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Vender
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#E5192D]" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Ticket de Venta Rápida
              </h2>
            </div>

            {cart.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
                <Package className="mx-auto mb-2 h-6 w-6 text-slate-600" />
                Agrega suplementos o bebidas desde la lista para emitir el cobro.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="divide-y divide-white/10">
                  {cart.map((line) => {
                    const product = state.inventory.find((i) => i.id === line.itemId);
                    if (!product) return null;
                    return (
                      <div key={line.itemId} className="flex items-center justify-between py-2 text-xs">
                        <div>
                          <p className="font-medium text-white">{product.name}</p>
                          <p className="font-mono text-slate-400">
                            {line.quantity} x {formatCurrency(product.salePrice)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-white">
                            {formatCurrency(product.salePrice * line.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(line.itemId)}
                            className="text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-sm font-semibold text-white">
                    <span>Total a Cobrar</span>
                    <span className="font-mono text-lg tabular-nums">{formatCurrency(cartTotal)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Método de Pago</label>
                  <select
                    value={posPayment}
                    onChange={(e) => setPosPayment(e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-xs text-white"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia / Yape / Plin</option>
                    <option value="tarjeta">Tarjeta Débito/Crédito</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Cliente (opcional)</label>
                  <input
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Ej. Socio Mateo"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-xs text-white"
                  />
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCheckout}
                  className="w-full rounded bg-[#E5192D] py-2.5 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50"
                >
                  {busy ? 'Procesando...' : `Cobrar ${formatCurrency(cartTotal)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'ledger' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddTransaction} className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-4 space-y-3">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Registrar Ingreso o Egreso
            </h2>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#0E1013] p-1">
              <button
                type="button"
                onClick={() => setTxType('ingreso')}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  txType === 'ingreso' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                }`}
              >
                Ingreso
              </button>
              <button
                type="button"
                onClick={() => setTxType('egreso')}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  txType === 'egreso' ? 'bg-[#E5192D] text-white' : 'text-slate-400'
                }`}
              >
                Egreso / Gasto
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Categoría</label>
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value as FinancialTransaction['category'])}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
              >
                <option value="Membresía">Membresía</option>
                <option value="Suplementos y Bebidas">Suplementos y Bebidas</option>
                <option value="Nómina">Nómina / Instructores</option>
                <option value="Servicios">Servicios / Mantenimiento</option>
                <option value="Equipamiento">Equipamiento</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Descripción</label>
              <input
                required
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder="Ej. Pago energía eléctrica mensual"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Monto ($)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.1"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Medio</label>
                <select
                  value={txMethod}
                  onChange={(e) => setTxMethod(e.target.value as PaymentMethod)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="tarjeta">Tarjeta</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded bg-[#E5192D] py-2.5 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50"
            >
              Guardar Movimiento
            </button>
          </form>

          <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-8">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Libro de Caja y Movimientos
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                    <th className="py-2.5 pr-3">Hora</th>
                    <th className="py-2.5 px-3">Concepto</th>
                    <th className="py-2.5 px-3">Medio</th>
                    <th className="py-2.5 pl-3 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {scopedTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-400 tabular-nums">
                        {formatTimeShort(tx.timestamp)}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-white">{tx.description}</div>
                        <div className="text-xs text-slate-400">
                          {tx.category} · {tx.recordedBy}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-xs capitalize text-slate-300">{tx.paymentMethod}</td>
                      <td
                        className={`py-2.5 pl-3 text-right font-mono font-semibold tabular-nums ${
                          tx.type === 'ingreso' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.type === 'ingreso' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'closure' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleClosureSubmit} className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-5 space-y-4">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Arqueo y Cierre de Caja
            </h2>
            <div className="space-y-2 rounded-lg border border-white/10 bg-[#0E1013] p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Efectivo esperado en gaveta:</span>
                <span className="font-mono font-semibold text-white">{formatCurrency(expectedCash)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transferencias / QR:</span>
                <span className="font-mono text-slate-300">{formatCurrency(transfersTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tarjetas POS:</span>
                <span className="font-mono text-slate-300">{formatCurrency(cardsTotal)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Turno</label>
              <select
                value={closureShift}
                onChange={(e) => setClosureShift(e.target.value as 'Mañana' | 'Tarde / Noche' | 'Día Completo')}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
              >
                <option value="Mañana">Turno Mañana</option>
                <option value="Tarde / Noche">Turno Tarde / Noche</option>
                <option value="Día Completo">Día Completo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Efectivo Físico Contado ($)</label>
              <input
                required
                type="number"
                step="0.01"
                value={countedCash}
                onChange={(e) => setCountedCash(e.target.value)}
                placeholder={expectedCash.toFixed(2)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 font-mono text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Observaciones</label>
              <input
                value={closureNotes}
                onChange={(e) => setClosureNotes(e.target.value)}
                placeholder="Sin diferencias / depósito bancario"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0E1013] px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded bg-[#E5192D] py-2.5 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#c81426] disabled:opacity-50"
            >
              Ejecutar Cierre de Caja
            </button>
          </form>

          <div className="rounded-xl border border-white/10 bg-[#16191F] p-5 lg:col-span-7">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
              Historial de Cierres
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                    <th className="py-2.5 pr-3">Fecha / Turno</th>
                    <th className="py-2.5 px-3 text-right">Esperado</th>
                    <th className="py-2.5 px-3 text-right">Contado</th>
                    <th className="py-2.5 px-3 text-right">Diferencia</th>
                    <th className="py-2.5 pl-3">Responsable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {state.cashClosures.map((c) => (
                    <tr key={c.id} className="hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-3">
                        <div className="font-mono text-xs text-white">{formatDateShort(c.date)}</div>
                        <div className="text-xs text-slate-400">{c.shift}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {formatCurrency(c.expectedCash)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {formatCurrency(c.countedCash)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono text-xs font-semibold tabular-nums ${
                          c.difference === 0 ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {formatCurrency(c.difference)}
                      </td>
                      <td className="py-2.5 pl-3 text-xs text-slate-300">{c.closedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'reports' && (
        <div className="rounded-xl border border-white/10 bg-[#16191F] p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                Crecimiento Financiero Semestral y Margen Operativo
              </h2>
              <p className="text-xs text-slate-400">
                Comparativa mensual de ingresos (membresías + suplementos) vs. egresos operativos
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-emerald-400">
              Crecimiento acumulado +46.5% en 6 meses
            </span>
          </div>

          <div className="mt-6 grid grid-cols-6 gap-4 border-b border-white/10 pb-4">
            {MONTHLY_GROWTH.map((m) => {
              const incH = Math.round((m.income / 8500) * 140);
              const expH = Math.round((m.expense / 8500) * 140);
              return (
                <div key={m.month} className="flex flex-col items-center gap-2">
                  <span className="font-mono text-[11px] font-medium text-white tabular-nums">
                    ${(m.income / 1000).toFixed(1)}k
                  </span>
                  <div className="flex h-36 items-end gap-1.5">
                    <div
                      style={{ height: `${incH}px` }}
                      className="w-5 rounded-t bg-[#E5192D]"
                      title={`Ingresos ${m.month}: $${m.income}`}
                    />
                    <div
                      style={{ height: `${expH}px` }}
                      className="w-5 rounded-t bg-white/25"
                      title={`Egresos ${m.month}: $${m.expense}`}
                    />
                  </div>
                  <span className="font-mono text-xs text-slate-400">{m.month}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#E5192D]" /> Ingresos Totales
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-white/25" /> Egresos Operativos
              </span>
            </div>
            <span>Proyección Sede Norte: punto de equilibrio estimado con 115 socios activos</span>
          </div>
        </div>
      )}
    </div>
  );
}
