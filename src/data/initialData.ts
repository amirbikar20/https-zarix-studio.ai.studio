import {
  AccountSectionConfig,
  CategoryItem,
  DiscountCoupon,
  IconKey,
  Product,
  SectionKey,
  StoreIntegrationsConfig,
  StoreSettings,
  SupportChannelsConfig,
  TrustItem,
} from '../types/store';

export const HERO_IMAGE_PATH = '/src/assets/images/mob_hero_banner_1798556102906.jpg';
export const BRAND_LOGO_PATH = '/assets/aistudio/photo_2026-12-29_12-35-58_f7076410.jpg';

export const CURATED_ASSETS = [
  { label: 'قاب مگ‌سیف تیتانیوم', path: '/src/assets/images/mob_magsafe_case_1798556102966.jpg' },
  { label: 'هندزفری بی‌سیم سفید', path: '/src/assets/images/mob_wireless_earbuds_1798556102510.jpg' },
  { label: 'شارژر فست ۶۵ وات', path: '/src/assets/images/mob_fast_charger_1798556103412.jpg' },
  { label: 'پاوربانک مگنتی باریک', path: '/src/assets/images/mob_power_bank_1798556104328.jpg' },
  { label: 'پایه مگ‌سیف و بند ساعت', path: '/src/assets/images/mob_watch_holder_1798556103608.jpg' },
  { label: 'بنر مجموعه لوازم جانبی', path: HERO_IMAGE_PATH },
];

export const ACCENT_PRESETS = [
  { label: 'آبی ZARIX', hex: '#0066e5' },
  { label: 'سرمه‌ای', hex: '#0c2d6b' },
  { label: 'قرمز دیجی‌کالایی', hex: '#ef394e' },
  { label: 'سبز زمردی', hex: '#059669' },
  { label: 'نارنجی', hex: '#ea580c' },
  { label: 'بنفش تیره', hex: '#6d28d9' },
];

export const ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: 'grid', label: 'همه / شبکه' },
  { key: 'smartphone', label: 'موبایل / قاب' },
  { key: 'headphones', label: 'هندزفری' },
  { key: 'zap', label: 'شارژر / فست' },
  { key: 'battery', label: 'پاوربانک' },
  { key: 'shield', label: 'گلس / ضمانت' },
  { key: 'cable', label: 'کابل / تبدیل' },
  { key: 'watch', label: 'ساعت / هولدر' },
  { key: 'gift', label: 'هدیه' },
  { key: 'speaker', label: 'اسپیکر' },
  { key: 'package', label: 'پکیج / جعبه' },
  { key: 'tag', label: 'تخفیف / برچسب' },
  { key: 'star', label: 'ویژه / ستاره' },
  { key: 'truck', label: 'ارسال سریع' },
  { key: 'phone', label: 'پشتیبانی' },
  { key: 'credit-card', label: 'پرداخت' },
  { key: 'rotate', label: 'بازگشت کالا' },
];

export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: 'بنر اصلی صفحه اول',
  categories: 'دسته‌بندی‌های سریع',
  deals: 'نوار پیشنهاد شگفت‌انگیز',
  catalog: 'لیست و فیلتر محصولات',
  trust: 'نوار ضمانت‌ها و خدمات',
};

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'hero',
  'categories',
  'deals',
  'catalog',
  'trust',
];

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'cat-case', label: 'قاب و کاور', icon: 'smartphone' },
  { id: 'cat-earbuds', label: 'هندزفری و هدفون', icon: 'headphones' },
  { id: 'cat-charger', label: 'شارژر و آداپتور', icon: 'zap' },
  { id: 'cat-powerbank', label: 'پاوربانک', icon: 'battery' },
  { id: 'cat-glass', label: 'گلس و محافظ', icon: 'shield' },
  { id: 'cat-cable', label: 'کابل و تبدیل', icon: 'cable' },
  { id: 'cat-holder', label: 'هولدر و بند ساعت', icon: 'watch' },
  { id: 'cat-gift', label: 'کارت هدیه', icon: 'gift' },
];

export const DEFAULT_TRUST_ITEMS: TrustItem[] = [
  { id: 'tr-1', label: 'امکان تحویل اکسپرس', icon: 'truck' },
  { id: 'tr-2', label: 'پشتیبانی ۷ روز هفته', icon: 'phone' },
  { id: 'tr-3', label: 'امکان پرداخت در محل', icon: 'credit-card' },
  { id: 'tr-4', label: '۷ روز ضمانت بازگشت کالا', icon: 'rotate' },
  { id: 'tr-5', label: 'ضمانت اصل‌بودن کالا', icon: 'shield' },
];

export const DEFAULT_ACCOUNT_CONFIG: AccountSectionConfig = {
  enabled: true,
  headerLabel: 'حساب کاربری',
  loginTitle: 'ورود / ثبت‌نام در باشگاه مشتریان',
  loginSubtitle: 'با شماره موبایل خود وارد شوید تا سفارش‌ها، نشانی‌ها، علاقه‌مندی‌ها و کدهای تخفیف را مدیریت کنید.',
  termsNote: 'ورود شما به معنای پذیرش شرایط استفاده و قوانین حریم خصوصی ZARIX است.',
  showLoyalty: true,
  loyaltyClubName: 'باشگاه مشتریان ZARIX',
  welcomePoints: 50,
  pointsPerOrder: 25,
  silverThreshold: 100,
  goldThreshold: 250,
  showOrdersTab: true,
  showAddressesTab: true,
  showWishlistTab: true,
  showCouponsTab: true,
  showSupportTab: true,
  supportHours: 'همه‌روزه از ساعت ۹ صبح تا ۹ شب',
  supportNote: 'برای پیگیری سریع‌تر سفارش، لطفاً کد پیگیری سفارش را در متن پیام بنویسید.',
  autoAssignNote: 'هر خرید جدید امتیاز باشگاه مشتریان را به‌صورت خودکار افزایش می‌دهد.',
};

export const DEFAULT_SUPPORT_CONFIG: SupportChannelsConfig = {
  enabled: true,
  showFloatingWidget: true,
  showInFooter: true,
  buttonLabel: 'پشتیبانی و تیکت',
  panelTitle: 'ارسال تیکت و پشتیبانی سریع',
  panelSubtitle: 'سوال، پیگیری سفارش یا درخواست گارانتی خود را ثبت کنید تا مستقیماً توسط مدیریت بررسی و پاسخ داده شود.',
  responseTimeNote: 'پاسخگویی معمولاً در کمتر از ۲ ساعت در ساعات کاری',
  departments: ['پیگیری سفارش', 'مشاوره قبل از خرید', 'گارانتی و مرجوعی', 'همکاری و خرید عمده', 'سایر موارد'],
  telegramEnabled: true,
  telegramLabel: 'تلگرام',
  telegram: '',
  whatsappEnabled: true,
  whatsappLabel: 'واتساپ',
  whatsapp: '',
  rubikaEnabled: true,
  rubikaLabel: 'روبیکا',
  rubika: '',
  directPhoneEnabled: true,
  directPhoneLabel: 'تماس تلفنی',
  prefillMessageTemplate: 'سلام پشتیبانی {brand}\nکد تیکت: {code}\nنام: {name}\nشماره تماس: {phone}\nدپارتمان: {department}\nموضوع: {subject}\nپیام: {body}',
};

export const DEFAULT_INTEGRATIONS_CONFIG: StoreIntegrationsConfig = {
  payment: {
    codEnabled: true,
    onlinePaymentEnabled: true,
    onlineGatewayReady: false,
    provider: 'zarinpal',
    sandbox: true,
    merchantLabel: '',
    callbackPath: '/api/payment/callback',
    envKeyHint: 'ZARINPAL_MERCHANT_ID',
    onlinePaymentNotice:
      'درگاه پرداخت اینترنتی هنوز به سرور متصل نشده است. سفارش شما ثبت می‌شود و پس از فعال‌سازی درگاه، لینک پرداخت ارسال خواهد شد.',
  },
  sms: {
    enabled: false,
    provider: 'kavenegar',
    senderNumber: '',
    envKeyHint: 'SMS_API_KEY',
    notifyOnOrder: true,
    notifyOnOrderStatus: true,
    notifyOnTicketReply: true,
    otpEnabled: false,
  },
  trustBadges: {
    enamadEnabled: false,
    enamadImageUrl: '',
    enamadVerifyUrl: '',
    enamadCodeLabel: 'نماد اعتماد الکترونیکی (اینماد)',
    samandehiEnabled: false,
    samandehiImageUrl: '',
    samandehiVerifyUrl: '',
    samandehiCodeLabel: 'نشان ملی ثبت (ساماندهی)',
  },
};

export const DEFAULT_COUPONS: DiscountCoupon[] = [
  {
    id: 'cp-welcome',
    code: 'ZARIX10',
    type: 'percent',
    value: 10,
    minOrder: 500_000,
    description: '۱۰ درصد تخفیف ویژه اولین خرید مشتریان عضو',
    active: true,
  },
  {
    id: 'cp-fast',
    code: 'FAST150',
    type: 'fixed',
    value: 150_000,
    minOrder: 1_500_000,
    description: '۱۵۰٬۰۰۰ تومان تخفیف برای سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان',
    active: true,
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  brandName: 'ZARIX',
  logoUrl: BRAND_LOGO_PATH,
  accentColor: '#0066e5',
  navLabels: {
    deals: 'شگفت‌انگیزها',
    categories: 'دسته‌بندی‌ها',
    catalog: 'محصولات',
    admin: 'مدیریت سایت',
    cart: 'سبد خرید',
  },
  announcement: 'ارسال رایگان ZARIX برای سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان + پرداخت در محل',
  showAnnouncement: true,
  searchPlaceholder: 'جستجو در نام کالا، برند یا مدل گوشی (مثلاً: مگ‌سیف، انکر، ۶۵ وات)...',

  showHero: true,
  heroKicker: 'فروشگاه تخصصی لوازم جانبی موبایل',
  heroTitle: 'جدیدترین لوازم جانبی موبایل با ضمانت اصالت',
  heroSubtitle:
    'مجموعه کامل قاب‌های مگ‌سیف، هندزفری‌های بی‌سیم، شارژرهای فست GaN و پاوربانک‌های اورجینال با ارسال اکسپرس به سراسر کشور.',
  heroImage: HERO_IMAGE_PATH,
  heroPrimaryCta: 'مشاهده شگفت‌انگیزها',
  heroSecondaryCta: 'همه محصولات',
  heroHighlights: ['ضمانت اصل‌بودن کالا', 'ارسال ۱ تا ۳ روزه سراسری', 'پرداخت در محل'],

  showCategories: true,
  categoriesTitle: 'خرید بر اساس دسته‌بندی',

  showDeals: true,
  dealsTitle: 'پیشنهاد شگفت‌انگیز',
  showDealsTimer: true,
  dealsLimit: 5,
  dealsTheme: 'zarix',

  showCatalog: true,
  catalogTitle: 'همه لوازم جانبی موبایل',

  showTrust: true,

  sectionOrder: DEFAULT_SECTION_ORDER,
  customSections: [],

  freeShippingThreshold: 1_500_000,
  flatShippingFee: 69_000,

  footerDescription:
    'فروشگاه تخصصی لوازم جانبی موبایل ZARIX با تمرکز بر کیفیت اصلی برندهای معتبر جهانی، قیمت‌گذاری شفاف، ارسال سریع به سراسر کشور و پشتیبانی واقعی پس از خرید.',
  footerCategoriesHeading: 'دسته‌بندی‌ها',
  footerSupportHeading: 'خدمات مشتریان',
  footerContactHeading: 'ارتباط با ما',
  phone: '۰۲۱-۹۱۰۰۵۴۳۲',
  email: 'support@zarix.ir',
  address: 'تهران، خیابان جمهوری، مجتمع چارسو، طبقه دوم',
  instagram: '@zarix.shop',
  copyrightText: '© ۱۴۰۵ ZARIX — تمامی حقوق محفوظ است.',
  account: DEFAULT_ACCOUNT_CONFIG,
  support: DEFAULT_SUPPORT_CONFIG,
  integrations: DEFAULT_INTEGRATIONS_CONFIG,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'mob-magsafe-case',
    name: 'قاب مگ‌سیف سیلیکونی مات تیتانیوم مناسب آیفون ۱۶ پرو مکس',
    brand: 'اسپیگن',
    category: 'قاب و کاور',
    price: 780_000,
    compareAtPrice: 1_050_000,
    stock: 14,
    rating: 4.8,
    reviewCount: 248,
    isAmazingDeal: true,
    freeShipping: false,
    fastDelivery: true,
    description:
      'قاب محافظ سیلیکونی با روکش نانو ضد لک و حلقه مگنتی قوی N52 برای اتصال ایمن به شارژرها و هولدرهای مگ‌سیف. آستر داخلی میکروفایبر از خط و خش بدنه گوشی جلوگیری می‌کند.',
    image: '/src/assets/images/mob_magsafe_case_1798556102966.jpg',
    variants: [
      { label: 'تیتانیوم تیره', colorHex: '#4b4e53' },
      { label: 'مشکی مات', colorHex: '#1c1d1f' },
      { label: 'آبی نفتی', colorHex: '#253952' },
    ],
    specs: [
      { label: 'برند', value: 'اسپیگن (Spigen)' },
      { label: 'سازگاری', value: 'iPhone 15 Pro / 16 Pro / 16 Pro Max' },
      { label: 'جنس بدنه', value: 'سیلیکون مایع + آستر میکروفایبر' },
      { label: 'پشتیبانی مگ‌سیف', value: 'دارد (مگنت N52 تقویت‌شده)' },
      { label: 'ضمانت', value: '۶ ماه تعویض در صورت تغییر رنگ' },
    ],
    createdAt: 1767000008,
    salesCount: 642,
  },
  {
    id: 'mob-wireless-earbuds',
    name: 'هندزفری بی‌سیم نویزکنسلینگ مدل Studio Buds Pro',
    brand: 'انکر',
    category: 'هندزفری و هدفون',
    price: 2_390_000,
    compareAtPrice: 3_150_000,
    stock: 6,
    rating: 4.9,
    reviewCount: 412,
    isAmazingDeal: true,
    freeShipping: true,
    fastDelivery: true,
    description:
      'هندزفری بلوتوث ۵.۴ با قابلیت حذف نویز فعال (ANC) تا ۴۵ دسی‌بل، چهار میکروفون با فیلتر باد برای مکالمه شفاف و شارژدهی مجموع ۳۶ ساعت به همراه کیس شارژ.',
    image: '/src/assets/images/mob_wireless_earbuds_1798556102510.jpg',
    variants: [
      { label: 'سفید نقره‌ای', colorHex: '#e6e8eb' },
      { label: 'مشکی گرافیت', colorHex: '#2a2d32' },
    ],
    specs: [
      { label: 'نسخه بلوتوث', value: '۵.۴ (اتصال همزمان ۲ دستگاه)' },
      { label: 'نویزکنسلینگ', value: 'ANC فعال تا ۴۵ دسی‌بل' },
      { label: 'شارژدهی کل', value: 'تا ۳۶ ساعت با کیس' },
      { label: 'مقاومت در برابر آب', value: 'استاندارد IPX5' },
      { label: 'گارانتی', value: '۱۸ ماه شرکتی' },
    ],
    createdAt: 1767000007,
    salesCount: 815,
  },
  {
    id: 'mob-fast-charger',
    name: 'آداپتور شارژر فست ۶۵ وات GaN دو پورت USB-C همراه کابل کنفی',
    brand: 'یوگرین',
    category: 'شارژر و آداپتور',
    price: 1_580_000,
    compareAtPrice: 1_980_000,
    stock: 9,
    rating: 4.7,
    reviewCount: 186,
    isAmazingDeal: true,
    freeShipping: true,
    fastDelivery: true,
    description:
      'شارژر فوق‌العاده جمع‌وجور با فناوری GaN برای شارژ سریع گوشی‌های آیفون، سامسونگ، تبلت و لپ‌تاپ. مجهز به سیستم کنترل حرارت و حفاظت در برابر نوسان برق.',
    image: '/src/assets/images/mob_fast_charger_1798556103412.jpg',
    variants: [
      { label: 'آداپتور + کابل ۱.۵ متر' },
      { label: 'آداپتور تنها', priceDelta: -290_000 },
    ],
    specs: [
      { label: 'توان خروجی', value: '۶۵ وات واقعی (PD 3.0 / PPS)' },
      { label: 'تعداد درگاه', value: '۲ عدد USB-C' },
      { label: 'فناوری', value: 'گالیوم نیترید (GaN II)' },
      { label: 'گارانتی', value: '۱۲ ماه تعویض بی‌قید و شرط' },
    ],
    createdAt: 1767000006,
    salesCount: 534,
  },
  {
    id: 'mob-power-bank',
    name: 'پاوربانک مگنتی بی‌سیم ۱۰٬۰۰۰ میلی‌آمپر بدنه آلومینیومی باریک',
    brand: 'باسئوس',
    category: 'پاوربانک',
    price: 1_890_000,
    compareAtPrice: 2_450_000,
    stock: 5,
    rating: 4.6,
    reviewCount: 164,
    isAmazingDeal: true,
    freeShipping: true,
    fastDelivery: true,
    description:
      'طراحی باریک با ضخامت تنها ۱۳ میلی‌متر و بدنه آلومینیومی ضدخش. پشتیبانی از شارژ بی‌سیم ۱۵ وات و شارژ سیمی ۲۰ وات PD با نشانگر دقیق LED.',
    image: '/src/assets/images/mob_power_bank_1798556104328.jpg',
    variants: [
      { label: 'ذغالی مات (۱۰٬۰۰۰)', colorHex: '#43464b' },
      { label: 'نقره‌ای (۱۰٬۰۰۰)', colorHex: '#c9ccd1' },
      { label: 'ذغالی مات (۲۰٬۰۰۰)', priceDelta: 690_000, colorHex: '#43464b' },
    ],
    specs: [
      { label: 'ظرفیت اسمی', value: '۱۰٬۰۰۰ میلی‌آمپر ساعت' },
      { label: 'توان شارژ بی‌سیم', value: '۱۵ وات مگ‌سیف' },
      { label: 'توان شارژ سیمی', value: '۲۰ وات Type-C PD' },
      { label: 'وزن', value: '۱۹۸ گرم' },
      { label: 'گارانتی', value: '۱۲ ماه اصالت و سلامت' },
    ],
    createdAt: 1767000005,
    salesCount: 419,
  },
  {
    id: 'mob-watch-holder',
    name: 'پایه رومیزی مگ‌سیف آلومینیومی به همراه بند بافتنی اپل‌واچ',
    brand: 'مک‌دودو',
    category: 'هولدر و بند ساعت',
    price: 940_000,
    compareAtPrice: 1_220_000,
    stock: 18,
    rating: 4.8,
    reviewCount: 93,
    isAmazingDeal: true,
    freeShipping: false,
    fastDelivery: true,
    description:
      'استند رومیزی تمام آلومینیومی با زاویه دید ارگونومیک مناسب میز کار و تماس تصویری، همراه با بند ساعت هوشمند با بافت نایلونی تنفس‌پذیر و سگک فلزی.',
    image: '/src/assets/images/mob_watch_holder_1798556103608.jpg',
    variants: [
      { label: 'نقره‌ای + بند زیتونی' },
      { label: 'ذغالی + بند مشکی' },
    ],
    specs: [
      { label: 'جنس پایه', value: 'آلیاژ آلومینیوم آنودایز شده' },
      { label: 'سایز بند', value: 'مناسب ۴۴ / ۴۵ / ۴۹ میلی‌متر' },
      { label: 'پایه ضدلغزش', value: 'دارد (پد سیلیکونی)' },
    ],
    createdAt: 1767000004,
    salesCount: 287,
  },
  {
    id: 'mob-ceramic-glass',
    name: 'گلس محافظ صفحه‌نمایش سرامیکی مات ضد اثر انگشت با فریم نصب آسان',
    brand: 'نیلکین',
    category: 'گلس و محافظ',
    price: 390_000,
    compareAtPrice: 520_000,
    stock: 32,
    rating: 4.5,
    reviewCount: 319,
    isAmazingDeal: false,
    freeShipping: false,
    fastDelivery: true,
    description:
      'محافظ صفحه‌نمایش نشکن با سختی 9H و روکش مات ضد انعکاس نور. نصب کاملاً بی‌حباب با شابلون هوشمند و لمس روان مناسب بازی و استفاده طولانی‌مدت.',
    image: '',
    svgKind: 'glass',
    variants: [
      { label: 'مناسب سری آیفون ۱۶ / ۱۵' },
      { label: 'مناسب سری سامسونگ S24 / S25' },
      { label: 'مناسب شیائومی ۱۴ / ۱۵' },
    ],
    specs: [
      { label: 'نوع پوشش', value: 'سرامیکی مات ضد لک' },
      { label: 'درجه سختی', value: '9H ضد خط و خش' },
      { label: 'اقلام داخل جعبه', value: 'گلس + دستمال + شابلون نصب' },
    ],
    createdAt: 1767000003,
    salesCount: 940,
  },
  {
    id: 'mob-braided-cable',
    name: 'کابل شارژ دوسر Type-C بافته شده توان ۲۴۰ وات طول ۲ متر',
    brand: 'انکر',
    category: 'کابل و تبدیل',
    price: 620_000,
    compareAtPrice: 790_000,
    stock: 25,
    rating: 4.9,
    reviewCount: 274,
    isAmazingDeal: false,
    freeShipping: false,
    fastDelivery: true,
    description:
      'کابل فوق‌مقاوم با روکش نایلون دوبافت و سوکت‌های فلزی مقاوم در برابر ۳۰ هزار بار خم شدن. پشتیبانی کامل از شارژ فوق‌سریع و انتقال داده پایدار.',
    image: '',
    svgKind: 'cable',
    variants: [
      { label: '۲ متر · مشکی' },
      { label: '۱ متر · مشکی', priceDelta: -140_000 },
    ],
    specs: [
      { label: 'توان عبوری', value: 'تا ۲۴۰ وات (PD 3.1)' },
      { label: 'طول کابل', value: '۲ متر' },
      { label: 'جنس روکش', value: 'بافت نایلون ضد گره' },
      { label: 'گارانتی', value: '۱۸ ماه تعویض' },
    ],
    createdAt: 1767000002,
    salesCount: 721,
  },
  {
    id: 'mob-gift-card',
    name: 'کارت هدیه دیجیتال ZARIX ویژه خرید لوازم جانبی',
    brand: 'ZARIX',
    category: 'کارت هدیه',
    price: 500_000,
    stock: 99,
    rating: 5.0,
    reviewCount: 58,
    isAmazingDeal: false,
    freeShipping: true,
    fastDelivery: true,
    description:
      'بهترین هدیه برای علاقه‌مندان به تکنولوژی؛ بدون تاریخ انقضا و قابل استفاده برای خرید تمام محصولات ZARIX. ارسال آنی کد از طریق پیامک و ایمیل.',
    image: '',
    svgKind: 'gift',
    variants: [
      { label: '۵۰۰٬۰۰۰ تومان' },
      { label: '۱٬۰۰۰٬۰۰۰ تومان', priceDelta: 500_000 },
      { label: '۲٬۰۰۰٬۰۰۰ تومان', priceDelta: 1_500_000 },
    ],
    specs: [
      { label: 'نحوه تحویل', value: 'کد دیجیتال پیامکی' },
      { label: 'اعتبار', value: 'بدون انقضا' },
    ],
    createdAt: 1767000001,
    salesCount: 162,
  },
];

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(amount)));
  return `${toFaDigits(formatted.replace(/,/g, '٬'))} تومان`;
}

export function formatNumberPlain(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(amount)));
  return toFaDigits(formatted.replace(/,/g, '٬'));
}

export function getDiscountPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}
