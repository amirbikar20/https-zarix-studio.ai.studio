import { User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AdminSecurityConfig,
  CategoryItem,
  CustomerProfile,
  DiscountCoupon,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
  SupportMessage,
  TicketPriority,
  TicketStatus,
  TrustItem,
} from '../types/store';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_TRUST_ITEMS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import {
  OperationType,
  OWNER_ADMIN_EMAIL,
  db,
  handleFirestoreError,
} from '../lib/firebase';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

export function sanitizeId(raw: string, prefix = 'doc'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  return cleaned || `${prefix}-${Date.now()}`;
}

export function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').slice(0, max);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function buildProductPayload(product: Product) {
  const payload: Record<string, unknown> = {
    name: clampStr(product.name, 200) || 'محصول',
    brand: clampStr(product.brand, 80),
    category: clampStr(product.category, 80),
    price: Math.max(0, Math.min(5_000_000_000, Math.round(Number(product.price) || 0))),
    stock: Math.max(0, Math.min(1_000_000, Math.round(Number(product.stock) || 0))),
    rating: Math.max(0, Math.min(5, Number(product.rating) || 0)),
    reviewCount: Math.max(0, Math.min(10_000_000, Math.round(Number(product.reviewCount) || 0))),
    description: clampStr(product.description, 2500),
    image: clampStr(product.image, 350000),
    variants: (product.variants ?? []).slice(0, 20).map((v) =>
      stripUndefined({
        label: clampStr(v.label, 80),
        priceDelta: typeof v.priceDelta === 'number' ? Math.round(v.priceDelta) : undefined,
        colorHex: v.colorHex ? clampStr(v.colorHex, 20) : undefined,
      }),
    ),
    specs: (product.specs ?? []).slice(0, 30).map((s) => ({
      label: clampStr(s.label, 80),
      value: clampStr(s.value, 240),
    })),
    createdAt: Math.max(0, Number(product.createdAt) || Date.now()),
    salesCount: Math.max(0, Math.round(Number(product.salesCount) || 0)),
    updatedAt: serverTimestamp(),
  };

  if (typeof product.compareAtPrice === 'number' && product.compareAtPrice > 0) {
    payload.compareAtPrice = Math.min(5_000_000_000, Math.round(product.compareAtPrice));
  }
  if (typeof product.isAmazingDeal === 'boolean') payload.isAmazingDeal = product.isAmazingDeal;
  if (typeof product.freeShipping === 'boolean') payload.freeShipping = product.freeShipping;
  if (typeof product.fastDelivery === 'boolean') payload.fastDelivery = product.fastDelivery;
  if (product.svgKind === 'glass' || product.svgKind === 'cable' || product.svgKind === 'gift') {
    payload.svgKind = product.svgKind;
  }

  return payload;
}

export function buildCouponPayload(coupon: DiscountCoupon) {
  const code = coupon.code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_\-]/g, '')
    .slice(0, 40);

  return {
    code: code.length >= 2 ? code : `OFF${Date.now().toString().slice(-4)}`,
    type: coupon.type === 'fixed' ? 'fixed' : 'percent',
    value: Math.max(1, Math.min(100_000_000, Math.round(Number(coupon.value) || 1))),
    minOrder: Math.max(0, Math.min(5_000_000_000, Math.round(Number(coupon.minOrder) || 0))),
    description: clampStr(coupon.description, 240),
    active: Boolean(coupon.active),
    updatedAt: serverTimestamp(),
  };
}

export async function saveStoreConfigToCloud(
  settings: StoreSettings,
  categories: CategoryItem[],
  trustItems: TrustItem[],
) {
  const path = 'storeConfig/main';
  try {
    await setDoc(doc(db, 'storeConfig', 'main'), {
      settings: {
        ...settings,
        brandName: clampStr(settings.brandName, 120) || 'ZARIX',
        logoUrl: clampStr(settings.logoUrl, 300000),
        heroImage: clampStr(settings.heroImage, 300000),
      },
      categories: categories.slice(0, 30),
      trustItems: trustItems.slice(0, 12),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProductToCloud(product: Product) {
  const id = sanitizeId(product.id, 'mob');
  const path = `products/${id}`;
  try {
    await setDoc(doc(db, 'products', id), buildProductPayload({ ...product, id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromCloud(productId: string) {
  const id = sanitizeId(productId, 'mob');
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCouponToCloud(coupon: DiscountCoupon) {
  const id = sanitizeId(coupon.id, 'cp');
  const path = `coupons/${id}`;
  try {
    await setDoc(doc(db, 'coupons', id), buildCouponPayload({ ...coupon, id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCouponFromCloud(couponId: string) {
  const id = sanitizeId(couponId, 'cp');
  const path = `coupons/${id}`;
  try {
    await deleteDoc(doc(db, 'coupons', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertUserProfileToCloud(
  uid: string,
  profile: CustomerProfile,
  wishlist: string[],
  isExisting: boolean,
  isAdminMode = false,
) {
  const safeUid = sanitizeId(uid, 'usr');
  const path = `users/${safeUid}`;
  try {
    if (isExisting && !isAdminMode) {
      await setDoc(
        doc(db, 'users', safeUid),
        stripUndefined({
          username: profile.username ? clampStr(profile.username, 30) : undefined,
          fullName: clampStr(profile.fullName, 120),
          phone: clampStr(profile.phone, 30),
          email: clampStr(profile.email, 180),
          birthDate: profile.birthDate ? clampStr(profile.birthDate, 40) : undefined,
          addresses: (profile.addresses ?? []).slice(0, 10),
          wishlist: wishlist.slice(0, 100),
          updatedAt: serverTimestamp(),
        }),
        { merge: true },
      );
    } else {
      await setDoc(
        doc(db, 'users', safeUid),
        stripUndefined({
          uid: safeUid,
          username: profile.username ? clampStr(profile.username, 30) : undefined,
          fullName: clampStr(profile.fullName, 120),
          phone: clampStr(profile.phone, 30),
          email: clampStr(profile.email, 180),
          birthDate: profile.birthDate ? clampStr(profile.birthDate, 40) : undefined,
          points: isAdminMode
            ? Math.max(0, Math.min(10_000_000, Math.round(profile.points || 0)))
            : Math.max(0, Math.min(100, Math.round(profile.points || 0))),
          joinedAt: clampStr(profile.joinedAt || new Date().toISOString(), 64),
          addresses: (profile.addresses ?? []).slice(0, 10),
          wishlist: wishlist.slice(0, 100),
          updatedAt: serverTimestamp(),
        }),
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAdminSecurityFromCloud(): Promise<AdminSecurityConfig | null> {
  const path = 'adminSecurity/config';
  try {
    const snap = await getDoc(doc(db, 'adminSecurity', 'config'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<AdminSecurityConfig>;
    return {
      pinEnabled: Boolean(data.pinEnabled),
      pinSalt: clampStr(data.pinSalt, 64),
      pinHash: clampStr(data.pinHash, 128),
      autoLockMinutes: Math.max(0, Math.min(1440, Math.round(Number(data.autoLockMinutes) || 0))),
    };
  } catch {
    return null;
  }
}

export async function saveAdminSecurityToCloud(cfg: AdminSecurityConfig) {
  const path = 'adminSecurity/config';
  try {
    await setDoc(doc(db, 'adminSecurity', 'config'), {
      pinEnabled: Boolean(cfg.pinEnabled),
      pinSalt: clampStr(cfg.pinSalt, 64),
      pinHash: clampStr(cfg.pinHash, 128),
      autoLockMinutes: Math.max(0, Math.min(1440, Math.round(Number(cfg.autoLockMinutes) || 0))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInCloud(order: Order, customerUid: string) {
  const orderNumber = sanitizeId(order.id, 'ord').slice(0, 32);
  const docId = `ord-${Date.now()}-${orderNumber}`;
  const path = `orders/${docId}`;
  try {
    const payload: Record<string, unknown> = {
      orderNumber,
      customerUid: sanitizeId(customerUid, 'usr'),
      createdAtIso: clampStr(order.createdAt, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      items: order.items.slice(0, 50).map((i) =>
        stripUndefined({
          productId: clampStr(i.productId, 128),
          name: clampStr(i.name, 200),
          variantLabel: clampStr(i.variantLabel, 100),
          quantity: Math.max(1, Math.round(i.quantity)),
          unitPrice: Math.max(0, Math.round(i.unitPrice)),
          image: clampStr(i.image, 350000),
          svgKind: i.svgKind,
        }),
      ),
      subtotal: Math.max(0, Math.round(order.subtotal)),
      discountTotal: Math.max(0, Math.round(order.discountTotal)),
      shippingFee: Math.max(0, Math.round(order.shippingFee)),
      total: Math.max(0, Math.round(order.total)),
      paymentMethod: order.paymentMethod === 'cod' ? 'cod' : 'online',
      customer: stripUndefined({
        fullName: clampStr(order.customer.fullName, 120),
        phone: clampStr(order.customer.phone, 32),
        city: clampStr(order.customer.city, 80),
        address: clampStr(order.customer.address, 500),
        postalCode: order.customer.postalCode ? clampStr(order.customer.postalCode, 30) : undefined,
        note: order.customer.note ? clampStr(order.customer.note, 500) : undefined,
      }),
      status: 'در انتظار بررسی',
    };
    if (order.couponCode) payload.couponCode = clampStr(order.couponCode, 40);
    if (typeof order.couponDiscount === 'number' && order.couponDiscount > 0) {
      payload.couponDiscount = Math.round(order.couponDiscount);
    }

    await setDoc(doc(db, 'orders', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInCloud(orderDocId: string, fullOrder: Order, status: OrderStatus) {
  const id = sanitizeId(orderDocId, 'ord');
  const path = `orders/${id}`;
  try {
    await setDoc(
      doc(db, 'orders', id),
      stripUndefined({
        status,
        updatedAt: serverTimestamp(),
      }),
      { merge: true },
    );
    void fullOrder;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createTicketInCloud(
  ticket: SupportMessage,
  customerUid: string,
  priority: TicketPriority,
) {
  const ticketCode = sanitizeId(ticket.ticketCode || `TK-${Date.now().toString().slice(-4)}`, 'TK').slice(0, 32);
  const docId = sanitizeId(ticket.id || `tkt-${Date.now()}`, 'tkt');
  const path = `tickets/${docId}`;
  try {
    const payload: Record<string, unknown> = {
      ticketCode,
      customerUid: sanitizeId(customerUid, 'usr'),
      customerName: clampStr(ticket.customerName, 120),
      customerPhone: clampStr(ticket.customerPhone, 32),
      department: clampStr(ticket.department || 'پشتیبانی عمومی', 80),
      priority: priority === 'urgent' ? 'urgent' : 'normal',
      subject: clampStr(ticket.subject, 160) || 'پیام پشتیبانی',
      body: clampStr(ticket.body, 3000) || '—',
      status: 'open',
      resolved: false,
      createdAtIso: clampStr(ticket.createdAt, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (ticket.orderRef?.trim()) {
      payload.orderRef = clampStr(ticket.orderRef.trim(), 40);
    }

    await setDoc(doc(db, 'tickets', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTicketStatusInCloud(ticketId: string, status: TicketStatus) {
  const id = sanitizeId(ticketId, 'tkt');
  const path = `tickets/${id}`;
  try {
    await setDoc(
      doc(db, 'tickets', id),
      {
        status,
        resolved: status === 'closed',
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function replyTicketInCloud(ticketId: string, reply: string, currentStatus?: TicketStatus) {
  const id = sanitizeId(ticketId, 'tkt');
  const path = `tickets/${id}`;
  try {
    await setDoc(
      doc(db, 'tickets', id),
      {
        ownerReply: clampStr(reply, 3000),
        repliedAt: new Date().toISOString(),
        status: currentStatus === 'closed' ? 'closed' : 'answered',
        resolved: currentStatus === 'closed',
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTicketFromCloud(ticketId: string) {
  const id = sanitizeId(ticketId, 'tkt');
  const path = `tickets/${id}`;
  try {
    await deleteDoc(doc(db, 'tickets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialStoreData(
  settings: StoreSettings = INITIAL_SETTINGS,
  categories: CategoryItem[] = DEFAULT_CATEGORIES,
  trustItems: TrustItem[] = DEFAULT_TRUST_ITEMS,
  products: Product[] = INITIAL_PRODUCTS,
  coupons: DiscountCoupon[] = DEFAULT_COUPONS,
) {
  const path = 'storeConfig/main';
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'storeConfig', 'main'), {
      settings: {
        ...settings,
        brandName: clampStr(settings.brandName, 120) || 'ZARIX',
        logoUrl: clampStr(settings.logoUrl, 300000),
        heroImage: clampStr(settings.heroImage, 300000),
      },
      categories: categories.slice(0, 30),
      trustItems: trustItems.slice(0, 12),
      updatedAt: serverTimestamp(),
    });

    for (const prod of products.slice(0, 10)) {
      const id = sanitizeId(prod.id, 'mob');
      batch.set(doc(db, 'products', id), buildProductPayload({ ...prod, id }));
    }
    for (const cp of coupons.slice(0, 10)) {
      const id = sanitizeId(cp.id, 'cp');
      batch.set(doc(db, 'coupons', id), buildCouponPayload({ ...cp, id }));
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
