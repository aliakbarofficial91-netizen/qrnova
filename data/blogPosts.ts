export type BlogCategory =
  | 'QR Code Guides'
  | 'Business QR Codes'
  | 'Marketing'
  | 'Technology'
  | 'Tutorials';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  link?: {label: string; to: string};
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  category: BlogCategory;
  publishedDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  sections: BlogSection[];
  relatedSlugs: string[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'QR Code Guides',
  'Business QR Codes',
  'Marketing',
  'Technology',
  'Tutorials',
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'what-is-a-qr-code-and-how-does-it-work',
    title: 'What Is a QR Code and How Does It Work?',
    seoTitle: 'What Is a QR Code and How Does It Work? | QRNOVA Guide',
    metaDescription:
      'Learn how QR codes store data in two dimensions, why finder patterns and error correction keep them scannable, and where they are used today.',
    excerpt:
      'A clear explanation of finder patterns, data modules, error correction levels, and how smartphone cameras decode QR codes in milliseconds.',
    category: 'Technology',
    publishedDate: 'December 12, 2026',
    readTime: '5 min read',
    image: '/src/assets/images/blog_qr_basics_1798700447316.jpg',
    imageAlt: 'Minimalist white geometric matrix card beside a smartphone on a gray desk',
    relatedSlugs: ['static-vs-dynamic-qr-codes', 'how-to-create-a-free-qr-code-online'],
    sections: [
      {
        heading: 'From one-dimensional barcodes to two-dimensional grids',
        paragraphs: [
          'A QR code—short for Quick Response code—is a two-dimensional matrix barcode first developed in 1994 for tracking automotive parts in manufacturing. Unlike a standard linear barcode that encodes data only from left to right, a QR code stores information both horizontally and vertically.',
          'Because it uses two axes, a single compact square can hold URLs, contact cards, Wi-Fi credentials, calendar invites, or thousands of plain-text characters while remaining easy for any modern smartphone camera to read.',
        ],
      },
      {
        heading: 'Key parts inside every QR code',
        paragraphs: [
          'When you scan a code, your camera does not read every dot randomly. It locates a predictable visual geometry built into the symbol:',
        ],
        list: [
          'Finder patterns: The three large squares in the top-left, top-right, and bottom-left corners tell the scanner where the code begins, ends, and how it is rotated.',
          'Alignment and timing patterns: Smaller squares and alternating dot rows help the decoder correct perspective distortion when a phone scans at an angle.',
          'Quiet zone: The blank margin surrounding the code separates the pattern from nearby text, photos, or table surfaces.',
          'Data and error correction modules: The remaining grid holds both your encoded payload and Reed-Solomon redundancy data.',
        ],
      },
      {
        heading: 'How error correction keeps customized codes readable',
        paragraphs: [
          'QR codes support four error correction levels: L (up to 7% recovery), M (15%), Q (25%), and H (30%). Higher levels add more dots to the grid, which lets a code stay readable even if part of the center is covered by a brand logo or slightly scuffed on a printed poster.',
          'When adding a logo inside a QR code, selecting Q or H ensures the camera can reconstruct the covered modules reliably.',
        ],
        link: {label: 'Try the QR Code Generator', to: '/generator'},
      },
      {
        heading: 'How to verify a QR code before printing',
        paragraphs: [
          'Before sending signage or packaging to print, test the exported file with at least two devices under normal indoor lighting. Keep strong contrast between dark foreground modules and a light background, and avoid shrinking a dense code smaller than about 2 centimeters square on printed material.',
        ],
        link: {label: 'Test your image in the QR Scanner', to: '/scanner'},
      },
    ],
  },
  {
    slug: 'how-to-create-a-free-qr-code-online',
    title: 'How to Create a Free QR Code Online',
    seoTitle: 'How to Create a Free QR Code Online – Step-by-Step | QRNOVA',
    metaDescription:
      'Step-by-step tutorial on creating, customizing, testing, and downloading high-resolution PNG, SVG, JPG, WebP, or PDF QR codes directly in your browser.',
    excerpt:
      'A practical walkthrough covering content selection, contrast rules, logo sizing, error correction, and choosing the right download format.',
    category: 'Tutorials',
    publishedDate: 'December 15, 2026',
    readTime: '4 min read',
    image: '/src/assets/images/blog_create_qr_1798700447078.jpg',
    imageAlt: 'Bright minimalist workspace showing laptop with geometric indigo grid blocks and color swatches',
    relatedSlugs: ['how-to-create-a-wifi-qr-code', 'what-is-a-qr-code-and-how-does-it-work'],
    sections: [
      {
        heading: 'Step 1: Choose the right QR code type',
        paragraphs: [
          'Start by matching the code type to the action you want people to take. Use Website URL for landing pages, vCard for networking cards, Wi-Fi for guest networks, Email or WhatsApp for quick inquiries, and Calendar Event for registrations or workshops.',
          'Choosing a structured type lets mobile operating systems trigger the right native app automatically after scanning.',
        ],
        link: {label: 'Open the full QR Code Generator', to: '/generator'},
      },
      {
        heading: 'Step 2: Customize colors without sacrificing scannability',
        paragraphs: [
          'Brand colors and subtle gradients make printed QR codes feel intentional rather than pasted on. The single most important visual rule is contrast: always keep the foreground dots noticeably darker than the background.',
        ],
        list: [
          'Avoid inverting colors (light dots on a dark background) unless you test extensively, because some older scanners expect dark-on-light contrast.',
          'Keep a quiet zone around the perimeter so surrounding layouts never touch the finder squares.',
          'When uploading a centered logo, keep it crisp and raise error correction to Q or H.',
        ],
      },
      {
        heading: 'Step 3: Pick the right export format',
        paragraphs: [
          'Different projects call for different file types. For websites, slides, and messaging apps, PNG or WebP produces sharp, lightweight output. For commercial print, packaging, or large banners, download SVG or PDF so the edges stay vector-sharp at any scale.',
        ],
      },
      {
        heading: 'Step 4: Generate in batches when you need dozens of codes',
        paragraphs: [
          'If you need unique codes for event badges, inventory labels, or retail shelves, avoid creating them one by one. Prepare a spreadsheet saved as CSV and import it into the bulk generator to download a single organized ZIP archive.',
        ],
        link: {label: 'Open the Bulk QR Generator', to: '/bulk'},
      },
    ],
  },
  {
    slug: 'how-businesses-can-use-qr-codes',
    title: 'How Businesses Can Use QR Codes',
    seoTitle: 'How Businesses Can Use QR Codes Effectively | QRNOVA',
    metaDescription:
      'Practical ways cafes, retailers, offices, and service teams use QR codes for menus, manuals, contact sharing, events, and print campaigns.',
    excerpt:
      'Real-world operational and marketing workflows where QR codes remove friction for both customers and staff.',
    category: 'Business QR Codes',
    publishedDate: 'December 18, 2026',
    readTime: '6 min read',
    image: '/src/assets/images/blog_business_qr_1798700447733.jpg',
    imageAlt: 'Minimalist cafe counter with a brushed aluminum tabletop stand and white latte cup',
    relatedSlugs: ['how-to-create-a-wifi-qr-code', 'static-vs-dynamic-qr-codes'],
    sections: [
      {
        heading: 'Replace repetitive typing with one quick scan',
        paragraphs: [
          'Every time a customer has to type a long web address, copy an email, or ask for a Wi-Fi password, there is a chance they abandon the task. Placed at natural decision points, QR codes turn physical touchpoints—counters, receipts, flyers, badges, and product boxes—into direct digital actions.',
        ],
      },
      {
        heading: 'High-value use cases across industries',
        paragraphs: [
          'Below are practical deployments that require zero custom apps or paid subscriptions:',
        ],
        list: [
          'Hospitality and cafes: Digital menus, allergen guides, table feedback forms, and instant guest Wi-Fi access.',
          'Retail and packaging: Care instructions, sizing charts, assembly videos, and warranty registration links.',
          'Professional services: vCard QR codes on printed business cards and email signatures so contacts save accurately.',
          'Events and venues: Calendar invite codes on posters, booth signage, and printable badge sheets.',
          'Internal operations: Equipment checklists, safety sheets, and asset tags produced in bulk from CSV lists.',
        ],
      },
      {
        heading: 'Design tips for physical placement',
        paragraphs: [
          'Always include a concise call-to-action line beneath a printed code—such as "Scan for menu" or "Scan to join guest Wi-Fi"—so visitors know what happens before opening their camera. Match the physical print size to the expected scanning distance using a simple 10:1 guideline: a code scanned from 1 meter away should be roughly 10 centimeters wide.',
        ],
        link: {label: 'Create printable multi-QR sheets', to: '/tools'},
      },
      {
        heading: 'Respecting customer trust and privacy',
        paragraphs: [
          'Link QR codes directly to clean, readable HTTPS URLs rather than confusing redirects, and print the short domain underneath whenever possible. Clear labeling reassures cautious users that the destination is legitimate.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-create-a-wifi-qr-code',
    title: 'How to Create a Wi-Fi QR Code',
    seoTitle: 'How to Create a Wi-Fi QR Code for Guests | QRNOVA',
    metaDescription:
      'Create a scannable Wi-Fi QR code in seconds so visitors can join your network automatically without typing long passwords.',
    excerpt:
      'A quick guide to WPA/WPA2, WEP, and open networks, hidden SSIDs, and printing clean guest Wi-Fi cards for homes, offices, and rentals.',
    category: 'QR Code Guides',
    publishedDate: 'December 21, 2026',
    readTime: '4 min read',
    image: '/src/assets/images/blog_wifi_qr_1798700448355.jpg',
    imageAlt: 'Boutique office reception desk with a framed signage card beside a tablet',
    relatedSlugs: ['how-to-create-a-free-qr-code-online', 'how-businesses-can-use-qr-codes'],
    sections: [
      {
        heading: 'Why share Wi-Fi with a QR code?',
        paragraphs: [
          'Strong Wi-Fi passwords mix uppercase letters, symbols, and numbers—great for security, inconvenient to read aloud. A Wi-Fi QR code encodes your network name, security type, and password directly inside the symbol so iPhone and Android cameras prompt guests to connect with a single tap.',
        ],
      },
      {
        heading: 'Details you need before generating',
        paragraphs: [
          'Gather these exact values from your router label or settings page:',
        ],
        list: [
          'Network name (SSID): Case-sensitive, including any spaces or hyphens.',
          'Security type: Most modern routers use WPA/WPA2/WPA3 (choose WPA). Older routers may use WEP, and open hotspots use No Password.',
          'Password: Enter it carefully with exact capitalization.',
          'Hidden network status: Check the hidden box only if your router does not broadcast its SSID publicly.',
        ],
        link: {label: 'Create a Wi-Fi QR code now', to: '/generator?type=wifi'},
      },
      {
        heading: 'Printing clean Wi-Fi signage',
        paragraphs: [
          'Export your finished code as SVG or a high-resolution PNG and pair it with the network name in plain text underneath. That way guests with older devices can still verify which network they are joining. Because QRNOVA encodes Wi-Fi credentials solely inside your browser, your network password is never sent to any external server.',
        ],
        link: {label: 'Format a print sheet in QR Tools', to: '/tools'},
      },
    ],
  },
  {
    slug: 'static-vs-dynamic-qr-codes',
    title: "Static vs Dynamic QR Codes: What's the Difference?",
    seoTitle: "Static vs Dynamic QR Codes: What's the Difference? | QRNOVA",
    metaDescription:
      'Compare static and dynamic QR codes on permanence, privacy, cost, scan reliability, and print flexibility so you pick the best option for your project.',
    excerpt:
      'Understand when permanent static QR codes are the strongest choice and when a redirect-based dynamic code makes sense.',
    category: 'Marketing',
    publishedDate: 'December 26, 2026',
    readTime: '5 min read',
    image: '/src/assets/images/blog_static_dynamic_1798700448323.jpg',
    imageAlt: 'Isometric render comparing a solid engraved slate-blue cube and a translucent indigo prism',
    relatedSlugs: ['what-is-a-qr-code-and-how-does-it-work', 'how-businesses-can-use-qr-codes'],
    sections: [
      {
        heading: 'What is a static QR code?',
        paragraphs: [
          'A static QR code embeds the final destination—such as a website URL, Wi-Fi login, phone number, or vCard—directly inside the pattern itself. Once generated, the code belongs completely to you and never relies on a third-party redirect server to keep working.',
          'Static codes do not expire, require no ongoing subscription, and continue working offline for non-URL payloads like plain text, Wi-Fi, or contact details.',
        ],
      },
      {
        heading: 'What is a dynamic QR code?',
        paragraphs: [
          'A dynamic QR code encodes a short redirect URL managed by a hosting service. When scanned, the service forwards the visitor to the current target page, which means the operator can change the destination URL later or count how many scans passed through the redirect.',
          'The trade-off is dependency: if the redirect service stops operating, changes pricing, or suspends the short link, every printed copy stops working.',
        ],
      },
      {
        heading: 'Which type should you choose?',
        paragraphs: [
          'Match the format to how long the printed piece needs to survive:',
        ],
        list: [
          'Choose static QR codes for Wi-Fi cards, vCards, product packaging, books, signage, manuals, and any link hosted on a domain you control.',
          'Use a clean URL on your own domain (for example, yoursite.com/menu) inside a static QR code to get permanent reliability while still controlling where that page points.',
          'Reserve third-party dynamic codes for short-lived campaigns where you specifically require third-party link analytics and accept the vendor dependency.',
        ],
        link: {label: 'Create permanent static QR codes', to: '/generator'},
      },
      {
        heading: 'The best of both worlds without lock-in',
        paragraphs: [
          'Every QR code generated on QRNOVA is static by design—fast, private, free, and permanent. If you want editable destinations for marketing printouts, simply point your static QR code to a page on your own website and redirect that page whenever your campaign updates.',
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
