export type BranchId = 'central' | 'norte';

export type MembershipStatus = 'activo' | 'por_vencer' | 'vencido' | 'congelado';

export type BiometricMethod = 'huella' | 'facial' | 'dni';

export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta';

export type StaffRole = 'Propietario' | 'Recepción y Caja' | 'Entrenador de Sala' | 'Instructor Grupal';

export interface Branch {
  id: BranchId;
  name: string;
  address: string;
  areaSqm: number;
  capacity: number;
  status: 'Operativa' | 'En Expansión';
  activeMembersBaseline: number;
  areas: string[];
  imageUrl: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  description: string;
  durationDays: number;
  price: number;
  includesClasses: boolean;
  multiBranchAccess: boolean;
  activeCount: number;
}

export interface Promotion {
  id: string;
  title: string;
  code: string;
  discountPercent: number;
  validUntil: string;
  appliesTo: string;
  active: boolean;
  redemptions: number;
}

export interface GroupClass {
  id: string;
  branchId: BranchId;
  name: string;
  discipline: 'Spinning' | 'Zumba' | 'Aeróbicos' | 'Power Combat' | 'Musculación';
  instructor: string;
  days: string;
  time: string;
  capacity: number;
  enrolled: number;
}

export interface Member {
  id: string;
  branchId: BranchId;
  fullName: string;
  dni: string;
  phone: string;
  email: string;
  planId: string;
  planName: string;
  startDate: string;
  expirationDate: string;
  fingerprintEnrolled: boolean;
  faceEnrolled: boolean;
  lastCheckIn: string | null;
  totalVisitsMonth: number;
  goal: string;
  notes?: string;
}

export interface CheckInLog {
  id: string;
  branchId: BranchId;
  memberId: string;
  memberName: string;
  dni: string;
  planName: string;
  method: BiometricMethod;
  timestamp: string;
  hourSlot: number;
  granted: boolean;
  reason: string;
}

export interface InventoryItem {
  id: string;
  branchId: BranchId;
  sku: string;
  name: string;
  category: 'Suplementos' | 'Bebidas' | 'Accesorios';
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  unit: string;
}

export interface FinancialTransaction {
  id: string;
  branchId: BranchId;
  type: 'ingreso' | 'egreso';
  category: 'Membresía' | 'Suplementos y Bebidas' | 'Nómina' | 'Servicios' | 'Equipamiento' | 'Otro';
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  timestamp: string;
  recordedBy: string;
}

export interface CashClosure {
  id: string;
  branchId: BranchId;
  date: string;
  shift: 'Mañana' | 'Tarde / Noche' | 'Día Completo';
  expectedCash: number;
  countedCash: number;
  transfersTotal: number;
  cardsTotal: number;
  expensesTotal: number;
  difference: number;
  closedBy: string;
  notes: string;
}

export interface WhatsAppLog {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  type: 'Recordatorio Renovación' | 'Reactivación' | 'Promoción';
  message: string;
  sentAt: string;
}

export interface StaffUser {
  id: string;
  fullName: string;
  email: string;
  role: StaffRole;
  branchAccess: 'Todas' | 'Sede Central' | 'Sede Norte';
  active: boolean;
  permissions: {
    checkIn: boolean;
    membersEdit: boolean;
    cashRegister: boolean;
    financialReports: boolean;
    inventoryPos: boolean;
    staffAdmin: boolean;
  };
}

export interface CloudBackup {
  id: string;
  createdAt: string;
  label: string;
  sizeKb: number;
  totalMembers: number;
  totalTransactions: number;
  destination: string;
}

export interface GymState {
  branches: Branch[];
  plans: MembershipPlan[];
  promotions: Promotion[];
  classes: GroupClass[];
  members: Member[];
  checkIns: CheckInLog[];
  inventory: InventoryItem[];
  transactions: FinancialTransaction[];
  cashClosures: CashClosure[];
  whatsAppLogs: WhatsAppLog[];
  staff: StaffUser[];
  backups: CloudBackup[];
}
