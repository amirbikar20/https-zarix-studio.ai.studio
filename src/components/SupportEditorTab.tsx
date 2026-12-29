import { useState } from 'react';
import {
  ExternalLink,
  Phone,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  StoreSettings,
  SupportChannelsConfig,
  SupportMessage,
  TicketStatus,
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
  getTicketStatus,
} from '../utils/supportLinks';
import { RubikaIcon, TelegramIcon, WhatsAppIcon } from './MessengerIcons';

interface SupportEditorTabProps {
  settings: StoreSettings;
  tickets: SupportMessage[];
  onChangeSettings: (next: StoreSettings) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onReplyTicket: (id: string, reply: string) => void;
  onDeleteTicket: (id: string) => void;
}

const STATUS_FILTER_OPTIONS: { id: 'all' | TicketStatus; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'open', label: 'باز' },
  { id: 'pending', label: 'در حال بررسی' },
  { id: 'answered', label: 'پاسخ داده شده' },
  { id: 'closed', label: 'بسته شده' },
];

export function SupportEditorTab({
  settings,
  tickets,
  onChangeSettings,
  onUpdateTicketStatus,
  onReplyTicket,
  onDeleteTicket,
}: SupportEditorTabProps) {
  const cfg = settings.support;
  const [newDept, setNewDept] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const updateCfg = <K extends keyof SupportChannelsConfig>(
    key: K,
    value: SupportChannelsConfig[K],
  ) => {
    onChangeSettings({
      ...settings,
      support: {
        ...cfg,
        [key]: value,
      },
    });
  };

  const waPreview = buildWhatsAppUrl(cfg.whatsapp);
  const tgPreview = buildTelegramUrl(cfg.telegram);
  const rbPreview = buildRubikaUrl(cfg.rubika);

  const filteredTickets =
    statusFilter === 'all'
      ? tickets
      : tickets.filter((t) => getTicketStatus(t) === statusFilter);

  const openCount = tickets.filter((t) => {
    const st = getTicketStatus(t);
    return st === 'open' || st === 'pending';
  }).length;

  return (
    <div className="space-y-6">
      {/* Messenger Destinations */}
      <div className="space-y-3 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
        <div>
          <h3 className="text-sm font-bold text-[#071836]">
            شماره و آیدی مقصد (تلگرام، واتساپ، روبیکا)
          </h3>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#4c5870]">
            شماره موبایل یا آیدی خود را وارد کنید؛ تمام دکمه‌های پشتیبانی در سایت، فوتر و بعد از ثبت تیکت به‌صورت خودکار به مقصد شما متصل می‌شوند.
          </p>
        </div>

        {/* WhatsApp */}
        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#071836]">
              <input
                type="checkbox"
                checked={cfg.whatsappEnabled}
                onChange={(e) => updateCfg('whatsappEnabled', e.target.checked)}
                className="h-4 w-4 accent-[#16a34a]"
              />
              <WhatsAppIcon className="h-4 w-4 text-[#16a34a]" />
              <span>واتساپ (WhatsApp)</span>
            </label>
            {waPreview && (
              <a
                href={waPreview}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16a34a] hover:underline"
              >
                <span>تست لینک</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={cfg.whatsappLabel}
              onChange={(e) => updateCfg('whatsappLabel', e.target.value)}
              placeholder="نام دکمه (مثلاً واتساپ)"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
            <input
              type="text"
              dir="ltr"
              value={cfg.whatsapp}
              onChange={(e) => updateCfg('whatsapp', e.target.value)}
              placeholder="09123456789 یا لینک wa.me"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-left text-xs tabular-nums sm:col-span-2"
            />
          </div>
          {waPreview && (
            <p dir="ltr" className="truncate text-[10px] text-[#748096]">
              {waPreview}
            </p>
          )}
        </div>

        {/* Telegram */}
        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#071836]">
              <input
                type="checkbox"
                checked={cfg.telegramEnabled}
                onChange={(e) => updateCfg('telegramEnabled', e.target.checked)}
                className="h-4 w-4 accent-[#0088cc]"
              />
              <TelegramIcon className="h-4 w-4 text-[#0088cc]" />
              <span>تلگرام (Telegram)</span>
            </label>
            {tgPreview && (
              <a
                href={tgPreview}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0088cc] hover:underline"
              >
                <span>تست لینک</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={cfg.telegramLabel}
              onChange={(e) => updateCfg('telegramLabel', e.target.value)}
              placeholder="نام دکمه (مثلاً تلگرام)"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
            <input
              type="text"
              dir="ltr"
              value={cfg.telegram}
              onChange={(e) => updateCfg('telegram', e.target.value)}
              placeholder="@username یا 09123456789"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-left text-xs tabular-nums sm:col-span-2"
            />
          </div>
          {tgPreview && (
            <p dir="ltr" className="truncate text-[10px] text-[#748096]">
              {tgPreview}
            </p>
          )}
        </div>

        {/* Rubika */}
        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#071836]">
              <input
                type="checkbox"
                checked={cfg.rubikaEnabled}
                onChange={(e) => updateCfg('rubikaEnabled', e.target.checked)}
                className="h-4 w-4 accent-[#5b21b6]"
              />
              <RubikaIcon className="h-4 w-4 text-[#5b21b6]" />
              <span>روبیکا (Rubika)</span>
            </label>
            {rbPreview && (
              <a
                href={rbPreview}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5b21b6] hover:underline"
              >
                <span>تست لینک</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={cfg.rubikaLabel}
              onChange={(e) => updateCfg('rubikaLabel', e.target.value)}
              placeholder="نام دکمه (مثلاً روبیکا)"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
            <input
              type="text"
              dir="ltr"
              value={cfg.rubika}
              onChange={(e) => updateCfg('rubika', e.target.value)}
              placeholder="@zarix_support یا لینک rubika.ir"
              className="h-9 rounded-md border border-[#d6d9df] px-2.5 text-left text-xs sm:col-span-2"
            />
          </div>
          {rbPreview && (
            <p dir="ltr" className="truncate text-[10px] text-[#748096]">
              {rbPreview}
            </p>
          )}
        </div>

        {/* Direct Phone */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e2e6ef] bg-white p-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#071836]">
            <input
              type="checkbox"
              checked={cfg.directPhoneEnabled}
              onChange={(e) => updateCfg('directPhoneEnabled', e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <Phone className="h-4 w-4 text-[var(--color-accent)]" />
            <span>دکمه تماس تلفنی مستقیم</span>
          </label>
          <input
            type="text"
            value={settings.phone}
            onChange={(e) => onChangeSettings({ ...settings, phone: e.target.value })}
            placeholder="شماره تماس فروشگاه"
            className="h-8 w-44 rounded-md border border-[#d6d9df] px-2.5 text-xs tabular-nums"
          />
        </div>
      </div>

      {/* General Support UI Settings */}
      <div className="space-y-3 border-t border-[#e2e6ef] pt-4">
        <h3 className="text-sm font-bold text-[#071836]">تنظیمات نمایش و متن‌های فرم تیکت</h3>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs font-medium text-[#071836]">
          <label className="flex items-center gap-2 rounded-lg border border-[#e2e6ef] bg-white px-3 py-2">
            <input
              type="checkbox"
              checked={cfg.enabled}
              onChange={(e) => updateCfg('enabled', e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>فعال بودن بخش تیکت</span>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-[#e2e6ef] bg-white px-3 py-2">
            <input
              type="checkbox"
              checked={cfg.showFloatingWidget}
              onChange={(e) => updateCfg('showFloatingWidget', e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>دکمه شناور پایین صفحه</span>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-[#e2e6ef] bg-white px-3 py-2">
            <input
              type="checkbox"
              checked={cfg.showInFooter}
              onChange={(e) => updateCfg('showInFooter', e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>نمایش در فوتر</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">متن دکمه شناور / پشتیبانی</label>
            <input
              type="text"
              value={cfg.buttonLabel}
              onChange={(e) => updateCfg('buttonLabel', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">عنوان پنجره تیکت</label>
            <input
              type="text"
              value={cfg.panelTitle}
              onChange={(e) => updateCfg('panelTitle', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[#4c5870]">توضیح بالای فرم تیکت</label>
          <input
            type="text"
            value={cfg.panelSubtitle}
            onChange={(e) => updateCfg('panelSubtitle', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[#4c5870]">یادداشت زمان پاسخگویی</label>
          <input
            type="text"
            value={cfg.responseTimeNote}
            onChange={(e) => updateCfg('responseTimeNote', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
          />
        </div>

        {/* Departments */}
        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3">
          <p className="text-xs font-semibold text-[#071836]">دسته‌بندی (دپارتمان) تیکت‌ها</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              placeholder="مثلاً: شکایت یا پیشنهاد"
              className="h-8 flex-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const clean = newDept.trim();
                if (!clean || cfg.departments.includes(clean)) return;
                updateCfg('departments', [...cfg.departments, clean]);
                setNewDept('');
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>افزودن</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cfg.departments.map((dept) => (
              <span
                key={dept}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d6d9df] bg-white px-2.5 py-1 text-[11px] text-[#071836]"
              >
                <span>{dept}</span>
                <button
                  type="button"
                  aria-label={`حذف ${dept}`}
                  onClick={() =>
                    updateCfg(
                      'departments',
                      cfg.departments.filter((d) => d !== dept),
                    )
                  }
                  className="text-[#748096] hover:text-[#ef394e]"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Share Template */}
        <div>
          <label className="mb-1 block text-[11px] text-[#4c5870]">
            قالب پیام آماده هنگام ارسال تیکت به واتساپ / تلگرام / روبیکا
          </label>
          <textarea
            rows={3}
            value={cfg.prefillMessageTemplate}
            onChange={(e) => updateCfg('prefillMessageTemplate', e.target.value)}
            className="w-full rounded-md border border-[#d6d9df] px-3 py-2 text-xs leading-relaxed"
          />
          <p className="mt-1 text-[10px] text-[#748096]">
            متغیرهای مجاز: {'{brand}'}، {'{code}'}، {'{name}'}، {'{phone}'}، {'{department}'}، {'{subject}'}، {'{body}'}
          </p>
        </div>
      </div>

      {/* Live Ticket Inbox */}
      <div className="space-y-3 border-t border-[#e2e6ef] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#071836]">
            صندوق تیکت‌های مشتریان ({toFaDigits(tickets.length)})
            {openCount > 0 && (
              <span className="mr-2 text-xs font-semibold text-[#b45309]">
                · {toFaDigits(openCount)} در انتظار پاسخ
              </span>
            )}
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`h-8 rounded-md border px-2.5 text-[11px] font-semibold transition-colors ${
                statusFilter === opt.id
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[#e2e6ef] bg-white text-[#4c5870] hover:text-[#071836]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {filteredTickets.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#d6d9df] py-8 text-center text-xs text-[#748096]">
            تیکتی در این وضعیت ثبت نشده است.
          </p>
        ) : (
          <ul className="space-y-3">
            {filteredTickets.map((ticket) => {
              const status = getTicketStatus(ticket);
              const customerWa = buildWhatsAppUrl(
                ticket.customerPhone,
                `سلام ${ticket.customerName} عزیز، در خصوص تیکت ${ticket.ticketCode ?? ''} (${ticket.subject}): `,
              );
              const customerTg = buildTelegramUrl(ticket.customerPhone);
              const customerTel = buildTelUrl(ticket.customerPhone);
              const draft = replyDrafts[ticket.id] ?? ticket.ownerReply ?? '';

              return (
                <li
                  key={ticket.id}
                  className="space-y-3 rounded-xl border border-[#e2e6ef] bg-white p-4 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#071836]">{ticket.subject}</p>
                        {ticket.priority === 'urgent' && (
                          <span className="rounded bg-[#fef2f3] px-1.5 py-0.5 text-[10px] font-bold text-[#b91c2c]">
                            فوری
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#4c5870] tabular-nums">
                        {ticket.ticketCode ? `${ticket.ticketCode} · ` : ''}
                        {ticket.customerName} · {toFaDigits(ticket.customerPhone)}
                        {ticket.department ? ` · ${ticket.department}` : ''}
                        {ticket.orderRef ? ` · سفارش ${ticket.orderRef}` : ''}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#748096]">
                        {formatPersianDate(ticket.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`وضعیت تیکت ${ticket.ticketCode ?? ticket.id}`}
                        value={status}
                        onChange={(e) =>
                          onUpdateTicketStatus(ticket.id, e.target.value as TicketStatus)
                        }
                        className={`h-7 rounded border px-2 text-[11px] font-semibold ${TICKET_STATUS_STYLES[status]}`}
                      >
                        {(Object.keys(TICKET_STATUS_LABELS) as TicketStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {TICKET_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label="حذف تیکت"
                        onClick={() => onDeleteTicket(ticket.id)}
                        className="p-1 text-[#748096] hover:text-[#ef394e]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="rounded-lg bg-[#f7f9fc] p-2.5 leading-relaxed text-[#334155]">
                    {ticket.body}
                  </p>

                  {/* Reply box */}
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                      }
                      placeholder="پاسخ خود را بنویسید تا مستقیم در بخش «تیکت‌های من» مشتری نمایش داده شود..."
                      className="w-full rounded-md border border-[#d6d9df] px-2.5 py-2 text-xs"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {customerWa && (
                          <a
                            href={customerWa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#16a34a] hover:underline"
                          >
                            پاسخ در واتساپ
                          </a>
                        )}
                        {customerTg && (
                          <a
                            href={customerTg}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#0088cc] hover:underline"
                          >
                            تلگرام
                          </a>
                        )}
                        {customerTel && (
                          <a
                            href={customerTel}
                            className="font-semibold text-[#4c5870] hover:underline"
                          >
                            تماس
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const text = draft.trim();
                          if (!text) return;
                          onReplyTicket(ticket.id, text);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3 text-[11px] font-semibold text-white hover:opacity-90"
                      >
                        <Send className="h-3 w-3" />
                        <span>{ticket.ownerReply ? 'به‌روزرسانی پاسخ' : 'ثبت پاسخ'}</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
