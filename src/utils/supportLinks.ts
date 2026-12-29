import { SupportMessage, TicketStatus } from '../types/store';

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'باز',
  pending: 'در حال بررسی',
  answered: 'پاسخ داده شده',
  closed: 'بسته شده',
};

export const TICKET_STATUS_STYLES: Record<TicketStatus, string> = {
  open: 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
  pending: 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]',
  answered: 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]',
  closed: 'bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]',
};

export function toLatinDigits(value: string): string {
  const fa = '۰۱۲۳۴۵۶۷۸۹';
  const ar = '٠١٢٣٤٥٦٧٨٩';
  return value
    .replace(/[۰-۹]/g, (d) => String(fa.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ar.indexOf(d)));
}

export function normalizeIranPhone(raw: string): string {
  const digits = toLatinDigits(raw).replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0098')) return digits.slice(2);
  if (digits.startsWith('98')) return digits;
  if (digits.startsWith('0')) return `98${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('9')) return `98${digits}`;
  return digits;
}

export function buildWhatsAppUrl(rawPhoneOrLink: string, text?: string): string {
  const trimmed = rawPhoneOrLink.trim();
  if (!trimmed) return '';
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(trimmed)) {
    if (!text) return trimmed;
    const sep = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${sep}text=${encodeURIComponent(text)}`;
  }
  const phone = normalizeIranPhone(trimmed);
  if (!phone) return '';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${phone}${query}`;
}

export function buildTelegramUrl(rawHandleOrPhone: string, text?: string): string {
  const trimmed = rawHandleOrPhone.trim();
  if (!trimmed) return '';
  if (/^https?:\/\/t\.me\//i.test(trimmed)) {
    if (!text) return trimmed;
    const sep = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${sep}text=${encodeURIComponent(text)}`;
  }
  if (trimmed.startsWith('@')) {
    const user = trimmed.slice(1).replace(/\s+/g, '');
    if (!user) return '';
    return `https://t.me/${user}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
  }
  const onlyDigits = toLatinDigits(trimmed).replace(/[^\d+]/g, '');
  const looksLikePhone = /^\+?\d{10,14}$/.test(onlyDigits);
  if (looksLikePhone) {
    const intl = normalizeIranPhone(onlyDigits);
    return `https://t.me/+${intl}`;
  }
  const cleanUser = trimmed.replace(/\s+/g, '').replace(/^t\.me\//i, '');
  if (!cleanUser) return '';
  return `https://t.me/${cleanUser}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function buildRubikaUrl(rawHandleOrLink: string): string {
  const trimmed = rawHandleOrLink.trim();
  if (!trimmed) return '';
  if (/^https?:\/\/rubika\.ir\//i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^@/, '').replace(/^rubika\.ir\//i, '').replace(/\s+/g, '');
  if (!clean) return '';
  return `https://rubika.ir/${clean}`;
}

export function buildTelUrl(rawPhone: string): string {
  const clean = toLatinDigits(rawPhone).replace(/[^\d+]/g, '');
  return clean ? `tel:${clean}` : '';
}

export function getTicketStatus(msg: SupportMessage): TicketStatus {
  if (msg.status) return msg.status;
  if (msg.resolved) return 'closed';
  if (msg.ownerReply) return 'answered';
  return 'open';
}

export function formatTicketShareText(
  template: string,
  brandName: string,
  ticket: {
    ticketCode?: string;
    customerName: string;
    customerPhone: string;
    department?: string;
    orderRef?: string;
    subject: string;
    body: string;
  },
): string {
  const base = template
    .replaceAll('{brand}', brandName)
    .replaceAll('{code}', ticket.ticketCode || 'جدید')
    .replaceAll('{name}', ticket.customerName || 'مشتری')
    .replaceAll('{phone}', ticket.customerPhone || '—')
    .replaceAll('{department}', ticket.department || 'عمومی')
    .replaceAll('{subject}', ticket.subject || '')
    .replaceAll('{body}', ticket.body || '');

  if (ticket.orderRef?.trim()) {
    return `${base}\nکد سفارش: ${ticket.orderRef.trim()}`;
  }
  return base;
}

export function formatPersianDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}
