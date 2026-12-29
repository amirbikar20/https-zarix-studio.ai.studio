import { CSSProperties, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  Headphones,
  Heart,
  Lock,
  Pencil,
  Plus,
  Search,
  ShoppingCart,
  Star,
  User,
  X,
} from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './lib/firebase';
import {
  checkIsAdminUser,
  createOrderInCloud,
  createTicketInCloud,
  deleteCouponFromCloud,
  deleteProductFromCloud,
  deleteTicketFromCloud,
  loadAdminSecurityFromCloud,
  replyTicketInCloud,
  saveAdminSecurityToCloud,
  saveCouponToCloud,
  saveProductToCloud,
  saveStoreConfigToCloud,
  seedInitialStoreData,
  updateOrderStatusInCloud,
  updateTicketStatusInCloud,
  upsertUserProfileToCloud,
} from './services/firestoreStore';
import {
  AdminSecurityConfig,
  AdminTabId,
  CartItem,
  CategoryItem,
  CustomerDetails,
  CustomerProfile,
  DiscountCoupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SectionKey,
  SortOption,
  StoreBackupPayload,
  StoreSettings,
  SupportMessage,
  TicketPriority,
  TicketStatus,
  TrustItem,
} from './types/store';
import {
  BRAND_LOGO_PATH,
  DEFAULT_ACCOUNT_CONFIG,
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_INTEGRATIONS_CONFIG,
  DEFAULT_SECTION_ORDER,
  DEFAULT_SUPPORT_CONFIG,
  DEFAULT_TRUST_ITEMS,
  HERO_IMAGE_PATH,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  formatNumberPlain,
  getDiscountPercent,
  toFaDigits,
} from './data/initialData';
import {
  buildRubikaUrl,
  buildTelegramUrl,
  buildWhatsAppUrl,
} from './utils/supportLinks';
import { safeExternalUrl } from './utils/security';
import { RubikaIcon, TelegramIcon, WhatsAppIcon } from './components/MessengerIcons';
import { DynamicIcon } from './components/DynamicIcon';
import { ProductImage } from './components/ProductImage';
import { AmazingDealsStrip } from './components/AmazingDealsStrip';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminDrawer } from './components/AdminDrawer';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminLockModal } from './components/AdminLockModal';
import { CustomerAccountDrawer } from './components/CustomerAccountDrawer';
import { SupportDrawer } from './components/SupportDrawer';
import { CustomSectionRenderer } from './components/CustomSectionRenderer';

const STORAGE_KEYS = {
  products: 'zarix_products_v2',
  settings: 'zarix_settings_v2',
  categories: 'zarix_categories_v2',
  trustItems: 'zarix_trust_v2',
  cart: 'zarix_cart_v2',
  orders: 'zarix_orders_v2',
  wishlist: 'zarix_wishlist_v2',
  customer: 'zarix_customer_v2',
  coupons: 'zarix_coupons_v2',
  messages: 'zarix_messages_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mergeSettings(raw: Partial<StoreSettings> | null | undefined): StoreSettings {
  if (!raw) return INITIAL_SETTINGS;
  return {
    ...INITIAL_SETTINGS,
    ...raw,
    navLabels: { ...INITIAL_SETTINGS.navLabels, ...(raw.navLabels ?? {}) },
    account: { ...DEFAULT_ACCOUNT_CONFIG, ...(raw.account ?? {}) },
    support: {
      ...DEFAULT_SUPPORT_CONFIG,
      ...(raw.support ?? {}),
      departments:
        Array.isArray(raw.support?.departments) && raw.support.departments.length > 0
          ? raw.support.departments
          : DEFAULT_SUPPORT_CONFIG.departments,
    },
    integrations: {
      payment: {
        ...DEFAULT_INTEGRATIONS_CONFIG.payment,
        ...(raw.integrations?.payment ?? {}),
      },
      sms: {
        ...DEFAULT_INTEGRATIONS_CONFIG.sms,
        ...(raw.integrations?.sms ?? {}),
      },
      trustBadges: {
        ...DEFAULT_INTEGRATIONS_CONFIG.trustBadges,
        ...(raw.integrations?.trustBadges ?? {}),
      },
    },
    heroHighlights:
      Array.isArray(raw.heroHighlights) && raw.heroHighlights.length > 0
        ? raw.heroHighlights
        : INITIAL_SETTINGS.heroHighlights,
    sectionOrder: Array.isArray(raw.sectionOrder)
      ? raw.sectionOrder.filter(
          (k): k is string =>
            typeof k === 'string' &&
            ((DEFAULT_SECTION_ORDER as string[]).includes(k) || k.startsWith('custom:')),
        )
      : DEFAULT_SECTION_ORDER,
    customSections: Array.isArray(raw.customSections) ? raw.customSections.slice(0, 12) : [],
  };
}

function EditBadge({
  visible,
  label,
  onClick,
}: {
  visible: boolean;
  label: string;
  onClick: () => void;
}) {
  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute top-3 left-3 z-20 inline-flex h-8 items-center gap-1.5 rounded-md bg-[#071836] px-3 text-xs font-semibold text-white shadow-md transition-transform hover:scale-[1.02] hover:bg-[var(--color-accent)]"
    >
      <Pencil className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS),
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    mergeSettings(loadFromStorage<Partial<StoreSettings>>(STORAGE_KEYS.settings, INITIAL_SETTINGS)),
  );
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.categories, DEFAULT_CATEGORIES),
  );
  const [trustItems, setTrustItems] = useState<TrustItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.trustItems, DEFAULT_TRUST_ITEMS),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.cart, []),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(STORAGE_KEYS.orders, []),
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.wishlist, []),
  );
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(() =>
    loadFromStorage(STORAGE_KEYS.customer, null),
  );
  const [coupons, setCoupons] = useState<DiscountCoupon[]>(() =>
    loadFromStorage(STORAGE_KEYS.coupons, DEFAULT_COUPONS),
  );
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.messages, []),
  );

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('همه');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('bestselling');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportInitialTab, setSupportInitialTab] = useState<'new' | 'tickets'>('new');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTabId>('products');
  const [adminEditingProductId, setAdminEditingProductId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Firebase Auth & Cloud RBAC state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');
  const [customerAuthError, setCustomerAuthError] = useState('');
  const [adminSecurity, setAdminSecurity] = useState<AdminSecurityConfig>({
    pinEnabled: false,
    pinSalt: '',
    pinHash: '',
    autoLockMinutes: 15,
  });
  const [securitySaving, setSecuritySaving] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminLockModalOpen, setAdminLockModalOpen] = useState(false);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [cloudConfigDirty, setCloudConfigDirty] = useState(false);
  const userDocExistsRef = useRef(false);
  const cloudConfigDirtyRef = useRef(false);
  const openAdminAfterLoginRef = useRef(false);
  const pendingAdminTabRef = useRef<{ tab: AdminTabId; productId?: string | null } | null>(null);
  const pendingUsernameRef = useRef<string>('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // ignore storage quota errors
    }
  }, [categories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.trustItems, JSON.stringify(trustItems));
    } catch {
      // ignore storage quota errors
    }
  }, [trustItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customer, JSON.stringify(customerProfile));
    } catch {
      // ignore storage quota errors
    }
  }, [customerProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.coupons, JSON.stringify(coupons));
    } catch {
      // ignore storage quota errors
    }
  }, [coupons]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(supportMessages));
    } catch {
      // ignore storage quota errors
    }
  }, [supportMessages]);

  useEffect(() => {
    document.title = `${settings.brandName} — فروشگاه اینترنتی لوازم جانبی موبایل`;
  }, [settings.brandName]);

  // 1. Firebase Auth state listener & exclusive admin role check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsAdmin(false);
        setEditMode(false);
        setAdminOpen(false);
        setAdminUnlocked(false);
        setAdminLockModalOpen(false);
        setAdminSecurity({
          pinEnabled: false,
          pinSalt: '',
          pinHash: '',
          autoLockMinutes: 15,
        });
        setCustomerProfile(null);
        setOrders([]);
        setSupportMessages([]);
        userDocExistsRef.current = false;
        setAuthReady(true);
        return;
      }

      const adminFlag = await checkIsAdminUser(user);
      setIsAdmin(adminFlag);

      let loadedSec: AdminSecurityConfig | null = null;
      if (adminFlag) {
        loadedSec = await loadAdminSecurityFromCloud();
        if (loadedSec) {
          setAdminSecurity(loadedSec);
        }
      }

      if (openAdminAfterLoginRef.current) {
        openAdminAfterLoginRef.current = false;
        if (adminFlag) {
          setAdminAuthOpen(false);
          setAdminAuthError('');
          if (loadedSec?.pinEnabled) {
            setAdminUnlocked(false);
            pendingAdminTabRef.current = { tab: adminInitialTab };
            setAdminLockModalOpen(true);
          } else {
            setAdminUnlocked(true);
            setAdminOpen(true);
          }
        } else {
          setAdminAuthOpen(true);
        }
      }

      // Load or bootstrap private user profile document
      const userPath = `users/${user.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          userDocExistsRef.current = true;
          const data = snap.data() as Partial<CustomerProfile> & { wishlist?: string[] };
          setCustomerProfile({
            id: user.uid,
            username: data.username || '',
            fullName: data.fullName || user.displayName || 'مشتری عزیز',
            phone: data.phone || '',
            email: data.email || user.email || '',
            birthDate: data.birthDate || '',
            points: typeof data.points === 'number' ? data.points : 0,
            joinedAt: data.joinedAt || new Date().toISOString(),
            addresses: Array.isArray(data.addresses) ? data.addresses : [],
          });
          if (Array.isArray(data.wishlist)) {
            setWishlist(data.wishlist);
          }
        } else {
          userDocExistsRef.current = false;
          const initialProfile: CustomerProfile = {
            id: user.uid,
            username: pendingUsernameRef.current || '',
            fullName: user.displayName || 'مشتری عزیز',
            phone: '',
            email: user.email || '',
            birthDate: '',
            points: Math.min(100, settings.account.welcomePoints || 0),
            joinedAt: new Date().toISOString(),
            addresses: [],
          };
          pendingUsernameRef.current = '';
          setCustomerProfile(initialProfile);
          if (user.emailVerified) {
            await upsertUserProfileToCloud(user.uid, initialProfile, [], false, false);
            userDocExistsRef.current = true;
          }
        }
      } catch (err) {
        console.error('Failed loading user profile:', userPath, err);
      }

      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    cloudConfigDirtyRef.current = cloudConfigDirty;
  }, [cloudConfigDirty]);

  // 2. Public storefront live sync (non-PII): storeConfig/main, products, coupons
  useEffect(() => {
    const configRef = doc(db, 'storeConfig', 'main');
    const unsubConfig = onSnapshot(
      configRef,
      (snap) => {
        if (!snap.exists() || cloudConfigDirtyRef.current) return;
        const data = snap.data() as {
          settings?: Partial<StoreSettings>;
          categories?: CategoryItem[];
          trustItems?: TrustItem[];
        };
        if (data.settings) setSettings(mergeSettings(data.settings));
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.trustItems) && data.trustItems.length > 0) {
          setTrustItems(data.trustItems);
        }
        setCloudConfigDirty(false);
      },
      (err) => {
        console.error('storeConfig listener error:', err);
      },
    );

    const productsQuery = query(collection(db, 'products'), limit(100));
    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        if (snap.empty) return;
        const loaded: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        loaded.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setProducts(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'products');
      },
    );

    const couponsQuery = query(collection(db, 'coupons'), limit(30));
    const unsubCoupons = onSnapshot(
      couponsQuery,
      (snap) => {
        if (snap.empty) return;
        const loaded: DiscountCoupon[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<DiscountCoupon, 'id'>),
          id: d.id,
        }));
        setCoupons(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'coupons');
      },
    );

    return () => {
      unsubConfig();
      unsubProducts();
      unsubCoupons();
    };
  }, []);

  // 3. Private orders & tickets live sync (gated on authReady + verified user)
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const uid = firebaseUser.uid;
    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), limit(100))
      : query(collection(db, 'orders'), where('customerUid', '==', uid), limit(50));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const loaded: Order[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.orderNumber || d.id),
            docId: d.id,
            createdAt: String(data.createdAtIso || new Date().toISOString()),
            customerId: String(data.customerUid || ''),
            customerUid: String(data.customerUid || ''),
            items: (Array.isArray(data.items) ? data.items : []) as Order['items'],
            subtotal: Number(data.subtotal) || 0,
            discountTotal: Number(data.discountTotal) || 0,
            couponCode: typeof data.couponCode === 'string' ? data.couponCode : undefined,
            couponDiscount: typeof data.couponDiscount === 'number' ? data.couponDiscount : undefined,
            shippingFee: Number(data.shippingFee) || 0,
            total: Number(data.total) || 0,
            paymentMethod: data.paymentMethod === 'online' ? 'online' : 'cod',
            customer: data.customer as CustomerDetails,
            status: (data.status as OrderStatus) || 'در انتظار بررسی',
          };
        });
        loaded.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setOrders(loaded);
      },
      (err) => {
        console.error('orders listener error:', err);
      },
    );

    const ticketsQuery = isAdmin
      ? query(collection(db, 'tickets'), limit(100))
      : query(collection(db, 'tickets'), where('customerUid', '==', uid), limit(50));

    const unsubTickets = onSnapshot(
      ticketsQuery,
      (snap) => {
        const loaded: SupportMessage[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            ticketCode: typeof data.ticketCode === 'string' ? data.ticketCode : undefined,
            customerId: typeof data.customerUid === 'string' ? data.customerUid : undefined,
            customerName: String(data.customerName || 'مهمان'),
            customerPhone: String(data.customerPhone || '—'),
            department: typeof data.department === 'string' ? data.department : undefined,
            priority: data.priority === 'urgent' ? 'urgent' : 'normal',
            orderRef: typeof data.orderRef === 'string' ? data.orderRef : undefined,
            subject: String(data.subject || ''),
            body: String(data.body || ''),
            createdAt: String(data.createdAtIso || new Date().toISOString()),
            resolved: Boolean(data.resolved),
            status: (data.status as TicketStatus) || 'open',
            ownerReply: typeof data.ownerReply === 'string' ? data.ownerReply : undefined,
            repliedAt: typeof data.repliedAt === 'string' ? data.repliedAt : undefined,
          };
        });
        loaded.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSupportMessages(loaded);
      },
      (err) => {
        console.error('tickets listener error:', err);
      },
    );

    return () => {
      unsubOrders();
      unsubTickets();
    };
  }, [authReady, firebaseUser, isAdmin]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2600);
  };

  const handleGoogleSignIn = async (openAdminOnSuccess = false) => {
    setAuthLoading(true);
    setAdminAuthError('');
    if (openAdminOnSuccess) openAdminAfterLoginRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const adminFlag = await checkIsAdminUser(cred.user);
      setIsAdmin(adminFlag);
      showToast(
        adminFlag
          ? 'خوش آمدید مدیر محترم — پنل اختصاصی فعال شد'
          : `خوش آمدید ${cred.user.displayName || 'مشتری عزیز'}`,
      );
    } catch (err) {
      openAdminAfterLoginRef.current = false;
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAdminAuthError('ورود با حساب گوگل ناموفق بود. لطفاً دوباره تلاش کنید.');
        showToast('ورود با حساب گوگل ناموفق بود');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOutUser = async () => {
    try {
      await signOut(auth);
      setAdminAuthOpen(false);
      setAdminLockModalOpen(false);
      setAdminUnlocked(false);
      setCustomerAuthError('');
      showToast('از حساب کاربری خارج شدید');
    } catch {
      showToast('خطا در خروج از حساب');
    }
  };

  const handleEmailSignUp = async (
    email: string,
    password: string,
    fullName: string,
    username: string,
  ) => {
    setAuthLoading(true);
    setCustomerAuthError('');
    try {
      pendingUsernameRef.current = username;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName) {
        await updateProfile(cred.user, { displayName: fullName });
      }
      await sendEmailVerification(cred.user).catch(() => {});
      showToast('حساب ساخته شد — لطفاً ایمیل تأیید را بررسی کنید');
    } catch (err) {
      pendingUsernameRef.current = '';
      const code = err instanceof Error ? err.message : '';
      if (code.includes('operation-not-allowed')) {
        setCustomerAuthError(
          'ورود با ایمیل و رمز هنوز در تنظیمات فایربیس فعال نشده است. لطفاً فعلاً با گوگل وارد شوید یا از کنسول فایربیس Email/Password را فعال کنید.',
        );
      } else if (code.includes('email-already-in-use')) {
        setCustomerAuthError('این ایمیل قبلاً ثبت شده است. از بخش «ورود با رمز» وارد شوید.');
      } else if (code.includes('weak-password')) {
        setCustomerAuthError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      } else {
        setCustomerAuthError('ثبت‌نام ناموفق بود. لطفاً اطلاعات را بررسی کنید.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setAuthLoading(true);
    setCustomerAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showToast('خوش آمدید — با موفقیت وارد شدید');
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code.includes('operation-not-allowed')) {
        setCustomerAuthError(
          'ورود با ایمیل و رمز هنوز در تنظیمات فایربیس فعال نشده است. لطفاً فعلاً با گوگل وارد شوید.',
        );
      } else if (code.includes('invalid-credential') || code.includes('wrong-password')) {
        setCustomerAuthError('ایمیل یا رمز عبور اشتباه است.');
      } else {
        setCustomerAuthError('ورود ناموفق بود. لطفاً دوباره تلاش کنید.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('لینک تأیید مجدداً به ایمیل شما ارسال شد');
    } catch {
      showToast('لطفاً چند لحظه بعد دوباره تلاش کنید');
    }
  };

  const handleSaveAdminSecurity = async (next: AdminSecurityConfig) => {
    if (!isAdmin) return;
    setSecuritySaving(true);
    try {
      await saveAdminSecurityToCloud(next);
      setAdminSecurity(next);
      if (next.pinEnabled) setAdminUnlocked(true);
    } catch {
      showToast('خطا در ذخیره تنظیمات امنیتی روی سرور');
    } finally {
      setSecuritySaving(false);
    }
  };

  const handleLockAdminNow = () => {
    setAdminOpen(false);
    setEditMode(false);
    setAdminUnlocked(false);
    showToast('پنل مدیریت قفل شد');
  };

  // Auto-lock admin panel on inactivity when secondary passcode is enabled
  useEffect(() => {
    if (!isAdmin || !adminSecurity.pinEnabled || !adminUnlocked || adminSecurity.autoLockMinutes <= 0) {
      return;
    }
    const timeoutMs = adminSecurity.autoLockMinutes * 60 * 1000;
    let timer = window.setTimeout(() => {
      setAdminOpen(false);
      setEditMode(false);
      setAdminUnlocked(false);
      showToast('پنل مدیریت به دلیل عدم فعالیت قفل شد');
    }, timeoutMs);

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setAdminOpen(false);
        setEditMode(false);
        setAdminUnlocked(false);
        showToast('پنل مدیریت به دلیل عدم فعالیت قفل شد');
      }, timeoutMs);
    };

    window.addEventListener('pointerdown', resetTimer, { passive: true });
    window.addEventListener('keydown', resetTimer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [isAdmin, adminSecurity.pinEnabled, adminSecurity.autoLockMinutes, adminUnlocked]);

  const handleSaveCloudConfig = async () => {
    if (!isAdmin) return;
    setCloudSaving(true);
    try {
      await saveStoreConfigToCloud(settings, categories, trustItems);
      setCloudConfigDirty(false);
      showToast('تنظیمات سایت در دیتابیس آنلاین ذخیره و منتشر شد');
    } catch {
      showToast('خطا در ذخیره تنظیمات روی سرور');
    } finally {
      setCloudSaving(false);
    }
  };

  const handleSeedCloudData = async () => {
    if (!isAdmin) return;
    setCloudSaving(true);
    try {
      await seedInitialStoreData(settings, categories, trustItems, products, coupons);
      setCloudConfigDirty(false);
      showToast('همه اطلاعات فروشگاه با موفقیت روی سرور همگام‌سازی شد');
    } catch {
      showToast('خطا در همگام‌سازی اولیه با سرور');
    } finally {
      setCloudSaving(false);
    }
  };

  const openEditor = (tab: AdminTabId, productId?: string | null) => {
    if (!isAdmin) {
      setAdminAuthOpen(true);
      return;
    }
    if (adminSecurity.pinEnabled && !adminUnlocked) {
      pendingAdminTabRef.current = { tab, productId: productId ?? null };
      setAdminLockModalOpen(true);
      return;
    }
    setAdminInitialTab(tab);
    setAdminEditingProductId(productId ?? null);
    setAdminOpen(true);
  };

  const openSupport = (tab: 'new' | 'tickets' = 'new') => {
    setSupportInitialTab(tab);
    setSupportOpen(true);
  };

  const handleSubmitTicket = (input: {
    customerId?: string;
    customerName: string;
    customerPhone: string;
    department?: string;
    priority?: TicketPriority;
    orderRef?: string;
    subject: string;
    body: string;
  }): SupportMessage => {
    const codeNum = 1001 + supportMessages.length;
    const created: SupportMessage = {
      id: `tkt-${Date.now()}`,
      ticketCode: `TK-${codeNum}`,
      customerId: firebaseUser?.uid ?? input.customerId ?? customerProfile?.id,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      department: input.department || settings.support.departments[0] || 'پشتیبانی عمومی',
      priority: input.priority ?? 'normal',
      orderRef: input.orderRef,
      subject: input.subject,
      body: input.body,
      createdAt: new Date().toISOString(),
      resolved: false,
      status: 'open',
    };
    setSupportMessages((prev) => [created, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      void createTicketInCloud(created, firebaseUser.uid, created.priority ?? 'normal').catch(() => {
        showToast('ذخیره آنلاین تیکت ناموفق بود');
      });
    }
    return created;
  };

  const handleUpdateTicketStatus = (id: string, status: TicketStatus) => {
    if (!isAdmin) return;
    setSupportMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status, resolved: status === 'closed' } : m,
      ),
    );
    void updateTicketStatusInCloud(id, status).catch(() => {
      showToast('خطا در به‌روزرسانی وضعیت تیکت');
    });
  };

  const handleReplyTicket = (id: string, reply: string) => {
    if (!isAdmin) return;
    const target = supportMessages.find((m) => m.id === id);
    setSupportMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              ownerReply: reply,
              repliedAt: new Date().toISOString(),
              status: m.status === 'closed' ? 'closed' : 'answered',
              resolved: false,
            }
          : m,
      ),
    );
    void replyTicketInCloud(id, reply, target?.status).catch(() => {
      showToast('خطا در ثبت پاسخ روی سرور');
    });
    showToast('پاسخ تیکت ثبت شد و برای مشتری نمایش داده می‌شود');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const amazingDeals = useMemo(
    () => products.filter((p) => p.isAmazingDeal && p.stock > 0),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const result = products.filter((product) => {
      if (activeCategory !== 'همه' && product.category !== activeCategory) return false;
      if (onlyAvailable && product.stock <= 0) return false;
      if (onlyFreeShipping && !product.freeShipping) return false;
      if (onlyDiscounted && !(product.compareAtPrice && product.compareAtPrice > product.price)) {
        return false;
      }
      if (onlyWishlist && !wishlist.includes(product.id)) return false;
      if (query) {
        const haystack = `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'discount':
          return (
            getDiscountPercent(b.price, b.compareAtPrice) -
            getDiscountPercent(a.price, a.compareAtPrice)
          );
        case 'popular':
          return b.rating - a.rating;
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'bestselling':
        default:
          return b.salesCount - a.salesCount;
      }
    });
  }, [
    products,
    activeCategory,
    searchQuery,
    sortBy,
    onlyAvailable,
    onlyFreeShipping,
    onlyDiscounted,
    onlyWishlist,
    wishlist,
  ]);

  const handleAddToCart = (
    product: Product,
    variantLabel: string,
    unitPrice: number,
    quantity = 1,
  ) => {
    const key = `${product.id}__${variantLabel}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item,
        );
      }
      return [...prev, { key, productId: product.id, variantLabel, unitPrice, quantity }];
    });
    showToast(`«${product.name.slice(0, 32)}${product.name.length > 32 ? '…' : ''}» به سبد خرید اضافه شد`);
  };

  const handleQuickAdd = (product: Product) => {
    const firstVariant = product.variants[0] ?? { label: 'استاندارد' };
    const unitPrice = product.price + (firstVariant.priceDelta ?? 0);
    handleAddToCart(product, firstVariant.label, unitPrice, 1);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const product = products.find((p) => p.id === item.productId);
          const maxStock = product ? Math.max(1, product.stock) : 99;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(maxStock, nextQty) };
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'از علاقه‌مندی‌ها حذف شد' : 'به لیست علاقه‌مندی‌ها اضافه شد');
      if (firebaseUser && firebaseUser.emailVerified && customerProfile) {
        void upsertUserProfileToCloud(
          firebaseUser.uid,
          customerProfile,
          next,
          userDocExistsRef.current,
          isAdmin,
        ).catch(() => {});
      }
      return next;
    });
  };

  const handlePlaceOrder = (
    customer: CustomerDetails,
    paymentMethod: PaymentMethod,
    coupon?: { code: string; discount: number },
  ): Order => {
    const orderItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name,
          variantLabel: item.variantLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          image: product.image,
          svgKind: product.svgKind,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const subtotal = orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const discountTotal = cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product?.compareAtPrice) return sum;
      const compareUnit = product.compareAtPrice + (item.unitPrice - product.price);
      return sum + Math.max(0, compareUnit - item.unitPrice) * item.quantity;
    }, 0);
    const couponDiscount = coupon?.discount ?? 0;
    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const shippingFee = afterCoupon >= settings.freeShippingThreshold ? 0 : settings.flatShippingFee;
    const total = afterCoupon + shippingFee;
    const orderId = String(1041 + orders.length);

    const order: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerId: firebaseUser?.uid ?? customerProfile?.id,
      customerUid: firebaseUser?.uid,
      items: orderItems,
      subtotal,
      discountTotal,
      couponCode: coupon?.code,
      couponDiscount: couponDiscount || undefined,
      shippingFee,
      total,
      paymentMethod,
      customer,
      status: 'در انتظار بررسی',
    };

    setOrders((prev) => [order, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      void createOrderInCloud(order, firebaseUser.uid)
        .then((docId) => {
          if (docId) {
            setOrders((prev) =>
              prev.map((o) => (o.id === orderId && !o.docId ? { ...o, docId } : o)),
            );
          }
        })
        .catch(() => {
          showToast('خطا در ارسال آنلاین سفارش');
        });
    }
    setCart([]);
    return order;
  };

  const handleSaveProduct = (
    input: Omit<Product, 'id' | 'createdAt' | 'salesCount'>,
    editingId?: string,
  ) => {
    if (!isAdmin) return;
    if (editingId) {
      const existingProd = products.find((p) => p.id === editingId);
      const updated: Product = existingProd
        ? { ...existingProd, ...input }
        : { ...input, id: editingId, createdAt: Date.now(), salesCount: 0 };
      setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      void saveProductToCloud(updated).catch(() => showToast('خطا در ذخیره محصول روی سرور'));
      showToast('تغییرات محصول ذخیره شد');
    } else {
      const newProduct: Product = {
        ...input,
        id: `mob-${Date.now()}`,
        createdAt: Date.now(),
        salesCount: 0,
      };
      setProducts((prev) => [newProduct, ...prev]);
      void saveProductToCloud(newProduct).catch(() => showToast('خطا در ثبت محصول روی سرور'));
      showToast('محصول جدید با موفقیت اضافه شد');
    }
  };

  const handleDuplicateProduct = (product: Product) => {
    if (!isAdmin) return;
    const copy: Product = {
      ...product,
      id: `mob-${Date.now()}`,
      name: `${product.name} (کپی)`,
      createdAt: Date.now(),
      salesCount: 0,
    };
    setProducts((prev) => [copy, ...prev]);
    void saveProductToCloud(copy).catch(() => showToast('خطا در کپی محصول روی سرور'));
    showToast('کپی محصول ایجاد شد — می‌توانید ویرایش کنید');
  };

  const handleDeleteProduct = (productId: string) => {
    if (!isAdmin) return;
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    void deleteProductFromCloud(productId).catch(() => showToast('خطا در حذف محصول از سرور'));
    showToast('کالا از سایت حذف شد');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    if (!isAdmin) return;
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (target?.docId) {
      void updateOrderStatusInCloud(target.docId, target, status).catch(() =>
        showToast('خطا در به‌روزرسانی وضعیت سفارش'),
      );
    }
  };

  const handleSyncCouponsChange = (next: DiscountCoupon[]) => {
    if (!isAdmin) return;
    const removed = coupons.filter((old) => !next.some((c) => c.id === old.id));
    setCoupons(next);
    for (const old of removed) {
      void deleteCouponFromCloud(old.id).catch(() => {});
    }
    for (const cp of next) {
      const prevCp = coupons.find((o) => o.id === cp.id);
      if (!prevCp || JSON.stringify(prevCp) !== JSON.stringify(cp)) {
        void saveCouponToCloud(cp).catch(() => {});
      }
    }
  };

  const handleExportBackup = () => {
    const payload: StoreBackupPayload = {
      version: 3,
      exportedAt: new Date().toISOString(),
      settings,
      categories,
      trustItems,
      products,
      coupons,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.brandName.toLowerCase().replace(/\s+/g, '-')}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('فایل پشتیبان دانلود شد');
  };

  const handleImportBackup = (payload: StoreBackupPayload) => {
    setSettings(mergeSettings(payload.settings));
    if (Array.isArray(payload.categories) && payload.categories.length > 0) {
      setCategories(payload.categories);
    }
    if (Array.isArray(payload.trustItems) && payload.trustItems.length > 0) {
      setTrustItems(payload.trustItems);
    }
    if (Array.isArray(payload.products)) {
      setProducts(payload.products);
    }
    if (Array.isArray(payload.coupons)) {
      setCoupons(payload.coupons);
    }
    showToast('فایل پشتیبان با موفقیت بازیابی شد');
  };

  const handleResetAll = () => {
    setProducts(INITIAL_PRODUCTS);
    setSettings(INITIAL_SETTINGS);
    setCategories(DEFAULT_CATEGORIES);
    setTrustItems(DEFAULT_TRUST_ITEMS);
    setCoupons(DEFAULT_COUPONS);
    setSupportMessages([]);
    setCustomerProfile(null);
    setCart([]);
    setOrders([]);
    setWishlist([]);
    setActiveCategory('همه');
    setSearchQuery('');
    setOnlyAvailable(false);
    setOnlyFreeShipping(false);
    setOnlyDiscounted(false);
    setOnlyWishlist(false);
    showToast('سایت به حالت پیش‌فرض بازگشت');
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectCategoryAndScroll = (category: string) => {
    setActiveCategory(category);
    setOnlyWishlist(false);
    scrollToSection('catalog');
  };

  const hasActiveFilters =
    activeCategory !== 'همه' ||
    searchQuery.trim().length > 0 ||
    onlyAvailable ||
    onlyFreeShipping ||
    onlyDiscounted ||
    onlyWishlist;

  const accentStyle = {
    '--color-accent': settings.accentColor,
    '--color-accent-hover': settings.accentColor,
    '--color-accent-soft': `${settings.accentColor}14`,
  } as CSSProperties;

  const logoSrc = settings.logoUrl || BRAND_LOGO_PATH;

  const renderSection = (key: string): ReactNode => {
    if (key.startsWith('custom:')) {
      const id = key.slice('custom:'.length);
      const sec = (settings.customSections ?? []).find((s) => s.id === id);
      if (!sec) return null;
      if (!sec.visible && !editMode) return null;
      return (
        <div key={key} className={`relative ${!sec.visible ? 'opacity-45' : ''}`}>
          <EditBadge
            visible={editMode}
            label={`ویرایش: ${sec.title || 'بخش دلخواه'}`}
            onClick={() => openEditor('layout')}
          />
          <CustomSectionRenderer
            section={sec}
            onNavigateAnchor={(anchor) => {
              if (anchor === 'support') {
                openSupport('new');
              } else {
                scrollToSection(anchor);
              }
            }}
          />
        </div>
      );
    }

    switch (key as SectionKey) {
      case 'hero':
        if (!settings.showHero && !editMode) return null;
        return (
          <div key="hero" className={`relative ${!settings.showHero ? 'opacity-45' : ''}`}>
            <EditBadge
              visible={editMode}
              label="ویرایش بنر اصلی"
              onClick={() => openEditor('hero')}
            />
            <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-xl border border-[#e4e5e9] bg-white p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div className="space-y-4">
                  {settings.heroKicker && (
                    <p className="text-xs font-semibold text-[var(--color-accent)]">
                      {settings.heroKicker}
                    </p>
                  )}
                  <h1 className="text-3xl font-bold leading-[1.35] text-[#071836] text-balance sm:text-[2.25rem]">
                    {settings.heroTitle}
                  </h1>
                  <p className="max-w-lg text-[15px] leading-7 text-[#4c5870]">
                    {settings.heroSubtitle}
                  </p>
                </div>

                <div className="mt-8 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('amazing-deals')}
                      className="h-11 rounded-lg bg-[var(--color-accent)] px-6 text-sm font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90"
                    >
                      {settings.heroPrimaryCta}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('catalog')}
                      className="h-11 rounded-lg border border-[#d6d9df] bg-white px-6 text-sm font-semibold text-[#071836] whitespace-nowrap transition-colors hover:border-[#071836]"
                    >
                      {settings.heroSecondaryCta}
                    </button>
                  </div>

                  {settings.heroHighlights.filter(Boolean).length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#eceef2] pt-4 text-xs text-[#4c5870]">
                      {settings.heroHighlights.filter(Boolean).map((text, idx, arr) => (
                        <span key={`${text}-${idx}`} className="flex items-center gap-4">
                          <span>{text}</span>
                          {idx < arr.length - 1 && <span aria-hidden="true">·</span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-[#e4e5e9] bg-[#e9eaee] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
                <img
                  src={settings.heroImage || HERO_IMAGE_PATH}
                  alt={settings.heroTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </section>
          </div>
        );

      case 'categories':
        if (!settings.showCategories && !editMode) return null;
        return (
          <div key="categories" className={`relative ${!settings.showCategories ? 'opacity-45' : ''}`}>
            <EditBadge
              visible={editMode}
              label="ویرایش دسته‌بندی‌ها"
              onClick={() => openEditor('categories')}
            />
            <section
              id="categories"
              className="rounded-xl border border-[#e4e5e9] bg-white p-4 sm:p-5"
              aria-labelledby="categories-title"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 id="categories-title" className="text-sm font-bold text-[#071836]">
                  {settings.categoriesTitle}
                </h2>
                <span className="text-xs text-[#748096] tabular-nums">
                  {toFaDigits(categories.length)} دسته‌بندی تخصصی
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => selectCategoryAndScroll('همه')}
                  className={`flex min-w-[92px] flex-1 flex-col items-center justify-center gap-2 rounded-lg border px-2 py-3 text-center transition-colors ${
                    activeCategory === 'همه' && !onlyWishlist
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'border-transparent bg-[#f5f7fa] text-[#434954] hover:border-[#cdd4e2] hover:text-[#071836]'
                  }`}
                >
                  <DynamicIcon icon="grid" className="h-5 w-5 stroke-[1.7]" />
                  <span className="text-[11px] font-medium whitespace-nowrap">همه</span>
                </button>
                {categories.map((category) => {
                  const active = activeCategory === category.label && !onlyWishlist;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => selectCategoryAndScroll(category.label)}
                      className={`flex min-w-[96px] flex-1 flex-col items-center justify-center gap-2 rounded-lg border px-2 py-3 text-center transition-colors ${
                        active
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'border-transparent bg-[#f5f7fa] text-[#434954] hover:border-[#cdd4e2] hover:text-[#071836]'
                      }`}
                    >
                      <DynamicIcon icon={category.icon} className="h-5 w-5 stroke-[1.7]" />
                      <span className="text-[11px] font-medium whitespace-nowrap">
                        {category.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        );

      case 'deals':
        if (!settings.showDeals && !editMode) return null;
        return (
          <div key="deals" className={`relative ${!settings.showDeals ? 'opacity-45' : ''}`}>
            <EditBadge
              visible={editMode}
              label="ویرایش شگفت‌انگیزها"
              onClick={() => openEditor('deals')}
            />
            <AmazingDealsStrip
              products={amazingDeals}
              brandName={settings.brandName}
              logoUrl={logoSrc}
              title={settings.dealsTitle}
              showTimer={settings.showDealsTimer}
              limit={settings.dealsLimit}
              theme={settings.dealsTheme}
              onSelectProduct={setSelectedProduct}
              onQuickAdd={handleQuickAdd}
              onViewAllDeals={() => {
                setOnlyDiscounted(true);
                setActiveCategory('همه');
                scrollToSection('catalog');
              }}
            />
          </div>
        );

      case 'catalog':
        if (!settings.showCatalog && !editMode) return null;
        return (
          <div key="catalog" className={`relative ${!settings.showCatalog ? 'opacity-45' : ''}`}>
            <EditBadge
              visible={editMode}
              label="افزودن / مدیریت محصولات"
              onClick={() => openEditor('products')}
            />
            <section id="catalog" className="space-y-4">
              <div className="flex flex-col gap-3 rounded-xl border border-[#e4e5e9] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <h2 className="text-base font-bold text-[#071836]">
                    {onlyWishlist
                      ? 'کالاهای مورد علاقه شما'
                      : activeCategory === 'همه'
                        ? settings.catalogTitle
                        : activeCategory}
                  </h2>
                  <span className="text-xs text-[#748096] tabular-nums">
                    {formatNumberPlain(filteredProducts.length)} کالا
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="مرتب‌سازی کالاها"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-9 rounded-lg border border-[#d6d9df] bg-white px-3 text-xs font-medium text-[#071836]"
                  >
                    <option value="bestselling">پرفروش‌ترین</option>
                    <option value="discount">بیشترین تخفیف</option>
                    <option value="popular">محبوب‌ترین</option>
                    <option value="price-asc">ارزان‌ترین</option>
                    <option value="price-desc">گران‌ترین</option>
                    <option value="newest">جدیدترین</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((v) => !v)}
                    className={`h-9 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      onlyAvailable
                        ? 'border-[#071836] bg-[#071836] text-white'
                        : 'border-[#d6d9df] bg-white text-[#434954] hover:border-[#9ca3af]'
                    }`}
                  >
                    فقط موجود
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlyDiscounted((v) => !v)}
                    className={`h-9 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      onlyDiscounted
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                        : 'border-[#d6d9df] bg-white text-[#434954] hover:border-[#9ca3af]'
                    }`}
                  >
                    تخفیف‌دار
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlyFreeShipping((v) => !v)}
                    className={`h-9 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      onlyFreeShipping
                        ? 'border-[#00a049] bg-[#00a049] text-white'
                        : 'border-[#d6d9df] bg-white text-[#434954] hover:border-[#9ca3af]'
                    }`}
                  >
                    ارسال رایگان
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('همه');
                        setSearchQuery('');
                        setOnlyAvailable(false);
                        setOnlyFreeShipping(false);
                        setOnlyDiscounted(false);
                        setOnlyWishlist(false);
                      }}
                      className="h-9 px-2.5 text-xs font-medium text-[var(--color-accent)] whitespace-nowrap hover:underline"
                    >
                      حذف فیلترها
                    </button>
                  )}
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-xl border border-[#e4e5e9] bg-white px-6 py-16 text-center">
                  <p className="text-base font-bold text-[#071836]">کالایی با این فیلتر پیدا نشد</p>
                  <p className="mt-1.5 text-sm text-[#4c5870]">
                    فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('همه');
                      setSearchQuery('');
                      setOnlyAvailable(false);
                      setOnlyFreeShipping(false);
                      setOnlyDiscounted(false);
                      setOnlyWishlist(false);
                    }}
                    className="mt-5 h-10 rounded-lg bg-[var(--color-accent)] px-5 text-sm font-semibold text-white hover:opacity-90"
                  >
                    نمایش همه کالاها
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredProducts.map((product) => {
                    const discountPct = getDiscountPercent(product.price, product.compareAtPrice);
                    const wished = wishlist.includes(product.id);

                    return (
                      <article
                        key={product.id}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#e4e5e9] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfd3dc] hover:shadow-sm"
                      >
                        {editMode && (
                          <button
                            type="button"
                            onClick={() => openEditor('products', product.id)}
                            className="absolute top-2.5 right-2.5 z-20 inline-flex h-7 items-center gap-1 rounded bg-[#071836] px-2 text-[11px] font-semibold text-white hover:bg-[var(--color-accent)]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>ویرایش</span>
                          </button>
                        )}
                        <div>
                          <div className="relative mb-3.5 aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#f5f7fa]">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="block h-full w-full"
                              aria-label={`مشاهده ${product.name}`}
                            >
                              <ProductImage
                                src={product.image}
                                alt={product.name}
                                brandName={settings.brandName}
                                logoUrl={logoSrc}
                                svgKind={product.svgKind}
                                className="transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </button>
                            <button
                              type="button"
                              aria-label={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                              onClick={() => handleToggleWishlist(product.id)}
                              className={`absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors ${
                                wished
                                  ? 'text-[var(--color-accent)]'
                                  : 'text-[#748096] hover:text-[var(--color-accent)]'
                              }`}
                            >
                              <Heart className={`h-4 w-4 ${wished ? 'fill-current' : ''}`} />
                            </button>
                          </div>

                          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-[#748096]">
                            <span className="truncate">
                              {product.brand} · {product.category}
                            </span>
                            {product.fastDelivery && (
                              <span className="shrink-0 font-medium text-[#00a049]">ارسال سریع</span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="w-full text-right"
                          >
                            <h3 className="line-clamp-2 min-h-[2.85rem] text-sm font-medium leading-snug text-[#071836] transition-colors group-hover:text-[var(--color-accent)]">
                              {product.name}
                            </h3>
                          </button>

                          <div className="mt-2.5 flex items-center justify-between text-xs">
                            <span className="text-[#748096]">
                              {product.stock > 0
                                ? product.stock <= 6
                                  ? `تنها ${toFaDigits(product.stock)} عدد`
                                  : 'موجود در انبار'
                                : 'ناموجود'}
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold tabular-nums text-[#071836]">
                                {toFaDigits(product.rating.toFixed(1))}
                              </span>
                              <Star className="h-3.5 w-3.5 fill-[#f9bc00] text-[#f9bc00]" />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-[#f0f0f2] pt-3">
                          <div className="flex items-start justify-between gap-2">
                            {discountPct > 0 ? (
                              <span className="rounded-sm bg-[var(--color-accent)] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">
                                {toFaDigits(discountPct)}٪
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#748096]">
                                {product.freeShipping ? 'ارسال رایگان' : ''}
                              </span>
                            )}

                            <div className="text-left">
                              <p className="text-[15px] font-bold tabular-nums text-[#071836]">
                                {formatNumberPlain(product.price)}
                                <span className="mr-1 text-[11px] font-medium text-[#4c5870]">تومان</span>
                              </p>
                              {product.compareAtPrice && product.compareAtPrice > product.price && (
                                <p className="text-[11px] tabular-nums text-[#748096] line-through">
                                  {formatNumberPlain(product.compareAtPrice)}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => handleQuickAdd(product)}
                            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--color-accent)]/30 bg-white text-xs font-semibold text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-white disabled:cursor-not-allowed disabled:border-[#e4e5e9] disabled:text-[#748096]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{product.stock > 0 ? 'افزودن به سبد خرید' : 'ناموجود'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        );

      case 'trust':
        if (!settings.showTrust && !editMode) return null;
        return (
          <div key="trust" className={`relative ${!settings.showTrust ? 'opacity-45' : ''}`}>
            <EditBadge
              visible={editMode}
              label="ویرایش ضمانت‌ها"
              onClick={() => openEditor('trust')}
            />
            <section className="rounded-xl border border-[#e4e5e9] bg-white px-4 py-7 sm:px-8">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                {trustItems.map((item) => (
                  <div key={item.id} className="flex flex-col items-center gap-2.5 text-center">
                    <DynamicIcon
                      icon={item.icon}
                      className="h-7 w-7 stroke-[1.4] text-[var(--color-accent)]"
                    />
                    <span className="text-xs font-medium text-[#434954]">{item.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div style={accentStyle} className="min-h-screen bg-[#f2f4f8] text-[#071836]">
      {settings.showAnnouncement && !bannerDismissed && (
        <div className="relative flex h-9 items-center justify-between bg-[#071836] px-4 text-xs text-white sm:px-6 lg:px-8">
          <div className="w-6 shrink-0" aria-hidden="true" />
          <p className="truncate text-center font-medium">{settings.announcement}</p>
          <button
            type="button"
            aria-label="بستن نوار اطلاع‌رسانی"
            onClick={() => setBannerDismissed(true)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-white/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-[#e4e5e9] bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex shrink-0 items-center"
            aria-label={settings.brandName}
          >
            <img
              src={logoSrc}
              alt={settings.brandName}
              className="h-9 w-auto max-w-[150px] object-contain sm:h-10"
            />
          </a>

          <nav
            aria-label="منوی اصلی سایت"
            className="hidden items-center gap-7 text-sm font-medium text-[#434954] md:flex"
          >
            <button
              type="button"
              onClick={() => scrollToSection('amazing-deals')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-accent)]"
            >
              {settings.navLabels.deals}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('categories')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-accent)]"
            >
              {settings.navLabels.categories}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('catalog')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-accent)]"
            >
              {settings.navLabels.catalog}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openEditor('products')}
                className="whitespace-nowrap shrink-0 font-semibold text-[var(--color-accent)] transition-opacity hover:opacity-80"
              >
                {settings.navLabels.admin}
              </button>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {settings.account.enabled && (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label={settings.account.headerLabel}
                title={customerProfile ? customerProfile.fullName : settings.account.headerLabel}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#d6d9df] bg-white px-3 text-sm font-medium text-[#071836] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <User className="h-4 w-4" />
                <span className="hidden max-w-[110px] truncate text-xs font-semibold sm:inline">
                  {customerProfile ? customerProfile.fullName : settings.account.headerLabel}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="tabular-nums">
                {settings.navLabels.cart}
                {cartCount > 0 ? ` (${toFaDigits(cartCount)})` : ''}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1440px] space-y-6 px-4 py-5 sm:px-6 lg:space-y-8 lg:px-8 lg:py-6">
        {/* Search & Quick Website Action Row */}
        <section className="relative flex flex-col gap-3 rounded-xl border border-[#e4e5e9] bg-white p-3 sm:flex-row sm:items-center sm:p-4">
          <EditBadge
            visible={editMode}
            label="ویرایش هدر و برند"
            onClick={() => openEditor('brand')}
          />
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#748096]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim().length > 0 && activeCategory !== 'همه') {
                  setActiveCategory('همه');
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') scrollToSection('catalog');
              }}
              placeholder={settings.searchPlaceholder}
              className="h-11 w-full rounded-lg bg-[#f2f4f8] pr-10 pl-9 text-sm text-[#071836] placeholder:text-[#748096] focus:bg-white focus:ring-2 focus:ring-[var(--color-accent)]/25"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="پاک کردن جستجو"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[#748096] hover:text-[#071836]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:shrink-0">
            <button
              type="button"
              onClick={() => {
                setOnlyDiscounted(true);
                setOnlyWishlist(false);
                scrollToSection('catalog');
              }}
              className="h-10 rounded-lg border border-[#e4e5e9] bg-white px-3.5 text-xs font-medium text-[#434954] whitespace-nowrap transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              تخفیف‌دارها
            </button>
            <button
              type="button"
              onClick={() => {
                setOnlyFreeShipping(true);
                scrollToSection('catalog');
              }}
              className="h-10 rounded-lg border border-[#e4e5e9] bg-white px-3.5 text-xs font-medium text-[#434954] whitespace-nowrap transition-colors hover:border-[#00a049] hover:text-[#00a049]"
            >
              ارسال رایگان
            </button>
            <button
              type="button"
              onClick={() => {
                setOnlyWishlist((v) => !v);
                scrollToSection('catalog');
              }}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                onlyWishlist
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[#e4e5e9] bg-white text-[#434954] hover:border-[var(--color-accent)]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyWishlist ? 'fill-current' : ''}`} />
              <span className="tabular-nums">علاقه‌مندی ({toFaDigits(wishlist.length)})</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openEditor('products')}
                className="h-10 rounded-lg border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-3.5 text-xs font-semibold text-[var(--color-accent)] whitespace-nowrap md:hidden"
              >
                {settings.navLabels.admin}
              </button>
            )}
          </div>
        </section>

        {settings.sectionOrder.map((key) => renderSection(key))}
      </main>

      {/* Full-Width Website Footer */}
      <footer className="relative mt-10 border-t border-[#e4e5e9] bg-white">
        <EditBadge
          visible={editMode}
          label="ویرایش فوتر و تماس"
          onClick={() => openEditor('footer')}
        />
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <div className="flex items-center">
                <img
                  src={logoSrc}
                  alt={settings.brandName}
                  className="h-10 w-auto max-w-[160px] object-contain"
                />
              </div>
              <p className="max-w-md text-sm leading-7 text-[#4c5870]">
                {settings.footerDescription}
              </p>
              <p className="pt-1 text-xs font-medium tabular-nums text-[#434954]">
                تلفن پشتیبانی: {settings.phone}
              </p>
            </div>

            <div className="space-y-3 md:col-span-2">
              <h3 className="text-sm font-bold text-[#071836]">{settings.footerCategoriesHeading}</h3>
              <ul className="space-y-2 text-xs text-[#4c5870]">
                {categories.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => selectCategoryAndScroll(cat.label)}
                      className="hover:text-[var(--color-accent)]"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 md:col-span-2">
              <h3 className="text-sm font-bold text-[#071836]">{settings.footerSupportHeading}</h3>
              <ul className="space-y-2 text-xs text-[#4c5870]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('amazing-deals')}
                    className="hover:text-[var(--color-accent)]"
                  >
                    {settings.dealsTitle}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="hover:text-[var(--color-accent)]"
                  >
                    پیگیری سبد خرید
                  </button>
                </li>
                {isAdmin && (
                  <li>
                    <button
                      type="button"
                      onClick={() => openEditor('products')}
                      className="font-semibold text-[var(--color-accent)] hover:underline"
                    >
                      پنل ویرایش و مدیریت سایت
                    </button>
                  </li>
                )}
                {settings.support.enabled && settings.support.showInFooter && (
                  <li>
                    <button
                      type="button"
                      onClick={() => openSupport('new')}
                      className="font-semibold text-[var(--color-accent)] hover:underline"
                    >
                      ارسال تیکت به پشتیبانی
                    </button>
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-3 md:col-span-3">
              <h3 className="text-sm font-bold text-[#071836]">{settings.footerContactHeading}</h3>
              <div className="space-y-2 text-xs leading-6 text-[#4c5870]">
                <p>{settings.address}</p>
                <p dir="ltr" className="text-right">
                  {settings.email}
                </p>
                <p dir="ltr" className="text-right font-medium text-[#071836]">
                  {settings.instagram}
                </p>
              </div>
              {settings.support.enabled && settings.support.showInFooter && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {settings.support.whatsappEnabled &&
                    (buildWhatsAppUrl(settings.support.whatsapp) ? (
                      <a
                        href={buildWhatsAppUrl(settings.support.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#16a34a] px-2.5 text-[11px] font-semibold text-white hover:opacity-90"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.whatsappLabel}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openSupport('new')}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-medium text-[#4c5870] hover:border-[#16a34a] hover:text-[#16a34a]"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.whatsappLabel}</span>
                      </button>
                    ))}
                  {settings.support.telegramEnabled &&
                    (buildTelegramUrl(settings.support.telegram) ? (
                      <a
                        href={buildTelegramUrl(settings.support.telegram)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0088cc] px-2.5 text-[11px] font-semibold text-white hover:opacity-90"
                      >
                        <TelegramIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.telegramLabel}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openSupport('new')}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-medium text-[#4c5870] hover:border-[#0088cc] hover:text-[#0088cc]"
                      >
                        <TelegramIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.telegramLabel}</span>
                      </button>
                    ))}
                  {settings.support.rubikaEnabled &&
                    (buildRubikaUrl(settings.support.rubika) ? (
                      <a
                        href={buildRubikaUrl(settings.support.rubika)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#5b21b6] px-2.5 text-[11px] font-semibold text-white hover:opacity-90"
                      >
                        <RubikaIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.rubikaLabel}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openSupport('new')}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-medium text-[#4c5870] hover:border-[#5b21b6] hover:text-[#5b21b6]"
                      >
                        <RubikaIcon className="h-3.5 w-3.5" />
                        <span>{settings.support.rubikaLabel}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>

          {(settings.integrations.trustBadges.enamadEnabled ||
            settings.integrations.trustBadges.samandehiEnabled) && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-[#eceef2] pt-6 sm:justify-start">
              {settings.integrations.trustBadges.enamadEnabled && (() => {
                const imgUrl = safeExternalUrl(settings.integrations.trustBadges.enamadImageUrl);
                const verifyUrl = safeExternalUrl(settings.integrations.trustBadges.enamadVerifyUrl);
                const label = settings.integrations.trustBadges.enamadCodeLabel || 'نماد اینماد';
                const card = (
                  <div className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-[#d6d9df] bg-white p-2 text-center shadow-sm">
                    {imgUrl ? (
                      <img src={imgUrl} alt={label} className="max-h-14 max-w-full object-contain" />
                    ) : (
                      <span className="text-[10px] font-semibold leading-tight text-[#4c5870]">{label}</span>
                    )}
                  </div>
                );
                return verifyUrl ? (
                  <a href={verifyUrl} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    {card}
                  </a>
                ) : (
                  card
                );
              })()}
              {settings.integrations.trustBadges.samandehiEnabled && (() => {
                const imgUrl = safeExternalUrl(settings.integrations.trustBadges.samandehiImageUrl);
                const verifyUrl = safeExternalUrl(settings.integrations.trustBadges.samandehiVerifyUrl);
                const label = settings.integrations.trustBadges.samandehiCodeLabel || 'نشان ساماندهی';
                const card = (
                  <div className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-[#d6d9df] bg-white p-2 text-center shadow-sm">
                    {imgUrl ? (
                      <img src={imgUrl} alt={label} className="max-h-14 max-w-full object-contain" />
                    ) : (
                      <span className="text-[10px] font-semibold leading-tight text-[#4c5870]">{label}</span>
                    )}
                  </div>
                );
                return verifyUrl ? (
                  <a href={verifyUrl} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    {card}
                  </a>
                ) : (
                  card
                );
              })()}
            </div>
          )}

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#eceef2] pt-5 text-xs text-[#748096] sm:flex-row">
            <p>{settings.copyrightText}</p>
            <div className="flex items-center gap-4">
              <p>{settings.brandName} · فروشگاه آنلاین لوازم جانبی موبایل</p>
              {!isAdmin && (
                <button
                  type="button"
                  onClick={() => setAdminAuthOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#748096] transition-colors hover:text-[var(--color-accent)]"
                >
                  <Lock className="h-3 w-3" />
                  <span>ورود مدیر</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {settings.support.enabled &&
        settings.support.showFloatingWidget &&
        !adminOpen &&
        !supportOpen &&
        !accountOpen &&
        !cartOpen && (
          <button
            type="button"
            onClick={() => openSupport('new')}
            aria-label={settings.support.buttonLabel}
            className="fixed bottom-4 left-4 z-40 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-[1.03]"
          >
            <Headphones className="h-4 w-4" />
            <span>{settings.support.buttonLabel}</span>
          </button>
        )}

      {editMode && !adminOpen && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-lg bg-[#071836] px-3.5 py-2.5 text-xs font-medium text-white shadow-xl">
          <span>حالت ویرایش مستقیم فعال است</span>
          <button
            type="button"
            onClick={() => openEditor('layout')}
            className="rounded bg-[var(--color-accent)] px-2.5 py-1 text-[11px] font-semibold text-white"
          >
            ترتیب و ظاهر
          </button>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="rounded border border-white/25 px-2.5 py-1 text-[11px] text-white/90 hover:bg-white/10"
          >
            خروج
          </button>
        </div>
      )}

      <ProductModal
        product={selectedProduct}
        brandName={settings.brandName}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        settings={settings}
        coupons={coupons}
        customerProfile={customerProfile}
        isSignedIn={Boolean(firebaseUser && firebaseUser.emailVerified)}
        onGoogleSignIn={() => void handleGoogleSignIn(false)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <CustomerAccountDrawer
        open={accountOpen}
        customer={customerProfile}
        orders={orders}
        products={products}
        wishlist={wishlist}
        coupons={coupons}
        tickets={supportMessages}
        settings={settings}
        editMode={isAdmin && editMode}
        isAdmin={isAdmin}
        authLoading={authLoading}
        emailVerified={firebaseUser ? firebaseUser.emailVerified : true}
        authError={customerAuthError}
        onClose={() => setAccountOpen(false)}
        onOpenAdminAccountTab={() => openEditor('account')}
        onOpenSupportDrawer={(nextTab) => openSupport(nextTab ?? 'new')}
        onGoogleSignIn={() => void handleGoogleSignIn(false)}
        onEmailSignUp={handleEmailSignUp}
        onEmailSignIn={handleEmailSignIn}
        onResendVerification={handleResendVerification}
        onLogin={(fullName, phone, email) => {
          setCustomerProfile({
            id: firebaseUser?.uid ?? `cust-${Date.now()}`,
            fullName,
            phone,
            email,
            points: settings.account.welcomePoints,
            joinedAt: new Date().toISOString(),
            addresses: [],
          });
        }}
        onLogout={() => void handleSignOutUser()}
        onUpdateProfile={(next) => {
          setCustomerProfile(next);
          if (firebaseUser && firebaseUser.emailVerified) {
            void upsertUserProfileToCloud(
              firebaseUser.uid,
              next,
              wishlist,
              userDocExistsRef.current,
              isAdmin,
            ).catch(() => showToast('خطا در ذخیره پروفایل روی سرور'));
          }
        }}
        onToggleWishlist={handleToggleWishlist}
        onQuickAddProduct={handleQuickAdd}
        onSelectProduct={setSelectedProduct}
        onSubmitSupportMessage={(msg) => {
          handleSubmitTicket(msg);
        }}
        onNotify={showToast}
      />

      <SupportDrawer
        open={supportOpen}
        initialTab={supportInitialTab}
        customer={customerProfile}
        orders={orders}
        tickets={supportMessages}
        settings={settings}
        editMode={isAdmin && editMode}
        isAdmin={isAdmin}
        isSignedIn={Boolean(firebaseUser && firebaseUser.emailVerified)}
        onGoogleSignIn={() => void handleGoogleSignIn(false)}
        onClose={() => setSupportOpen(false)}
        onOpenAdminSupportTab={() => {
          setSupportOpen(false);
          openEditor('support');
        }}
        onSubmitTicket={handleSubmitTicket}
        onNotify={showToast}
      />

      <AdminAuthModal
        open={adminAuthOpen}
        userEmail={firebaseUser?.email ?? null}
        authLoading={authLoading}
        errorText={adminAuthError}
        onClose={() => setAdminAuthOpen(false)}
        onGoogleSignIn={() => void handleGoogleSignIn(true)}
        onSignOut={() => void handleSignOutUser()}
      />

      <AdminLockModal
        open={isAdmin && adminLockModalOpen}
        adminSecurity={adminSecurity}
        onUnlock={() => {
          setAdminUnlocked(true);
          setAdminLockModalOpen(false);
          const pending = pendingAdminTabRef.current;
          pendingAdminTabRef.current = null;
          if (pending) {
            setAdminInitialTab(pending.tab);
            setAdminEditingProductId(pending.productId ?? null);
          }
          setAdminOpen(true);
        }}
        onClose={() => {
          setAdminLockModalOpen(false);
          pendingAdminTabRef.current = null;
        }}
        onSignOut={() => void handleSignOutUser()}
      />

      {isAdmin && (
        <AdminDrawer
          open={adminOpen}
          initialTab={adminInitialTab}
          editingProductId={adminEditingProductId}
          editMode={editMode}
          products={products}
          orders={orders}
          settings={settings}
          categories={categories}
          trustItems={trustItems}
          coupons={coupons}
          messages={supportMessages}
          cloudSaving={cloudSaving}
          cloudConfigDirty={cloudConfigDirty}
          adminSecurity={adminSecurity}
          securitySaving={securitySaving}
          onSaveAdminSecurity={handleSaveAdminSecurity}
          onLockNow={handleLockAdminNow}
          onNotify={showToast}
          onSaveCloudConfig={() => void handleSaveCloudConfig()}
          onSeedCloud={() => void handleSeedCloudData()}
          onClose={() => setAdminOpen(false)}
          onToggleEditMode={() => {
            setEditMode((v) => !v);
            setAdminOpen(false);
            showToast(editMode ? 'حالت ویرایش مستقیم غیرفعال شد' : 'روی هر بخش سایت دکمه ویرایش نمایش داده می‌شود');
          }}
          onUpdateSettings={(next) => {
            setSettings(next);
            setCloudConfigDirty(true);
          }}
          onUpdateCategories={(next) => {
            setCategories(next);
            setCloudConfigDirty(true);
          }}
          onUpdateTrustItems={(next) => {
            setTrustItems(next);
            setCloudConfigDirty(true);
          }}
          onUpdateCoupons={handleSyncCouponsChange}
          onUpdateTicketStatus={handleUpdateTicketStatus}
          onReplyTicket={handleReplyTicket}
          onDeleteMessage={(id) => {
            setSupportMessages((prev) => prev.filter((m) => m.id !== id));
            void deleteTicketFromCloud(id).catch(() => showToast('خطا در حذف تیکت از سرور'));
          }}
          onSaveProduct={handleSaveProduct}
          onDuplicateProduct={handleDuplicateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onExportBackup={handleExportBackup}
          onImportBackup={(payload) => {
            handleImportBackup(payload);
            setCloudConfigDirty(true);
          }}
          onResetAll={handleResetAll}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#071836] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
