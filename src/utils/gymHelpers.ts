import type { MembershipStatus } from '../types';

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatTimeShort(isoTimestamp: string | null): string {
  if (!isoTimestamp) return 'Sin registro';
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getMembershipStatus(expirationDate: string): {
  status: MembershipStatus;
  daysLeft: number;
  label: string;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${expirationDate}T00:00:00`);
  const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      status: 'vencido',
      daysLeft: diffDays,
      label: `Vencido (${Math.abs(diffDays)}d)`,
    };
  }
  if (diffDays <= 5) {
    return {
      status: 'por_vencer',
      daysLeft: diffDays,
      label: diffDays === 0 ? 'Vence hoy' : `Vence en ${diffDays}d`,
    };
  }
  return {
    status: 'activo',
    daysLeft: diffDays,
    label: `Activo (${diffDays}d)`,
  };
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
