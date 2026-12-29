export type ProductCategory = string;

export type SortOption = 'popular' | 'bestselling' | 'discount' | 'price-asc' | 'price-desc' | 'newest';

export type PaymentMethod = 'online' | 'cod';

export type OrderStatus = 'در انتظار بررسی' | 'در حال آماده‌سازی' | 'ارسال شده' | 'تحویل شده';

export type SvgVisualKind = 'glass' | 'cable' | 'gift';

export type SectionKey = 'hero' | 'categories' | 'deals' | 'catalog' | 'trust';

export type CustomSectionLayout = 'banner' | 'image-text' | 'cards' | 'text';

export type CustomSectionTheme = 'white' | 'soft' | 'dark' | 'accent';

export interface CustomSectionCard {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
}

export interface CustomSection {
  id: string;
  layout: CustomSectionLayout;
  visible: boolean;
  kicker?: string;
  title: string;
  body: string;
  imageUrl?: string;
  imagePosition?: 'right' | 'left';
  ctaLabel?: string;
  ctaUrl?: string;
  theme: CustomSectionTheme;
  cards?: CustomSectionCard[];
}

export type DealsTheme = 'zarix' | 'navy' | 'crimson';

export type IconKey =
  | 'grid'
  | 'smartphone'
  | 'headphones'
  | 'zap'
  | 'battery'
  | 'shield'
  | 'cable'
  | 'watch'
  | 'gift'
  | 'truck'
  | 'phone'
  | 'credit-card'
  | 'rotate'
  | 'star'
  | 'package'
  | 'speaker'
  | 'tag';

export interface CategoryItem {
  id: string;
  label: string;
  icon: IconKey;
}

export interface TrustItem {
  id: string;
  label: string;
  icon: IconKey;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  label: string;
  priceDelta?: number;
  colorHex?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  isAmazingDeal?: boolean;
  freeShipping?: boolean;
  fastDelivery?: boolean;
  description: string;
  image: string;
  svgKind?: SvgVisualKind;
  variants: ProductVariant[];
  specs: ProductSpec[];
  createdAt: number;
  salesCount: number;
}

export interface CartItem {
  key: string;
  productId: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  note?: string;
}

export interface SavedAddress {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface CustomerProfile {
  id: string;
  username?: string;
  fullName: string;
  phone: string;
  email: string;
  birthDate?: string;
  points: number;
  joinedAt: string;
  addresses: SavedAddress[];
}

export type CouponType = 'percent' | 'fixed';

export interface DiscountCoupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export type TicketStatus = 'open' | 'pending' | 'answered' | 'closed';

export type TicketPriority = 'normal' | 'urgent';

export interface SupportMessage {
  id: string;
  ticketCode?: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  department?: string;
  priority?: TicketPriority;
  orderRef?: string;
  subject: string;
  body: string;
  createdAt: string;
  resolved: boolean;
  status?: TicketStatus;
  ownerReply?: string;
  repliedAt?: string;
}

export interface SupportChannelsConfig {
  enabled: boolean;
  showFloatingWidget: boolean;
  showInFooter: boolean;
  buttonLabel: string;
  panelTitle: string;
  panelSubtitle: string;
  responseTimeNote: string;
  departments: string[];
  telegramEnabled: boolean;
  telegramLabel: string;
  telegram: string;
  whatsappEnabled: boolean;
  whatsappLabel: string;
  whatsapp: string;
  rubikaEnabled: boolean;
  rubikaLabel: string;
  rubika: string;
  directPhoneEnabled: boolean;
  directPhoneLabel: string;
  prefillMessageTemplate: string;
}

export interface AccountSectionConfig {
  enabled: boolean;
  headerLabel: string;
  loginTitle: string;
  loginSubtitle: string;
  termsNote: string;
  showLoyalty: boolean;
  loyaltyClubName: string;
  welcomePoints: number;
  pointsPerOrder: number;
  silverThreshold: number;
  goldThreshold: number;
  showOrdersTab: boolean;
  showAddressesTab: boolean;
  showWishlistTab: boolean;
  showCouponsTab: boolean;
  showSupportTab: boolean;
  supportHours: string;
  supportNote: string;
  autoAssignNote: string;
}

export interface Order {
  id: string;
  docId?: string;
  createdAt: string;
  customerId?: string;
  customerUid?: string;
  items: {
    productId: string;
    name: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    image: string;
    svgKind?: SvgVisualKind;
  }[];
  subtotal: number;
  discountTotal: number;
  couponCode?: string;
  couponDiscount?: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  customer: CustomerDetails;
  status: OrderStatus;
}

export interface NavLabels {
  deals: string;
  categories: string;
  catalog: string;
  admin: string;
  cart: string;
}

export interface StoreSettings {
  // Brand & Header
  brandName: string;
  logoUrl: string;
  accentColor: string;
  navLabels: NavLabels;
  announcement: string;
  showAnnouncement: boolean;
  searchPlaceholder: string;

  // Hero Section
  showHero: boolean;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroHighlights: string[];

  // Categories Section
  showCategories: boolean;
  categoriesTitle: string;

  // Amazing Deals Section
  showDeals: boolean;
  dealsTitle: string;
  showDealsTimer: boolean;
  dealsLimit: number;
  dealsTheme: DealsTheme;

  // Catalog Section
  showCatalog: boolean;
  catalogTitle: string;

  // Trust Section
  showTrust: boolean;

  // Layout Order (built-in SectionKey or `custom:<id>`)
  sectionOrder: string[];

  // Custom editable sections (add/edit/reorder/delete)
  customSections: CustomSection[];

  // Shipping
  freeShippingThreshold: number;
  flatShippingFee: number;

  // Footer & Contact
  footerDescription: string;
  footerCategoriesHeading: string;
  footerSupportHeading: string;
  footerContactHeading: string;
  phone: string;
  email: string;
  address: string;
  instagram: string;
  copyrightText: string;

  // Customer Account Config
  account: AccountSectionConfig;

  // Support Ticket & Messenger Channels
  support: SupportChannelsConfig;

  // Payment Gateway, SMS Gateway & Enamad/Samandehi Badges (No secrets stored here)
  integrations: StoreIntegrationsConfig;
}

export type PaymentGatewayProvider = 'zarinpal' | 'zibal' | 'idpay' | 'custom';

export interface PaymentGatewayConfig {
  codEnabled: boolean;
  onlinePaymentEnabled: boolean;
  onlineGatewayReady: boolean;
  provider: PaymentGatewayProvider;
  sandbox: boolean;
  merchantLabel: string;
  callbackPath: string;
  envKeyHint: string;
  onlinePaymentNotice: string;
}

export type SmsGatewayProvider = 'kavenegar' | 'melipayamak' | 'ippanel' | 'farazsms' | 'custom';

export interface SmsGatewayConfig {
  enabled: boolean;
  provider: SmsGatewayProvider;
  senderNumber: string;
  envKeyHint: string;
  notifyOnOrder: boolean;
  notifyOnOrderStatus: boolean;
  notifyOnTicketReply: boolean;
  otpEnabled: boolean;
}

export interface TrustBadgesConfig {
  enamadEnabled: boolean;
  enamadImageUrl: string;
  enamadVerifyUrl: string;
  enamadCodeLabel: string;
  samandehiEnabled: boolean;
  samandehiImageUrl: string;
  samandehiVerifyUrl: string;
  samandehiCodeLabel: string;
}

export interface StoreIntegrationsConfig {
  payment: PaymentGatewayConfig;
  sms: SmsGatewayConfig;
  trustBadges: TrustBadgesConfig;
}

export interface AdminSecurityConfig {
  pinEnabled: boolean;
  pinSalt: string;
  pinHash: string;
  autoLockMinutes: number;
}

export type AdminTabId =
  | 'products'
  | 'orders'
  | 'support'
  | 'account'
  | 'integrations'
  | 'layout'
  | 'brand'
  | 'hero'
  | 'categories'
  | 'deals'
  | 'trust'
  | 'footer'
  | 'backup';

export interface StoreBackupPayload {
  version: number;
  exportedAt: string;
  settings: StoreSettings;
  categories: CategoryItem[];
  trustItems: TrustItem[];
  products: Product[];
  coupons?: DiscountCoupon[];
}
