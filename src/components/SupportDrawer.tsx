import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  MessageSquarePlus,
  Pencil,
  Phone,
  Send,
  Ticket,
  X,
} from 'lucide-react';
import {
  CustomerProfile,
  Order,
  StoreSettings,
  SupportMessage,
  TicketPriority,
} from '../types/store';
import { toFaDigits } from '../data/initialData';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  buildRubikaUrl,
  buildTelUrl,
  buildTelegramUrl,
  buildWhatsAppUrl,
  formatPersianDate,
  formatTicketShareText,
  getTicketStatus,
} from '../utils/supportLinks';
import { RubikaIcon, TelegramIcon, WhatsAppIcon } from './MessengerIcons';

interface SupportDrawerProps {
  open: boolean;
  initialTab?: 'new' | 'tickets';
  customer: CustomerProfile | null;
  orders: Order[];
  tickets: SupportMessage[];
  settings: StoreSettings;
  editMode: boolean;
  isAdmin?: boolean;
  isSignedIn?: boolean;
  onGoogleSignIn: () => void;
  onClose: () => void;
  onOpenAdminSupportTab: () => void;
  onSubmitTicket: (input: {
    customerId?: string;
    customerName: string;
    customerPhone: string;
    department: string;
    priority: TicketPriority;
    orderRef?: string;
    subject: string;
    body: string;
  }) => SupportMessage;
  onNotify: (msg: string) => void;
}

export function SupportDrawer({
  open,
  initialTab = 'new',
  customer,
  orders,
  tickets,
  settings,
  editMode,
  isAdmin,
  isSignedIn,
  onGoogleSignIn,
  onClose,
  onOpenAdminSupportTab,
  onSubmitTicket,
  onNotify,
}: SupportDrawerProps) {
  const cfg = settings.support;
  const departments = cfg.departments.length > 0 ? cfg.departments : ['پشتیبانی عمومی'];

  const [tab, setTab] = useState<'new' | 'tickets'>(initialTab);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(departments[0]);
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [orderRef, setOrderRef] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SupportMessage | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setSubmittedTicket(null);
    if (customer) {
      setName((prev) => prev || customer.fullName);
      setPhone((prev) => prev || customer.phone);
    }
    setDepartment((prev) => (departments.includes(prev) ? prev : departments[0]));
  }, [open, initialTab, customer]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const waUrlBase = cfg.whatsappEnabled ? buildWhatsAppUrl(cfg.whatsapp) : '';
  const tgUrlBase = cfg.telegramEnabled ? buildTelegramUrl(cfg.telegram) : '';
  const rbUrlBase = cfg.rubikaEnabled ? buildRubikaUrl(cfg.rubika) : '';
  const telUrl = cfg.directPhoneEnabled ? buildTelUrl(settings.phone) : '';

  const hasAnyActiveMessenger = Boolean(waUrlBase || tgUrlBase || rbUrlBase || telUrl);
  const hasEnabledUnconfigured =
    (cfg.whatsappEnabled && !cfg.whatsapp.trim()) ||
    (cfg.telegramEnabled && !cfg.telegram.trim()) ||
    (cfg.rubikaEnabled && !cfg.rubika.trim());

  const visibleTickets = customer
    ? tickets.filter(
        (t) =>
          t.customerId === customer.id ||
          t.customerPhone.replace(/[^\d۰-۹]/g, '') === customer.phone.replace(/[^\d۰-۹]/g, ''),
      )
    : tickets;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    const created = onSubmitTicket({
      customerId: customer?.id,
      customerName: name.trim() || customer?.fullName || 'مهمان',
      customerPhone: phone.trim() || customer?.phone || '—',
      department,
      priority,
      orderRef: orderRef.trim() || undefined,
      subject: subject.trim(),
      body: body.trim(),
    });
    setSubmittedTicket(created);
    setSubject('');
    setBody('');
    setOrderRef('');
    setPriority('normal');
    onNotify(`تیکت ${created.ticketCode ?? ''} ثبت شد`);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onNotify(label);
  };

  const renderChannelButtons = (shareText?: string) => (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-2">
      {cfg.whatsappEnabled &&
        (waUrlBase ? (
          <a
            href={buildWhatsAppUrl(cfg.whatsapp, shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#16a34a] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{shareText ? `ارسال در ${cfg.whatsappLabel}` : cfg.whatsappLabel}</span>
          </a>
        ) : isAdmin ? (
          <button
            type="button"
            onClick={() => onOpenAdminSupportTab()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-medium text-[#64748b] hover:border-[#16a34a] hover:text-[#16a34a]"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{cfg.whatsappLabel} (ثبت شماره)</span>
          </button>
        ) : null)}

      {cfg.telegramEnabled &&
        (tgUrlBase ? (
          <a
            href={buildTelegramUrl(cfg.telegram, shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0088cc] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <TelegramIcon className="h-4 w-4 shrink-0" />
            <span>{shareText ? `ارسال در ${cfg.telegramLabel}` : cfg.telegramLabel}</span>
          </a>
        ) : isAdmin ? (
          <button
            type="button"
            onClick={() => onOpenAdminSupportTab()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-medium text-[#64748b] hover:border-[#0088cc] hover:text-[#0088cc]"
          >
            <TelegramIcon className="h-4 w-4 shrink-0" />
            <span>{cfg.telegramLabel} (ثبت آیدی)</span>
          </button>
        ) : null)}

      {cfg.rubikaEnabled &&
        (rbUrlBase ? (
          <a
            href={rbUrlBase}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (shareText) {
                navigator.clipboard?.writeText(shareText).catch(() => {});
                onNotify('متن تیکت کپی شد — در صفحه روبیکا ارسال کنید');
              }
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5b21b6] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <RubikaIcon className="h-4 w-4 shrink-0" />
            <span>{shareText ? `ارسال در ${cfg.rubikaLabel}` : cfg.rubikaLabel}</span>
          </a>
        ) : isAdmin ? (
          <button
            type="button"
            onClick={() => onOpenAdminSupportTab()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-medium text-[#64748b] hover:border-[#5b21b6] hover:text-[#5b21b6]"
          >
            <RubikaIcon className="h-4 w-4 shrink-0" />
            <span>{cfg.rubikaLabel} (ثبت آیدی)</span>
          </button>
        ) : null)}

      {cfg.directPhoneEnabled && telUrl && !shareText && (
        <a
          href={telUrl}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#d6d9df] bg-white px-3 text-xs font-semibold text-[#071836] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
        >
          <Phone className="h-4 w-4 shrink-0" />
          <span>{cfg.directPhoneLabel}</span>
        </a>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label={cfg.panelTitle}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e2e6ef] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Headphones className="h-5 w-5 text-[var(--color-accent)]" />
            <div>
              <h2 className="text-base font-bold text-[#071836]">{cfg.panelTitle}</h2>
              {cfg.responseTimeNote && (
                <p className="text-[11px] text-[#748096]">{cfg.responseTimeNote}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && editMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminSupportTab();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-[#071836] px-2.5 text-[11px] font-semibold text-white hover:bg-[var(--color-accent)]"
              >
                <Pencil className="h-3 w-3" />
                <span>ویرایش این بخش</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پشتیبانی"
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 border-b border-[#e2e6ef] bg-[#f7f9fc] px-4 py-2">
          <button
            type="button"
            onClick={() => {
              setTab('new');
              setSubmittedTicket(null);
            }}
            className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'new'
                ? 'bg-white text-[var(--color-accent)] shadow-sm'
                : 'text-[#4c5870] hover:text-[#071836]'
            }`}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>ارسال تیکت جدید</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('tickets')}
            className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'tickets'
                ? 'bg-white text-[var(--color-accent)] shadow-sm'
                : 'text-[#4c5870] hover:text-[#071836]'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            <span className="tabular-nums">تیکت‌های من ({toFaDigits(visibleTickets.length)})</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {tab === 'new' ? (
            submittedTicket ? (
              <div className="space-y-5">
                <div className="space-y-2 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#059669]" />
                  <h3 className="text-base font-bold text-[#071836]">تیکت شما با موفقیت ثبت شد</h3>
                  <p className="text-xs text-[#4c5870]">
                    کد پیگیری:{' '}
                    <span className="font-bold text-[#071836] tabular-nums" dir="ltr">
                      {submittedTicket.ticketCode}
                    </span>
                  </p>
                  <p className="text-xs leading-relaxed text-[#4c5870]">
                    این تیکت در پنل مدیریت ذخیره شد. برای دریافت سریع‌تر پاسخ، می‌توانید همین متن را مستقیم به پیام‌رسان‌های ما هم بفرستید:
                  </p>
                </div>

                {renderChannelButtons(
                  formatTicketShareText(
                    cfg.prefillMessageTemplate,
                    settings.brandName,
                    submittedTicket,
                  ),
                )}

                <div className="flex flex-wrap items-center gap-2 border-t border-[#e2e6ef] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        formatTicketShareText(
                          cfg.prefillMessageTemplate,
                          settings.brandName,
                          submittedTicket,
                        ),
                        'متن کامل تیکت کپی شد',
                      )
                    }
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#d6d9df] bg-white px-3 text-xs font-semibold text-[#071836] hover:bg-[#f7f9fc]"
                  >
                    <Copy className="h-4 w-4" />
                    <span>کپی متن تیکت</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedTicket(null);
                      setTab('tickets');
                    }}
                    className="h-10 flex-1 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white hover:opacity-90"
                  >
                    مشاهده در تیکت‌های من
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {cfg.panelSubtitle && (
                  <p className="text-xs leading-relaxed text-[#4c5870]">{cfg.panelSubtitle}</p>
                )}

                {/* Quick Messenger Contact Box */}
                {(hasAnyActiveMessenger || (isAdmin && hasEnabledUnconfigured)) && (
                  <div className="space-y-2.5 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#071836]">گفتگوی مستقیم در پیام‌رسان‌ها</span>
                      {isAdmin && !hasAnyActiveMessenger && hasEnabledUnconfigured && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAdminSupportTab();
                          }}
                          className="text-[11px] font-semibold text-[var(--color-accent)] hover:underline"
                        >
                          تنظیم شماره‌ها در مدیریت
                        </button>
                      )}
                    </div>
                    {renderChannelButtons()}
                    {isAdmin && hasEnabledUnconfigured && (
                      <p className="text-[11px] leading-relaxed text-[#748096]">
                        شماره یا آیدی پیام‌رسان‌ها را می‌توانید هر زمان از بخش «مدیریت سایت ← تیکت و پشتیبانی» وارد یا ویرایش کنید.
                      </p>
                    )}
                  </div>
                )}

                {!isSignedIn ? (
                  <div className="space-y-3 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-5 text-center">
                    <p className="text-xs font-bold text-[#071836]">
                      برای ثبت تیکت آنلاین و دریافت پاسخ مستقیم مدیریت وارد شوید
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#4c5870]">
                      با ورود سریع با حساب گوگل، تیکت شما مستقیماً به پنل اختصاصی مدیریت ارسال می‌شود و پاسخ را همین‌جا می‌بینید.
                    </p>
                    <button
                      type="button"
                      onClick={onGoogleSignIn}
                      className="h-10 rounded-lg bg-[var(--color-accent)] px-5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      ورود با حساب گوگل و ثبت تیکت
                    </button>
                  </div>
                ) : (
                /* Ticket Form */
                <form onSubmit={handleSubmit} className="space-y-3.5 border-t border-[#e2e6ef] pt-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        نام و نام خانوادگی *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="نام شما"
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        شماره موبایل *
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09123456789"
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        بخش / دپارتمان
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs font-medium text-[#071836]"
                      >
                        {departments.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        اولویت بررسی
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as TicketPriority)}
                        className="h-10 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs font-medium text-[#071836]"
                      >
                        <option value="normal">عادی</option>
                        <option value="urgent">فوری</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                      کد سفارش (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                      placeholder="مثلاً: ZX-1041"
                      list="user-order-codes"
                      className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm tabular-nums"
                    />
                    {orders.length > 0 && (
                      <datalist id="user-order-codes">
                        {orders.slice(0, 10).map((o) => (
                          <option key={o.id} value={`ZX-${o.id}`} />
                        ))}
                      </datalist>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                      موضوع تیکت *
                    </label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="مثلاً: زمان ارسال سفارش یا مشاوره مدل قاب"
                      className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                      شرح پیام *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="جزئیات سوال یا درخواست خود را بنویسید..."
                      className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90"
                  >
                    <Send className="h-4 w-4" />
                    <span>ثبت و ارسال تیکت به پشتیبانی</span>
                  </button>
                </form>
                )}
              </div>
            )
          ) : (
            <div>
              {visibleTickets.length === 0 ? (
                <div className="py-14 text-center">
                  <Ticket className="mx-auto mb-3 h-9 w-9 stroke-[1.3] text-[#748096]" />
                  <p className="text-sm font-bold text-[#071836]">هنوز تیکتی ثبت نشده است</p>
                  <p className="mt-1 text-xs text-[#4c5870]">
                    تیکت‌های ثبت‌شده و پاسخ پشتیبانی اینجا نمایش داده می‌شوند.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('new')}
                    className="mt-4 h-9 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white"
                  >
                    ثبت اولین تیکت
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {visibleTickets.map((ticket) => {
                    const status = getTicketStatus(ticket);
                    const shareText = formatTicketShareText(
                      cfg.prefillMessageTemplate,
                      settings.brandName,
                      ticket,
                    );
                    return (
                      <li
                        key={ticket.id}
                        className="space-y-2.5 rounded-xl border border-[#e2e6ef] bg-white p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#071836]">
                              {ticket.subject}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#748096]">
                              {ticket.ticketCode && (
                                <span dir="ltr" className="font-semibold text-[#4c5870] tabular-nums">
                                  {ticket.ticketCode}
                                </span>
                              )}
                              {ticket.department && <span>· {ticket.department}</span>}
                              {ticket.orderRef && (
                                <span className="tabular-nums">· سفارش {ticket.orderRef}</span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-semibold ${TICKET_STATUS_STYLES[status]}`}
                          >
                            {TICKET_STATUS_LABELS[status]}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-[#4c5870]">{ticket.body}</p>

                        {ticket.ownerReply && (
                          <div className="space-y-1 rounded-lg border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] p-3 text-xs">
                            <p className="font-bold text-[var(--color-accent)]">
                              پاسخ پشتیبانی {settings.brandName}:
                            </p>
                            <p className="leading-relaxed text-[#071836]">{ticket.ownerReply}</p>
                            {ticket.repliedAt && (
                              <p className="text-[10px] text-[#748096]">
                                {formatPersianDate(ticket.repliedAt)}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef2] pt-2.5 text-[11px] text-[#748096]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatPersianDate(ticket.createdAt)}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {waUrlBase && (
                              <a
                                href={buildWhatsAppUrl(cfg.whatsapp, shareText)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-[#16a34a] hover:underline"
                              >
                                پیگیری واتساپ
                              </a>
                            )}
                            {tgUrlBase && (
                              <a
                                href={buildTelegramUrl(cfg.telegram, shareText)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-[#0088cc] hover:underline"
                              >
                                تلگرام
                              </a>
                            )}
                            {rbUrlBase && (
                              <a
                                href={rbUrlBase}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  navigator.clipboard?.writeText(shareText).catch(() => {});
                                  onNotify('متن تیکت کپی شد');
                                }}
                                className="font-semibold text-[#5b21b6] hover:underline"
                              >
                                روبیکا
                              </a>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
