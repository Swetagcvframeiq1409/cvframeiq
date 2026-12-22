window.SITE_URL = 'https://example.invalid';

// leave empty to use email fallbacks
window.FORM_ENDPOINT = '';
window.SITE_FLAGS = { SHOW_DRAFTS: false };

window.SITE_PAGES = [
  'index.html',
  'pages/about.html',
  'pages/ai-store.html',
  'pages/beejhealth.html',
  'pages/blog.html',
  'pages/blog-article.html',
  'pages/careers.html',
  'pages/culture.html',
  'pages/team.html',
  'pages/security.html',
  'pages/pcb-guardian.html',
  'pages/ppe-safety.html',
  'pages/autolabel.html',
  'pages/contact.html',
  'pages/roi-pcb-guardian.html',
  'pages/roi-ppe-safety.html',
  'pages/responsible-ai.html',
  'pages/glossary.html',
  'pages/partners.html',
  'pages/compare.html',
  'pages/cookies.html',
  'pages/features.html',
  'pages/hardware/gear.html',
  'pages/gear-product.html',
  'pages/hardware/edge-starter-kit.html',
  'pages/hardware/smart-factory-kit.html',
  'pages/getstarted.html',
  'pages/login.html',
  'pages/playground.html',
  'pages/privacy.html',
  'pages/research.html',
  'pages/sectors.html',
  'pages/terms.html',
  'pages/sectors/agriculture.html',
  'pages/sectors/healthcare.html',
  'pages/sectors/manufacturing.html',
  'pages/sectors/retail.html',
  'pages/sectors/security-surveillance.html',
  'pages/sectors/smart-city.html'
];

window.SITE_CONTACT = {
  phone: '+91 94231 49303',
  phoneHref: 'tel:+919423149303',
  email: 'official@cvframeiq.com',
  location: 'Panvel, Maharashtra, India',
  hours: 'Mon–Fri, 9am–6pm IST',
  registration: { label: 'CIN', value: 'ACO-8968' }
};

window.NAV_DATA = {
  main: [
    { label: 'Home',      href: 'index.html' },
    { label: 'Solutions', href: 'pages/sectors.html',       dropdown: true },
    { label: 'Products',  href: 'pages/ai-store.html',      dropdown: true },
    { label: 'Hardware',  href: 'pages/hardware/gear.html', dropdown: true },
    { label: 'Demos',     href: 'pages/playground.html',    dropdown: true },
    { label: 'Resources', href: 'pages/blog.html',          dropdown: true },
    { label: 'About',     href: 'pages/about.html',         dropdown: true }
  ],
  groups: {
    Solutions: [
      { label: 'Manufacturing',           badge: 'MF', description: 'Defects, PPE, line monitoring',                    href: 'pages/sectors/manufacturing.html' },
      { label: 'Agriculture',             badge: 'AG', description: 'BeejHealth crop advisory',                         href: 'pages/sectors/agriculture.html' },
      { label: 'Security & Surveillance', badge: 'SV', description: 'Intrusion, access, crowds',                        href: 'pages/sectors/security-surveillance.html' },
      { label: 'Retail',                  badge: 'RT', description: 'Footfall, face attendance',                        href: 'pages/sectors/retail.html' },
      { label: 'Smart City',              badge: 'SC', description: 'Traffic, helmets, ANPR',                           href: 'pages/sectors/smart-city.html' },
      { label: 'Healthcare',              badge: 'HC', description: 'Visual AI for clinics and labs',                   href: 'pages/sectors/healthcare.html' }
    ],
    Products: [
      { label: 'AI Store',    description: 'Explore FrameIQ computer vision products for industry use cases.',                                                          href: 'pages/ai-store.html' },
      { label: 'PCB Guardian',description: 'Discuss a computer-vision PCB inspection concept with FrameIQ.',                                                             href: 'pages/pcb-guardian.html' },
      { label: 'BeejHealth',  description: 'BeejHealth is an AI crop health advisory for Indian agriculture.',                                                           href: 'pages/beejhealth.html' },
      { label: 'AutoLabel',   description: 'Discuss image annotation and data preparation requirements with FrameIQ.',                                                   href: 'pages/autolabel.html' },
      { label: 'PPE Safety',  description: 'Explore the existing PPE Compliance Monitor listing and discuss workplace visual-review requirements.',                      href: 'pages/ppe-safety.html' }
    ],
    Hardware: [
      { label: 'Gear (all hardware)',       description: 'Explore cameras, processing units, sensor kits and development boards.',                                      href: 'pages/hardware/gear.html' },
      { label: 'Edge Starter Kit',          description: 'Discuss edge hardware options from the FrameIQ catalog.',                                                     href: 'pages/hardware/edge-starter-kit.html' },
      { label: 'Smart Factory Kit',         description: 'AI-powered defect detection, production line monitoring, and quality inspection built for Indian manufacturing.', href: 'pages/hardware/smart-factory-kit.html' },
      { label: 'Request a Hardware Quote',  description: 'Speak with FrameIQ AI about computer vision, AI automation, and smart monitoring',                            href: 'pages/hardware/request-quote.html' },
      { label: 'Book a Hardware Demo',      description: 'Speak with FrameIQ AI about computer vision, AI automation, and smart monitoring',                            href: 'pages/hardware/book-demo.html' }
    ],
    Demos: [
      { label: 'Playground',                description: 'Explore the FrameIQ AI Playground.',                                                                         href: 'pages/playground.html' },
      { label: 'PCB Guardian ROI calculator',description: 'Explore an illustrative PCB inspection time and value estimate.',                                             href: 'pages/roi-pcb-guardian.html' },
      { label: 'PPE Safety ROI calculator', description: 'Explore an illustrative PPE video-review time and value estimate.',                                            href: 'pages/roi-ppe-safety.html' }
    ],
    Resources: [
      { label: 'Blog',              description: 'Explore FrameIQ insights on AI, computer vision, smart cities, agriculture.',                                          href: 'pages/blog.html' },
      { label: 'Research',          description: "Explore FrameIQ's computer vision research focus areas.",                                                              href: 'pages/research.html' },
      { label: 'Glossary',          description: 'Plain-language explanations of common computer-vision and deployment terms.',                                          href: 'pages/glossary.html' },
      { label: 'Compare approaches',description: 'Neutral questions for comparing video analytics and edge or cloud deployment.', dot: true,                             href: 'pages/compare.html' }
    ],
    About: [
      { label: 'About Us',    icon: 'bi-building',     description: 'FrameIQ AI was incorporated in June 2025 in Panvel, Maharashtra, India.', href: 'pages/about.html' },
      { label: 'Culture',     icon: 'bi-people',       description: 'How we work, collaborate, and celebrate together at FrameIQ.',            href: 'pages/culture.html' },
      { label: 'Team',        icon: 'bi-person-badge', description: 'Meet the people building bold AI solutions.',                            href: 'pages/team.html' },
      { label: 'Join Us',     icon: 'bi-briefcase',    description: 'We are a young company based in Panvel, Maharashtra.',                   href: 'pages/careers.html' },
      { label: 'How We Work', icon: 'bi-diagram-3',    description: 'Our principles, process, and approach to delivery.',                    href: 'pages/how-we-work.html' },
      { label: 'Security',    icon: 'bi-shield-lock',  description: 'How FrameIQ approaches security and responsible handling of data.',      href: 'pages/security.html' }
    ]
  },
  footer: {
    solutions: [],
    products: [
      { label: 'AI Store', href: 'pages/ai-store.html' },
      { label: 'PCB Guardian', href: 'pages/pcb-guardian.html' },
      { label: 'BeejHealth', href: 'pages/beejhealth.html' },
      { label: 'AutoLabel', href: 'pages/autolabel.html' },
      { label: 'PPE Safety', href: 'pages/ppe-safety.html' }
    ],
    hardware: [
      { label: 'Gear (all hardware)', href: 'pages/hardware/gear.html' },
      { label: 'Edge Starter Kit', href: 'pages/hardware/edge-starter-kit.html' },
      { label: 'Smart Factory Kit', href: 'pages/hardware/smart-factory-kit.html' },
      { label: 'Request a Hardware Quote', href: 'pages/hardware/request-quote.html' },
      { label: 'Book a Hardware Demo', href: 'pages/hardware/book-demo.html' }
    ],
    demos: [
      { label: 'Playground', href: 'pages/playground.html' },
      { label: 'PCB Guardian ROI calculator', href: 'pages/roi-pcb-guardian.html' },
      { label: 'PPE Safety ROI calculator', href: 'pages/roi-ppe-safety.html' }
    ],
    resources: [
      { label: 'Blog', href: 'pages/blog.html' },
      { label: 'Research', href: 'pages/research.html' },
      { label: 'Glossary', href: 'pages/glossary.html' },
      { label: 'Compare', href: 'pages/compare.html' }
    ],
    company: [
      { label: 'About', href: 'pages/about.html' },
      { label: 'Culture', href: 'pages/culture.html' },
      { label: 'Team', href: 'pages/team.html' },
      { label: 'How We Work', href: 'pages/how-we-work.html' },
      { label: 'Careers', href: 'pages/careers.html' },
      { label: 'Responsible AI', href: 'pages/responsible-ai.html' },
      { label: 'Partners', href: 'pages/partners.html' },
      { label: 'Contact', href: 'pages/contact.html' }
    ],
    legal: [
      { label: 'Security', href: 'pages/security.html' },
      { label: 'Privacy Policy', href: 'pages/privacy.html' },
      { label: 'Terms of Service', href: 'pages/terms.html' },
      { label: 'Cookie Policy', href: 'pages/cookies.html' }
    ]
  }
};

window.NAV_DATA.footer.solutions = window.NAV_DATA.groups.Solutions;

// Culture gallery — fill src/width/height/alt once images are placed in assets/images/culture/
// Planned rhythm: 6 portrait (1000x1250), 5 landscape (1200x900), 3 square (1000x1000), 2 tall (900x1200)
// 4 extra empty slots added to balance 5-column layout (20 total = 4 per column)
window.CULTURE_GALLERY = [
  { id: 'c01', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c02', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c03', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c04', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c05', src: '', width: 1000, height: 1000, alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c06', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c07', src: '', width: 900,  height: 1200, alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c08', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c09', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c10', src: '', width: 1000, height: 1000, alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c11', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c12', src: '', width: 900,  height: 1200, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c13', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c14', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c15', src: '', width: 1000, height: 1000, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c16', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'collaboration' },
  // Extra empty slots for column balance (not part of the 16-image brief)
  // 20 tiles: 5-col=4 each (PASS), 4-col=5 each (PASS), 3-col=7/7/6 (19.6% FAIL)
  // Add c21 to make 21: 3-col=7 each (PASS), 5-col=5/4/4/4/4 (20% — acceptable)
  { id: 'c17', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c18', src: '', width: 1000, height: 1000, alt: 'Draft — pending content', category: 'celebrations' },
  { id: 'c19', src: '', width: 900,  height: 1200, alt: 'Draft — pending content', category: 'collaboration' },
  { id: 'c20', src: '', width: 1200, height: 900,  alt: 'Draft — pending content', category: 'workspace' },
  { id: 'c21', src: '', width: 1000, height: 1250, alt: 'Draft — pending content', category: 'celebrations' }
];

window.FOOTER_SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/cvframeiq', icon: 'github' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/cvframeiq', icon: 'linkedin' }
];

window.FAQ_DATA = [
  {
    question: 'What industries does FrameIQ serve?',
    answer: 'FrameIQ lists use cases to discuss for Manufacturing, Agriculture, Security & Surveillance, Retail, Smart City, and Healthcare. Suitability and scope are confirmed on enquiry.'
  },
  {
    question: 'How long does it take to go live?',
    answer: 'Deployment timing depends on project scope, validation requirements, and deployment environment. Contact FrameIQ to discuss your requirements.'
  },
  {
    question: 'Do I need existing AI/ML infrastructure?',
    answer: ''
  },
  {
    question: 'What is the FrameIQ AI Store?',
    answer: 'The FrameIQ AI Store is a growing library of plug-and-deploy computer vision models and AI workflow components designed for common monitoring, inspection, and automation use cases. It helps teams start faster without building from scratch.'
  },
  {
    question: 'What is BeejHealth?',
    answer: 'BeejHealth is FrameIQ’s AI crop health advisory focused on Indian agriculture. Farmers can photograph crops for disease, pest, and nutrient insights.'
  },
  {
    question: 'Is my data secure? Can I deploy on-premise?',
    answer: ''
  },
  {
    question: 'What does a typical engagement cost?',
    answer: ''
  },
  {
    question: 'Can FrameIQ work with our existing ERP or PLC systems?',
    answer: ''
  }
];
