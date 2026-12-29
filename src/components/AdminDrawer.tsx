import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminSecurityConfig,
  AdminTabId,
  CategoryItem,
  DiscountCoupon,
  Order,
  OrderStatus,
  Product,
  StoreBackupPayload,
  StoreSettings,
  SupportMessage,
  TicketStatus,
  TrustItem,
} from '../types/store';
import { formatToman, toFaDigits } from '../data/initialData';
import { getTicketStatus } from '../utils/supportLinks';
import { ProductEditorForm } from './ProductEditorForm';
import { SectionEditors } from './SectionEditors';
import { AccountEditorTab } from './AccountEditorTab';
import { SupportEditorTab } from './SupportEditorTab';
import { IntegrationsSecurityTab } from './IntegrationsSecurityTab';

interface AdminDrawerProps {
  open: boolean;
  initialTab: AdminTabId;
  editingProductId?: string | null;
  editMode: boolean;
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  categories: CategoryItem[];
  trustItems: TrustItem[];
  coupons: DiscountCoupon[];
  messages: SupportMessage[];
  cloudSaving?: boolean;
  cloudConfigDirty?: boolean;
  adminSecurity: AdminSecurityConfig;
  securitySaving?: boolean;
  onSaveAdminSecurity: (next: AdminSecurityConfig) => Promise<void>;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
  onSaveCloudConfig?: () => void;
  onSeedCloud?: () => void;
  onClose: () => void;
  onToggleEditMode: () => void;
  onUpdateSettings: (next: StoreSettings) => void;
  onUpdateCategories: (next: CategoryItem[]) => void;
  onUpdateTrustItems: (next: TrustItem[]) => void;
  onUpdateCoupons: (next: DiscountCoupon[]) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onReplyTicket: (id: string, reply: string) => void;
  onDeleteMessage: (id: string) => void;
  onSaveProduct: (
    data: Omit<Product, 'id' | 'createdAt' | 'salesCount'>,
    editingId?: string,
  ) => void;
  onDuplicateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onExportBackup: () => void;
  onImportBackup: (payload: StoreBackupPayload) => void;
  onResetAll: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'در انتظار بررسی',
  'در حال آماده‌سازی',
  'ارسال شده',
  'تحویل شده',
];

const TABS: { id: AdminTabId; label: string }[] = [
  { id: 'products', label: 'محصولات' },
  { id: 'orders', label: 'سفارش‌ها' },
  { id: 'support', label: 'تیکت و پشتیبانی' },
  { id: 'account', label: 'حساب مشتریان' },
  { id: 'integrations', label: 'امنیت، پرداخت و اینماد' },
  { id: 'layout', label: 'ظاهر و بخش‌ها' },
  { id: 'brand', label: 'هدر و برند' },
  { id: 'hero', label: 'بنر اصلی' },
  { id: 'categories', label: 'دسته‌بندی‌ها' },
  { id: 'deals', label: 'شگفت‌انگیزها' },
  { id: 'trust', label: 'ضمانت‌ها' },
  { id: 'footer', label: 'فوتر و تماس' },
  { id: 'backup', label: 'پشتیبان‌گیری' },
];

export function AdminDrawer({
  open,
  initialTab,
  editingProductId,
  editMode,
  products,
  orders,
  settings,
  categories,
  trustItems,
  coupons,
  messages,
  cloudSaving,
  cloudConfigDirty,
  adminSecurity,
  securitySaving,
  onSaveAdminSecurity,
  onLockNow,
  onNotify,
  onSaveCloudConfig,
  onSeedCloud,
  onClose,
  onToggleEditMode,
  onUpdateSettings,
  onUpdateCategories,
  onUpdateTrustItems,
  onUpdateCoupons,
  onUpdateTicketStatus,
  onReplyTicket,
  onDeleteMessage,
  onSaveProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onExportBackup,
  onImportBackup,
  onResetAll,
}: AdminDrawerProps) {
  const [tab, setTab] = useState<AdminTabId>(initialTab);
  const [productQuery, setProductQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    if (editingProductId) {
      const target = products.find((p) => p.id === editingProductId) ?? null;
      setActiveProduct(target);
      setFormOpen(Boolean(target));
    } else {
      setActiveProduct(null);
      setFormOpen(false);
    }
  }, [open, initialTab, editingProductId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const filteredAdminProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q),
    );
  }, [products, productQuery]);

  const openTicketsCount = useMemo(
    () =>
      messages.filter((m) => {
        const st = getTicketStatus(m);
        return st === 'open' || st === 'pending';
      }).length,
    [messages],
  );

  if (!open) return null;

  const isSectionTab =
    tab !== 'products' &&
    tab !== 'orders' &&
    tab !== 'account' &&
    tab !== 'support' &&
    tab !== 'integrations';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="پنل ویرایش کامل سایت"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6ef] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-[#071836]">ویرایشگر و مدیریت سایت</h2>
            <button
              type="button"
              onClick={onToggleEditMode}
              className={`h-8 rounded-md border px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                editMode
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                  : 'border-[#d6d9df] bg-[#f7f9fc] text-[#4c5870] hover:border-[var(--color-accent)]'
              }`}
            >
              {editMode ? 'حالت ویرایش مستقیم: فعال' : 'فعال‌سازی ویرایش روی صفحه'}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            {adminSecurity.pinEnabled && (
              <button
                type="button"
                onClick={onLockNow}
                aria-label="قفل فوری پنل مدیریت"
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-semibold text-[#4c5870] hover:border-[var(--color-accent)] hover:text-[#071836]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">قفل</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنل مدیریت"
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#e2e6ef] bg-[#f7f9fc] px-4 py-2 no-scrollbar">
          {TABS.map((item) => {
            const countSuffix =
              item.id === 'products'
                ? ` (${toFaDigits(products.length)})`
                : item.id === 'orders'
                  ? ` (${toFaDigits(orders.length)})`
                  : item.id === 'support' && openTicketsCount > 0
                    ? ` (${toFaDigits(openTicketsCount)})`
                    : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id !== 'products') {
                    setFormOpen(false);
                    setActiveProduct(null);
                  }
                }}
                className={`min-h-[36px] shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'bg-white text-[var(--color-accent)] shadow-sm'
                    : 'text-[#4c5870] hover:text-[#071836]'
                }`}
              >
                {item.label}
                {countSuffix}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {tab === 'products' && (
            <div className="space-y-4">
              {formOpen ? (
                <ProductEditorForm
                  initialProduct={activeProduct}
                  categories={categories}
                  defaultBrand={settings.brandName}
                  freeShippingThreshold={settings.freeShippingThreshold}
                  onCancel={() => {
                    setFormOpen(false);
                    setActiveProduct(null);
                  }}
                  onSave={(data, editingId) => {
                    onSaveProduct(data, editingId);
                    setFormOpen(false);
                    setActiveProduct(null);
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#748096]" />
                      <input
                        type="search"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        placeholder="جستجو در محصولات..."
                        className="h-9 w-full rounded-lg border border-[#d6d9df] pr-9 pl-3 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(null);
                        setFormOpen(true);
                      }}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white whitespace-nowrap hover:bg-[var(--color-accent-hover)]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>افزودن محصول جدید</span>
                    </button>
                  </div>

                  {filteredAdminProducts.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#4c5870]">
                      محصولی مطابق جستجو پیدا نشد.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#eceef2] border-t border-[#e2e6ef]">
                      {filteredAdminProducts.map((product) => (
                        <li
                          key={product.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[#071836]">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#4c5870] tabular-nums">
                              {product.brand} · {product.category} · {formatToman(product.price)} ·
                              موجودی: {toFaDigits(product.stock)}
                              {product.isAmazingDeal ? ' · شگفت‌انگیز' : ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              aria-label={`ویرایش ${product.name}`}
                              onClick={() => {
                                setActiveProduct(product);
                                setFormOpen(true);
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-[#4c5870] hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`کپی ${product.name}`}
                              onClick={() => onDuplicateProduct(product)}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-[#4c5870] hover:bg-[#f2f4f8] hover:text-[#071836]"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`حذف ${product.name}`}
                              onClick={() => onDeleteProduct(product.id)}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-[#748096] hover:bg-[#fef2f3] hover:text-[#ef394e]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div>
              {orders.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-sm font-bold text-[#071836]">هنوز سفارشی ثبت نشده است</p>
                  <p className="mt-1 text-xs text-[#4c5870]">
                    پس از خرید کاربران از سایت، سفارش‌ها در این بخش قرار می‌گیرند.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="space-y-3 rounded-lg border border-[#e2e6ef] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold tabular-nums text-[#071836]">
                            سفارش ZX-{toFaDigits(order.id)}
                          </p>
                          <p className="mt-0.5 text-xs text-[#4c5870]">
                            {order.customer.fullName} · {toFaDigits(order.customer.phone)} ·{' '}
                            {order.customer.city}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-[#071836]">
                          {formatToman(order.total)}
                        </span>
                      </div>

                      <div className="text-xs leading-relaxed text-[#4c5870]">
                        {order.items
                          .map((i) => `${i.name} (${i.variantLabel}) × ${toFaDigits(i.quantity)}`)
                          .join('، ')}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#eceef2] pt-3">
                        <span className="text-xs text-[#4c5870]">
                          {order.paymentMethod === 'cod' ? 'پرداخت در محل' : 'پرداخت اینترنتی'}
                        </span>
                        <select
                          aria-label={`وضعیت سفارش ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-8 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs font-medium text-[#071836]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'support' && (
            <SupportEditorTab
              settings={settings}
              tickets={messages}
              onChangeSettings={onUpdateSettings}
              onUpdateTicketStatus={onUpdateTicketStatus}
              onReplyTicket={onReplyTicket}
              onDeleteTicket={onDeleteMessage}
            />
          )}

          {tab === 'account' && (
            <AccountEditorTab
              settings={settings}
              coupons={coupons}
              messages={messages}
              onChangeSettings={onUpdateSettings}
              onChangeCoupons={onUpdateCoupons}
              onOpenSupportTab={() => setTab('support')}
            />
          )}

          {tab === 'integrations' && (
            <IntegrationsSecurityTab
              settings={settings}
              adminSecurity={adminSecurity}
              securitySaving={Boolean(securitySaving)}
              onChangeSettings={onUpdateSettings}
              onSaveAdminSecurity={onSaveAdminSecurity}
              onLockNow={onLockNow}
              onNotify={onNotify}
            />
          )}

          {isSectionTab && (
            <SectionEditors
              tab={tab}
              settings={settings}
              categories={categories}
              trustItems={trustItems}
              onChangeSettings={onUpdateSettings}
              onChangeCategories={onUpdateCategories}
              onChangeTrustItems={onUpdateTrustItems}
              onJumpToTab={(nextTab) => setTab(nextTab)}
              onExportBackup={onExportBackup}
              onImportBackup={onImportBackup}
              onResetAll={onResetAll}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e6ef] bg-[#f7f9fc] px-5 py-3 text-[11px] text-[#4c5870]">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              {cloudSaving
                ? 'در حال ذخیره در دیتابیس آنلاین...'
                : cloudConfigDirty
                  ? 'تغییرات ذخیره نشده — برای انتشار بزنید'
                  : 'متصل به دیتابیس اختصاصی شما'}
            </span>
            {onSeedCloud && (
              <button
                type="button"
                disabled={cloudSaving}
                onClick={onSeedCloud}
                className="rounded border border-[#d6d9df] bg-white px-2.5 py-1 text-[11px] font-medium text-[#071836] hover:border-[var(--color-accent)] disabled:opacity-50"
              >
                همگام‌سازی اولیه کل سایت
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onSaveCloudConfig && (
              <button
                type="button"
                disabled={cloudSaving}
                onClick={onSaveCloudConfig}
                className="h-8 rounded-md bg-[var(--color-accent)] px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {cloudSaving ? 'در حال ذخیره...' : 'ذخیره در سایت آنلاین'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-8 rounded-md bg-[#071836] px-3.5 text-xs font-semibold text-white"
            >
              مشاهده سایت
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
