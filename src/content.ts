export interface NavLink {
  label: string;
  href: string;
}

export interface ImageAsset {
  file: string;
  alt: string;
  slotLabel: string;
}

export interface OccasionItem {
  id: string;
  title: string;
  chipLabel: string;
  image: ImageAsset;
}

export interface ProcessStep {
  number: number;
  title: string;
  description: string;
  badges?: string[];
  image: ImageAsset;
}

export interface ReelItem {
  id: string;
  label: string;
  url: string;
  video?: string;
  image: ImageAsset;
  featured?: boolean;
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
}

export interface SizeOption {
  id: string;
  name: string;
  sizeLabel: string;
  price: string;
  priceValue: number | null;
  regularPrice?: string;
  included: string;
  delivery?: string;
  payment?: string;
  opensWhatsApp?: boolean;
  whatsAppPrompt?: string;
  featured?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export const SITE = {
  // Set to true only for public launch (removes noindex tag and hides "Test version" label)
  isLive: false,
  // Replace with final live domain before public launch (used for Open Graph share tags)
  siteUrl: 'https://thread-arts-manoj.vercel.app',
  brandScript: 'Thread Arts',
  brandSub: 'MANOJ',
  handle: '@thread_arts_manoj',
  tagline: 'Every picture holds a story.',
  handmadeLabel: 'Handmade by Manoj',
  whatsappUrl: 'https://wa.me/918749041522',
  whatsappOrderUrl:
    "https://wa.me/918749041522?text=Hi%20Manoj!%20I'd%20like%20to%20order%20a%20handmade%20thread%20portrait.",
  instagramUrl: 'https://www.instagram.com/thread_arts_manoj/',
} as const;

export const SECTIONS = {
  // Turn on each section once Manoj sends the real matching content/photos
  showBeforeAfter: false,
  showReviews: false,
  showManojPhoto: false,
} as const;

export const NAV = {
  links: [
    { label: 'Reactions', href: '#reactions' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Prices', href: '#sizes' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'FAQ', href: '#faq' },
  ] satisfies NavLink[],
  cta: { label: 'Order Your Memory', href: '#order' },
  openMenuAria: 'Open menu',
  closeMenuAria: 'Close menu',
} as const;

export const HERO = {
  eyebrow: 'CUSTOM HANDCRAFTED THREAD ART',
  headlineStart: 'Every picture holds a',
  headlineAccent: 'story.',
  body: "Send us a photo you love. Manoj recreates it by hand, one thread at a time. Not just art, it's an emotion.",
  mobileBody: 'Your photo, recreated by hand, one thread at a time.',
  primaryCta: 'Order on WhatsApp',
  secondaryCta: 'Watch Reactions',
  secondaryHref: '#reactions',
  sizesLink: 'See prices ↓',
  sizesHref: '#sizes',
  video: {
    src: '/videos/hero-video.mp4',
    poster: '/videos/hero-video-poster.jpg',
    ariaLabel:
      'Short silent video showing a handmade circular black thread portrait revealing the woman’s eyes and smile',
    posterAlt:
      'Close-up of a finished handmade circular black thread portrait showing the woman’s eyes and smile',
    playAria: 'Play hero video',
    pauseAria: 'Pause hero video',
  },
  flankingPhotos: {
    left: {
      src: '/images/occasion-partner.jpg',
      alt: 'Couple embracing happily after receiving a handmade thread portrait',
    },
    right: {
      src: '/images/occasion-memory.jpg',
      alt: 'Woman smiling warmly while hugging her finished circular thread portrait',
    },
  },
} as const;

export const MARQUEE = {
  ariaLabel: 'Brand promise',
  phrases: [
    'UNIQUE GIFTS FOR YOUR PURE EMOTIONS',
    'MEMORIES MADE TIMELESS',
    'YOUR PHOTO, IN THREAD',
  ],
} as const;

export const BEFORE_AFTER = {
  headlineStart: 'From photo to',
  headlineAccent: 'feeling.',
  caption: 'Drag. This is what your photo becomes.',
  leftLabel: 'Photo',
  rightLabel: 'Thread',
  beforeImage: {
    file: 'before-photo.jpg',
    alt: 'Original colour photo of the couple before being recreated in thread',
    slotLabel: '[PHOTO: original photo]',
  } satisfies ImageAsset,
  afterImage: {
    file: 'after-thread.jpg',
    alt: 'Finished black thread portrait made from the same photo',
    slotLabel: '[PHOTO: matching thread art]',
  } satisfies ImageAsset,
} as const;

export const OCCASIONS = {
  headlineStart: 'Who is it',
  headlineAccent: 'for?',
  ctaLabel: 'Gift this →',
  items: [
    {
      id: 'partner',
      title: 'For Your Partner',
      chipLabel: 'For Your Partner',
      image: {
        file: 'occasion-partner.jpg',
        alt: 'Joyful couple hugging warmly after receiving a thread portrait gift',
        slotLabel: '[PHOTO: for your partner]',
      },
    },
    {
      id: 'anniversary',
      title: 'Anniversary',
      chipLabel: 'Anniversary',
      image: {
        file: 'occasion-anniversary.jpg',
        alt: 'Smiling couple outdoors beneath pink bougainvillea flowers holding a large circular black thread portrait gift',
        slotLabel: '[PHOTO: anniversary couple]',
      },
    },
    {
      id: 'birthday',
      title: 'Birthday',
      chipLabel: 'Birthday',
      image: {
        file: 'occasion-birthday.jpg',
        alt: 'Hand holding a large flat round red wrapped gift parcel upright above a half-cut chocolate birthday cake on a steel plate with balloons nearby',
        slotLabel: '[PHOTO: birthday gift]',
      },
    },
    {
      id: 'wedding',
      title: 'Wedding Portrait',
      chipLabel: 'Wedding Portrait',
      image: {
        file: 'occasion-wedding.jpg',
        alt: 'Mehndi-adorned hands holding a large flat round red wrapped gift parcel on a silk saree lap beside fresh orange marigold flowers',
        slotLabel: '[PHOTO: wedding portrait]',
      },
    },
    {
      id: 'long-distance',
      title: 'Long-Distance Love',
      chipLabel: 'Long-Distance Love',
      image: {
        file: 'occasion-long-distance.jpg',
        alt: 'Hand reaching in to pick up a large flat round red wrapped gift parcel leaning inside a home entrance beside slippers and a doormat',
        slotLabel: '[PHOTO: long-distance love]',
      },
    },
    {
      id: 'memory',
      title: 'A Memory to Keep',
      chipLabel: 'A Memory to Keep',
      image: {
        file: 'occasion-memory.jpg',
        alt: 'Woman smiling warmly while hugging her finished circular thread portrait',
        slotLabel: '[PHOTO: memory to keep]',
      },
    },
  ] satisfies OccasionItem[],
} as const;

export const PROCESS = {
  id: 'how-it-works',
  headlineStart: 'How your memory is',
  headlineAccent: 'made.',
  steps: [
    {
      number: 1,
      title: 'Send your photo',
      description: 'Share the picture that holds your story.',
      image: {
        file: 'process-1-photo.jpg',
        alt: 'Smartphone lying face down beside two blank white photo prints and a cup of masala chai on a worn wooden table',
        slotLabel: '[PHOTO: sample customer photo]',
      },
    },
    {
      number: 2,
      title: 'We confirm the details',
      description: 'Portrait and date, agreed with you first.',
      badges: ['24 inch'],
      image: {
        file: 'process-2-confirm.jpg',
        alt: 'Smartphone with a blurred chat screen beside a coiled measuring tape and an open blank notebook with a brass pen on a wooden desk',
        slotLabel: '[PHOTO: confirming order details]',
      },
    },
    {
      number: 3,
      title: 'Manoj handcrafts it',
      description: 'Your memory, recreated thread by thread.',
      image: {
        file: 'process-3-making.jpg',
        alt: 'Close-up of a hand winding black thread around numbered metal pins on a circular portrait board outdoors',
        slotLabel: '[PHOTO: Manoj making thread art]',
      },
    },
    {
      number: 4,
      title: 'They open it. They feel it.',
      description: 'Packed with care.',
      badges: ['Free delivery all over India'],
      image: {
        file: 'process-4-gift.jpg',
        alt: 'Large flat round red wrapped gift parcel with a cream satin ribbon bow on a tiled Indian home doorstep with potted plants in morning sunlight',
        slotLabel: '[PHOTO: wrapped gift parcel]',
      },
    },
  ] satisfies ProcessStep[],
} as const;

export const REAL_THREAD_STRIP = {
  prefix: "Yes, it's",
  accent: 'real',
  suffix: 'thread.',
  subtitle: 'Thousands of crossings. Made by hand.',
  macroSrc: '/images/real-thread-macro.jpg',
  macroAlt:
    'Large close-up of thousands of real black threads stretched tightly across numbered metal pins forming a handmade portrait',
  image: {
    file: 'thread-closeup.jpg',
    alt: 'Real macro close-up of crossed black threads wound around steel pins with the thread_arts_manoj rim label',
    slotLabel: '[PHOTO: thread close-up]',
  } satisfies ImageAsset,
} as const;

export const REACTIONS = {
  id: 'reactions',
  headlineStart: 'The moment they',
  headlineAccent: 'see',
  headlineEnd: 'it.',
  moreLinkLabel: 'See more on Instagram →',
  reels: [
    {
      id: 'crying-woman',
      label: 'Watch reaction reel: Woman overcome with emotion opening her gift',
      url: 'https://www.instagram.com/thread_arts_manoj/reel/Dg_yOl-stVq/',
      video: '/videos/reactions/reel-1-crying-woman.mp4',
      featured: true,
      image: {
        file: 'reel-1-crying-woman.jpg',
        alt: 'Woman covering her mouth and nose emotionally in daylight after seeing her thread portrait gift',
        slotLabel: '[PHOTO: crying woman reaction reel]',
      },
    },
    {
      id: 'friends-park',
      label: 'Watch reaction reel: Two friends holding a large portrait in a park',
      url: 'https://www.instagram.com/thread_arts_manoj/reel/DVsK6XWEZE9/',
      video: '/videos/reactions/reel-2-friends-park.mp4',
      image: {
        file: 'reel-2-friends-park.jpg',
        alt: 'Two friends smiling and holding a large circular black thread portrait outdoors in a park',
        slotLabel: '[PHOTO: two friends in a park]',
      },
    },
    {
      id: 'couple-parcel',
      // Temporary replacement from snapgram.io_u7i39paa3qws.mp4 (reel Dhe05xXMkOw).
      // Original couple parcel frame (DgO8WDdMwRN) is saved in photo-review/candidates/reel-3-couple-parcel_A.jpg awaiting permission.
      label: 'Watch reaction reel: Woman unwrapping a red gift parcel outdoors',
      url: 'https://www.instagram.com/thread_arts_manoj/reel/Dhe05xXMkOw/',
      video: '/videos/reactions/reel-3-couple-parcel.mp4',
      image: {
        file: 'reel-3-couple-parcel.jpg',
        alt: 'Smiling woman peeling glossy red wrap off a flat thread portrait parcel outdoors',
        slotLabel: '[PHOTO: woman opening red parcel]',
      },
    },
    {
      id: 'cafe-table',
      label: 'Watch reaction reel: Portrait on a cafe table',
      url: 'https://www.instagram.com/thread_arts_manoj/reel/DhZt9iBMHy-/',
      video: '/videos/reactions/reel-4-cafe-table.mp4',
      image: {
        file: 'reel-4-cafe-table.jpg',
        alt: 'Finished circular black thread portrait standing upright on a cafe table in the evening',
        slotLabel: '[PHOTO: portrait on cafe table]',
      },
    },
    {
      id: 'handle-with-care',
      label: 'Watch reaction reel: Handle with care box',
      url: 'https://www.instagram.com/thread_arts_manoj/reel/DUcnsy9EQma/',
      video: '/videos/reactions/reel-5-handle-with-care.mp4',
      image: {
        file: 'reel-5-handle-with-care.jpg',
        alt: 'Smiling man holding a cardboard shipping box handwritten Handle with care',
        slotLabel: '[PHOTO: handle with care box]',
      },
    },
  ] satisfies ReelItem[],
} as const;

export const REVIEWS = {
  id: 'reviews',
  headlineStart: 'Loved, gifted,',
  headlineAccent: 'remembered.',
  items: [
    {
      id: 'rev-1',
      quote: '"[REAL CUSTOMER REVIEW]"',
      author: '[NAME] · [OCCASION]',
    },
    {
      id: 'rev-2',
      quote: '"[REAL CUSTOMER REVIEW]"',
      author: '[NAME] · [OCCASION]',
    },
    {
      id: 'rev-3',
      quote: '"[REAL CUSTOMER REVIEW]"',
      author: '[NAME] · [OCCASION]',
    },
  ] satisfies ReviewItem[],
} as const;

export const MEET_MANOJ = {
  headlineStart: 'Meet',
  headlineAccent: 'Manoj.',
  photoLabel: '[REAL PHOTO OF MANOJ]',
  // Waiting for Manoj's approval before launch
  story:
    'Every portrait I make is made purely by hand. No printing, just thread. I believe thread connects, and that is what I want each portrait to do: connect you with someone you love.',
  signature: 'Manoj',
  badge: 'Handmade by Manoj',
  image: {
    file: 'manoj-photo.jpg',
    alt: 'Manoj in his studio holding a handmade thread portrait',
    slotLabel: '[REAL PHOTO OF MANOJ]',
  } satisfies ImageAsset,
} as const;

export const SIZES = {
  id: 'sizes',
  headlineStart: 'Choose your',
  headlineAccent: 'portrait.',
  sizeLabel: '24 inch',
  advanceAmount: 500,
  note: 'Pay ₹500 in advance to confirm your order. Pay the rest in cash on delivery. No payment is taken on this website.',
  options: [
    {
      id: 'one-person',
      name: '1 Person',
      sizeLabel: '24 inch',
      price: '₹4,999',
      priceValue: 4999,
      regularPrice: '₹8,000',
      included: 'Handmade thread art, gift wrap, premium card & greeting card',
      delivery: 'Free home delivery all over India',
      payment: '₹500 advance, rest on delivery',
    },
    {
      id: 'couple',
      name: 'Couple',
      sizeLabel: '24 inch',
      price: '₹6,499',
      priceValue: 6499,
      included: 'Handmade thread art, gift wrap, premium card & greeting card',
      delivery: 'Free home delivery all over India',
      payment: '₹500 advance, rest on delivery',
      featured: true,
    },
    {
      id: 'three-plus',
      name: '3 or More People',
      sizeLabel: '24 inch',
      price: 'Ask for price',
      priceValue: null,
      included: 'Message us on WhatsApp for a custom quote',
      opensWhatsApp: true,
      whatsAppPrompt: "Hi Manoj! I'd like to ask for the price of a 24 inch handmade thread portrait for 3 or more people.",
    },
  ] satisfies SizeOption[],
} as const;

export const ORDER_FORM = {
  id: 'order',
  headlineStart: 'Order your',
  headlineAccent: 'memory.',
  // Tomorrow onwards; Manoj confirms exact date availability on WhatsApp
  minimumDaysNeeded: 1,
  previewNote: 'Preview only. Your final piece is made by hand.',
  priceNote: 'No payment is taken on this website. Manoj will confirm everything on WhatsApp.',
  attachPhotoNote: 'Please attach your photo in the chat.',
  step1: {
    label: 'Step 1 of 3',
    heading: 'Your photo',
    slotLabel: 'Your photo will appear here',
    uploadButton: 'Choose your photo',
    changeButton: 'Change photo',
    removeButton: 'Remove photo',
    optionalNote: 'Optional — you can also send your photo directly in WhatsApp.',
    acceptedTypesNote: 'JPG, PNG, WebP or HEIC.',
    privacyNote: 'Your photo stays on your device. It is never uploaded to any server.',
    invalidTypeError: 'Please choose a JPG, PNG, WebP, or HEIC photo.',
    previewUnavailableNote:
      "Your device couldn't preview this photo format, but you can still continue and attach it in WhatsApp.",
    largePhotoNote:
      'Large photo selected. Preview stays on your device — you can continue even if it loads slowly.',
    continueButton: 'Continue',
  },
  step2: {
    label: 'Step 2 of 3',
    heading: 'Order details',
    changePhoto: 'Change photo',
    addPhoto: 'Add photo',
    slotLabel: '[PHOTO: thread preview]',
    noPhotoLabel: 'No photo added yet',
    occasionLabel: 'Occasion',
    occasionRequiredError: 'Please choose an occasion so Manoj knows the vibe.',
    occasions: [
      'For Your Partner',
      'Anniversary',
      'Birthday',
      'Wedding Portrait',
      'Long-Distance Love',
      'A Memory to Keep',
      'Other',
    ],
    sizeLabel: 'Portrait (24 inch)',
    sizeRequiredError: 'Please choose a portrait option to continue.',
    sizes: ['1 Person', 'Couple', '3 or More People'],
    dateLabel: 'Preferred date',
    dateHelperNote: 'Manoj will confirm if this date is possible.',
    urgentHelperNote: 'Need it sooner? Message us. Urgent orders have a small extra charge.',
    optionalTag: '(optional)',
    pastDateError: 'Please pick a future date.',
    messageLabel: 'Gift message',
    messageMaxLength: 200,
    messagePlaceholder: 'Write a note to tuck inside...',
    giftCardScript: 'For You',
    backButton: 'Back',
    continueButton: 'Continue',
  },
  step3: {
    label: 'Step 3 of 3',
    heading: 'Finish your order',
    nameLabel: 'Your name',
    namePlaceholder: 'Enter your name',
    nameRequiredError: 'Please enter your name.',
    cityLabel: 'Your city',
    cityPlaceholder: 'Enter your city',
    cityRequiredError: 'Please enter your city.',
    summaryEyebrow: 'ORDER SUMMARY',
    summaryEmptyOccasion: 'Choose occasion',
    summaryEmptySize: 'Choose portrait',
    summarySlotLabel: '[PHOTO: preview]',
    summaryNoPhoto: 'Attach in chat',
    summaryRows: {
      occasion: { label: 'Occasion' },
      size: { label: 'Portrait' },
      price: { label: 'Price' },
      advance: { label: 'Advance (paid after Manoj confirms on WhatsApp)' },
      balance: { label: 'Pay on delivery' },
      customPrice: { label: 'Price confirmed on WhatsApp' },
      date: { label: 'Preferred date' },
      message: { label: 'Gift message' },
    },
    submitButton: 'Send my order on WhatsApp',
    backButton: 'Back',
    confirmHeading: 'Ready to send on WhatsApp',
    confirmBody: 'Please attach your photo in the chat.',
    openWhatsAppButton: 'Open WhatsApp',
    copyButton: 'Copy order details',
    copiedButton: 'Copied!',
    copyErrorNote: "Couldn't copy automatically. Please select the text below and copy it.",
    editButton: 'Edit details',
  },
  whatsappTemplate: {
    greeting: "Hi Manoj! I'd like to order a handmade thread portrait.",
    detailsHeading: '*Order details*',
    occasionPrefix: 'Occasion:',
    sizePrefix: 'Portrait:',
    datePrefix: 'Preferred date:',
    messagePrefix: 'Gift message:',
    fromHeading: '*From*',
    namePrefix: 'Name:',
    cityPrefix: 'City:',
    closing: "I'll attach my photo here. Please confirm the details and delivery date.",
    closingCustom: "I'll attach my photo here. Please tell me the price and delivery date.",
  },
} as const;

export const FAQ = {
  id: 'faq',
  headlineStart: 'Questions,',
  headlineAccent: 'answered.',
  items: [
    {
      id: 'cost',
      question: 'How much does it cost?',
      answer:
        'A 24 inch portrait is ₹4,999 for one person and ₹6,499 for a couple. For 3 or more people, message us on WhatsApp.',
      defaultOpen: true,
    },
    {
      id: 'included',
      question: 'What is included?',
      answer: 'Your handmade thread art, gift wrap, a premium card and a greeting card.',
    },
    {
      id: 'look-like-photos',
      question: 'Will it look like the photos?',
      answer: 'Yes. It arrives with the round white border you see in our photos and reels.',
    },
    {
      id: 'real-thread',
      question: 'Real thread or printed?',
      answer: 'Real thread. Manoj makes every portrait by hand, one thread at a time.',
    },
    {
      id: 'best-photo',
      question: 'What photo works best?',
      answer: 'A clear, well-lit photo with the faces visible.',
    },
    {
      id: 'delivery-time',
      question: 'How long does it take?',
      answer: 'Tell us the date you need it, and Manoj will confirm on WhatsApp before you pay.',
    },
    {
      id: 'shipping',
      question: 'Where do you deliver?',
      answer: 'We deliver all over India, and home delivery is free. Urgent orders have a small extra charge.',
    },
    {
      id: 'payment',
      question: 'How do I pay?',
      answer: 'Pay ₹500 in advance to confirm your order. Pay the rest in cash on delivery.',
    },
    {
      id: 'damaged',
      question: 'What if it arrives damaged?',
      answer: 'We will make a new portrait and send it to you.',
    },
    {
      id: 'gift-message',
      question: 'Can I add a gift message?',
      answer: 'Yes. Write it in the order form.',
    },
  ] satisfies FaqItem[],
} as const;

export const FINAL_CLOSE = {
  headlineStart: 'Some gifts are opened. This one is',
  headlineAccent: 'felt.',
  body: 'DM to order your memory.',
  primaryCta: 'Order on WhatsApp',
  secondaryCta: 'Follow @thread_arts_manoj',
} as const;

export const FOOTER = {
  tagline: 'Every picture holds a story.',
  testVersionLabel: 'Test version',
  links: [
    { label: 'Instagram', href: SITE.instagramUrl, external: true },
    { label: 'WhatsApp', href: SITE.whatsappOrderUrl, external: true },
    { label: 'FAQ', href: '#faq', external: false },
    { label: 'Order', href: '#order', external: false },
  ],
  credit: 'Handmade by Manoj',
} as const;

export const BOTTOM_BAR = {
  ariaLabel: 'Quick actions',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  order: 'Order',
} as const;
