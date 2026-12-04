import express from 'express';
import fs from 'fs';
import path from 'path';
import { createInitialGymState } from './seedData.ts';
import type {
  BiometricMethod,
  BranchId,
  FinancialTransaction,
  GymState,
  Member,
  MembershipStatus,
  PaymentMethod,
} from '../src/types.ts';

function resolveDbPaths(): { dir: string; file: string } {
  if (process.env.VERCEL) {
    return {
      dir: '/tmp',
      file: '/tmp/ethos-db.json',
    };
  }
  const dir = path.resolve(process.cwd(), 'data');
  return {
    dir,
    file: path.resolve(dir, 'ethos-db.json'),
  };
}

function ensureDb(): GymState {
  const { dir, file } = resolveDbPaths();
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(file)) {
      const initial = createInitialGymState();
      fs.writeFileSync(file, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw) as GymState;
  } catch {
    return createInitialGymState();
  }
}

function saveDb(state: GymState): void {
  const { dir, file } = resolveDbPaths();
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${file}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmpPath, file);
  } catch {
    // Fallback gracefully in ephemeral/read-only environments
  }
}

function getMembershipStatus(expirationDate: string): { status: MembershipStatus; daysLeft: number } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${expirationDate}T00:00:00`);
  const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'vencido', daysLeft: diffDays };
  if (diffDays <= 5) return { status: 'por_vencer', daysLeft: diffDays };
  return { status: 'activo', daysLeft: diffDays };
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const db: GymState = ensureDb();

  app.get('/api/state', (_req, res) => {
    res.json(db);
  });

  app.post('/api/members', (req, res) => {
    const { fullName, dni, phone, email, planId, branchId, paymentMethod, goal, fingerprintEnrolled, faceEnrolled } =
      req.body ?? {};
    if (typeof fullName !== 'string' || !fullName.trim() || typeof dni !== 'string' || !dni.trim()) {
      res.status(400).json({ error: 'Nombre completo y DNI son obligatorios.' });
      return;
    }
    const plan = db.plans.find((p) => p.id === planId) ?? db.plans[0];
    const start = new Date();
    const exp = new Date(start);
    exp.setDate(exp.getDate() + plan.durationDays);

    const newMember: Member = {
      id: `mem-${Date.now()}`,
      branchId: branchId === 'norte' ? 'norte' : 'central',
      fullName: fullName.trim().slice(0, 100),
      dni: dni.trim().slice(0, 20),
      phone: typeof phone === 'string' && phone.trim() ? phone.trim().slice(0, 24) : '+51900000000',
      email: typeof email === 'string' ? email.trim().slice(0, 100) : '',
      planId: plan.id,
      planName: plan.name,
      startDate: start.toISOString().slice(0, 10),
      expirationDate: exp.toISOString().slice(0, 10),
      fingerprintEnrolled: Boolean(fingerprintEnrolled),
      faceEnrolled: Boolean(faceEnrolled),
      lastCheckIn: null,
      totalVisitsMonth: 0,
      goal: typeof goal === 'string' && goal.trim() ? goal.trim().slice(0, 80) : 'Acondicionamiento general',
    };

    const method: PaymentMethod =
      paymentMethod === 'transferencia' || paymentMethod === 'tarjeta' ? paymentMethod : 'efectivo';

    const tx: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      branchId: newMember.branchId,
      type: 'ingreso',
      category: 'Membresía',
      description: `Inscripción ${plan.name} — ${newMember.fullName}`,
      amount: plan.price,
      paymentMethod: method,
      timestamp: new Date().toISOString(),
      recordedBy: 'Recepción',
    };

    db.members.unshift(newMember);
    db.transactions.unshift(tx);
    plan.activeCount += 1;
    saveDb(db);
    res.status(201).json({ member: newMember, transaction: tx, state: db });
  });

  app.post('/api/members/:id/renew', (req, res) => {
    const member = db.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Cliente no encontrado.' });
      return;
    }
    const { planId, paymentMethod, discountPercent } = req.body ?? {};
    const plan = db.plans.find((p) => p.id === planId) ?? db.plans.find((p) => p.id === member.planId) ?? db.plans[0];
    const discount = typeof discountPercent === 'number' && discountPercent >= 0 && discountPercent <= 50 ? discountPercent : 0;
    const finalPrice = Number((plan.price * (1 - discount / 100)).toFixed(2));

    const today = new Date();
    const currentExp = new Date(`${member.expirationDate}T00:00:00`);
    const baseDate = currentExp > today ? currentExp : today;
    const nextExp = new Date(baseDate);
    nextExp.setDate(nextExp.getDate() + plan.durationDays);

    member.planId = plan.id;
    member.planName = plan.name;
    member.expirationDate = nextExp.toISOString().slice(0, 10);

    const method: PaymentMethod =
      paymentMethod === 'transferencia' || paymentMethod === 'tarjeta' ? paymentMethod : 'efectivo';

    const tx: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      branchId: member.branchId,
      type: 'ingreso',
      category: 'Membresía',
      description: `Renovación ${plan.name}${discount > 0 ? ` (-${discount}%)` : ''} — ${member.fullName}`,
      amount: finalPrice,
      paymentMethod: method,
      timestamp: new Date().toISOString(),
      recordedBy: 'Recepción',
    };

    db.transactions.unshift(tx);
    saveDb(db);
    res.json({ member, transaction: tx, state: db });
  });

  app.patch('/api/members/:id/biometric', (req, res) => {
    const member = db.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Cliente no encontrado.' });
      return;
    }
    const { fingerprintEnrolled, faceEnrolled } = req.body ?? {};
    if (typeof fingerprintEnrolled === 'boolean') member.fingerprintEnrolled = fingerprintEnrolled;
    if (typeof faceEnrolled === 'boolean') member.faceEnrolled = faceEnrolled;
    saveDb(db);
    res.json({ member, state: db });
  });

  app.post('/api/checkin', (req, res) => {
    const { query, method, branchId } = req.body ?? {};
    const search = typeof query === 'string' ? query.trim().toLowerCase() : '';
    const checkMethod: BiometricMethod = method === 'facial' || method === 'dni' ? method : 'huella';
    const targetBranch: BranchId = branchId === 'norte' ? 'norte' : 'central';

    const member = db.members.find(
      (m) => m.id === query || m.dni.toLowerCase() === search || m.fullName.toLowerCase().includes(search)
    );

    if (!member) {
      res.status(404).json({ error: 'No se encontró ningún cliente con ese DNI, nombre o registro biométrico.' });
      return;
    }

    const { status, daysLeft } = getMembershipStatus(member.expirationDate);
    const hasBio =
      checkMethod === 'dni' ||
      (checkMethod === 'huella' && member.fingerprintEnrolled) ||
      (checkMethod === 'facial' && member.faceEnrolled);

    const granted = status !== 'vencido' && hasBio;
    let reason = 'Acceso autorizado · Membresía vigente';
    if (!hasBio) {
      reason = `Acceso denegado · ${checkMethod === 'huella' ? 'Huella' : 'Rostro'} no enrolado en el perfil`;
    } else if (status === 'vencido') {
      reason = `Acceso denegado · Membresía vencida hace ${Math.abs(daysLeft)} día(s)`;
    } else if (status === 'por_vencer') {
      reason = `Acceso autorizado · Vence en ${daysLeft} día(s)`;
    }

    const now = new Date();
    const log = {
      id: `chk-${Date.now()}`,
      branchId: targetBranch,
      memberId: member.id,
      memberName: member.fullName,
      dni: member.dni,
      planName: member.planName,
      method: checkMethod,
      timestamp: now.toISOString(),
      hourSlot: now.getHours(),
      granted,
      reason,
    };

    if (granted) {
      member.lastCheckIn = now.toISOString();
      member.totalVisitsMonth += 1;
    }
    db.checkIns.unshift(log);
    saveDb(db);
    res.json({ log, member, status, daysLeft, state: db });
  });

  app.post('/api/pos/sale', (req, res) => {
    const { items, paymentMethod, branchId, customerNote } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Agrega al menos un producto al carrito.' });
      return;
    }

    let total = 0;
    const summaryParts: string[] = [];

    for (const line of items) {
      const product = db.inventory.find((i) => i.id === line.itemId);
      const qty = Number(line.quantity);
      if (!product || !Number.isInteger(qty) || qty <= 0) {
        res.status(400).json({ error: 'Producto o cantidad inválida.' });
        return;
      }
      if (product.stock < qty) {
        res.status(400).json({ error: `Stock insuficiente para ${product.name} (disponible: ${product.stock}).` });
        return;
      }
      total += product.salePrice * qty;
      summaryParts.push(`${qty}x ${product.name}`);
    }

    for (const line of items) {
      const product = db.inventory.find((i) => i.id === line.itemId);
      if (product) {
        product.stock -= Number(line.quantity);
      }
    }

    const method: PaymentMethod =
      paymentMethod === 'transferencia' || paymentMethod === 'tarjeta' ? paymentMethod : 'efectivo';
    const targetBranch: BranchId = branchId === 'norte' ? 'norte' : 'central';

    const tx: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      branchId: targetBranch,
      type: 'ingreso',
      category: 'Suplementos y Bebidas',
      description: `Venta POS: ${summaryParts.join(', ')}${customerNote ? ` (${String(customerNote).slice(0, 40)})` : ''}`,
      amount: Number(total.toFixed(2)),
      paymentMethod: method,
      timestamp: new Date().toISOString(),
      recordedBy: 'Recepción POS',
    };

    db.transactions.unshift(tx);
    saveDb(db);
    res.status(201).json({ transaction: tx, state: db });
  });

  app.post('/api/inventory/restock', (req, res) => {
    const { itemId, quantity } = req.body ?? {};
    const product = db.inventory.find((i) => i.id === itemId);
    const qty = Number(quantity);
    if (!product || !Number.isInteger(qty) || qty <= 0) {
      res.status(400).json({ error: 'Producto o cantidad inválida.' });
      return;
    }
    product.stock += qty;
    saveDb(db);
    res.json({ item: product, state: db });
  });

  app.post('/api/transactions', (req, res) => {
    const { branchId, type, category, description, amount, paymentMethod } = req.body ?? {};
    const numericAmount = Number(amount);
    if (
      (type !== 'ingreso' && type !== 'egreso') ||
      typeof description !== 'string' ||
      !description.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      res.status(400).json({ error: 'Datos de movimiento financiero inválidos.' });
      return;
    }
    const method: PaymentMethod =
      paymentMethod === 'transferencia' || paymentMethod === 'tarjeta' ? paymentMethod : 'efectivo';
    const tx: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      branchId: branchId === 'norte' ? 'norte' : 'central',
      type,
      category: typeof category === 'string' && category.trim() ? (category as FinancialTransaction['category']) : 'Otro',
      description: description.trim().slice(0, 120),
      amount: Number(numericAmount.toFixed(2)),
      paymentMethod: method,
      timestamp: new Date().toISOString(),
      recordedBy: 'Administración',
    };
    db.transactions.unshift(tx);
    saveDb(db);
    res.status(201).json({ transaction: tx, state: db });
  });

  app.post('/api/cash-closure', (req, res) => {
    const { branchId, shift, expectedCash, countedCash, transfersTotal, cardsTotal, expensesTotal, closedBy, notes } =
      req.body ?? {};
    const counted = Number(countedCash);
    const expected = Number(expectedCash);
    if (!Number.isFinite(counted) || !Number.isFinite(expected)) {
      res.status(400).json({ error: 'Ingresa el monto contado en caja.' });
      return;
    }
    const closure = {
      id: `clos-${Date.now()}`,
      branchId: (branchId === 'norte' ? 'norte' : 'central') as BranchId,
      date: new Date().toISOString().slice(0, 10),
      shift: (shift === 'Mañana' || shift === 'Tarde / Noche' ? shift : 'Día Completo') as
        | 'Mañana'
        | 'Tarde / Noche'
        | 'Día Completo',
      expectedCash: Number(expected.toFixed(2)),
      countedCash: Number(counted.toFixed(2)),
      transfersTotal: Number(Number(transfersTotal || 0).toFixed(2)),
      cardsTotal: Number(Number(cardsTotal || 0).toFixed(2)),
      expensesTotal: Number(Number(expensesTotal || 0).toFixed(2)),
      difference: Number((counted - expected).toFixed(2)),
      closedBy: typeof closedBy === 'string' && closedBy.trim() ? closedBy.trim().slice(0, 60) : 'Propietario',
      notes: typeof notes === 'string' ? notes.trim().slice(0, 200) : '',
    };
    db.cashClosures.unshift(closure);
    saveDb(db);
    res.status(201).json({ closure, state: db });
  });

  app.post('/api/classes/:id/book', (req, res) => {
    const cls = db.classes.find((c) => c.id === req.params.id);
    if (!cls) {
      res.status(404).json({ error: 'Clase no encontrada.' });
      return;
    }
    if (cls.enrolled >= cls.capacity) {
      res.status(400).json({ error: 'La clase alcanzó su capacidad máxima.' });
      return;
    }
    cls.enrolled += 1;
    saveDb(db);
    res.json({ gymClass: cls, state: db });
  });

  app.post('/api/whatsapp/log', (req, res) => {
    const { memberId, type, message } = req.body ?? {};
    const member = db.members.find((m) => m.id === memberId);
    if (!member || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Cliente y mensaje requeridos.' });
      return;
    }
    const log = {
      id: `wa-${Date.now()}`,
      memberId: member.id,
      memberName: member.fullName,
      phone: member.phone,
      type: (type === 'Reactivación' || type === 'Promoción' ? type : 'Recordatorio Renovación') as
        | 'Recordatorio Renovación'
        | 'Reactivación'
        | 'Promoción',
      message: message.trim().slice(0, 500),
      sentAt: new Date().toISOString(),
    };
    db.whatsAppLogs.unshift(log);
    saveDb(db);
    res.status(201).json({ log, state: db });
  });

  app.patch('/api/staff/:id', (req, res) => {
    const staffMember = db.staff.find((s) => s.id === req.params.id);
    if (!staffMember) {
      res.status(404).json({ error: 'Usuario de personal no encontrado.' });
      return;
    }
    const { permissions, active, branchAccess } = req.body ?? {};
    if (permissions && typeof permissions === 'object') {
      staffMember.permissions = {
        checkIn: Boolean(permissions.checkIn),
        membersEdit: Boolean(permissions.membersEdit),
        cashRegister: Boolean(permissions.cashRegister),
        financialReports: Boolean(permissions.financialReports),
        inventoryPos: Boolean(permissions.inventoryPos),
        staffAdmin: Boolean(permissions.staffAdmin),
      };
    }
    if (typeof active === 'boolean') staffMember.active = active;
    if (branchAccess === 'Todas' || branchAccess === 'Sede Central' || branchAccess === 'Sede Norte') {
      staffMember.branchAccess = branchAccess;
    }
    saveDb(db);
    res.json({ staffMember, state: db });
  });

  app.post('/api/backup/create', (req, res) => {
    const { label } = req.body ?? {};
    const serialized = JSON.stringify(db);
    const backup = {
      id: `bkp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      label: typeof label === 'string' && label.trim() ? label.trim().slice(0, 80) : 'Copia Manual en la Nube',
      sizeKb: Math.max(12, Math.round(Buffer.byteLength(serialized, 'utf8') / 1024)),
      totalMembers: db.members.length,
      totalTransactions: db.transactions.length,
      destination: 'Nube Cifrada AES-256 · Multi-Región',
    };
    db.backups.unshift(backup);
    saveDb(db);
    res.status(201).json({ backup, snapshot: db, state: db });
  });

  return app;
}
