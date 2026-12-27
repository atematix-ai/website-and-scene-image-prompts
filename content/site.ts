// Every word and every fact on the site lives in this file.
// Company details below are TEMPORARY placeholders until the real ones arrive.

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const company = {
  email: "hello@nawwa.example",
  whatsapp: { display: "+20 100 000 0000", number: "201000000000" },
  url: "https://nawwa.example",
  socials: [
    { name: "Instagram", href: "#" },
    { name: "LinkedIn", href: "#" },
    { name: "Behance", href: "#" },
    { name: "YouTube", href: "#" },
  ],
} as const;

export type SceneId =
  | "hero"
  | "passage"
  | "websites"
  | "apps"
  | "process"
  | "start"
  | "contact";

export const sceneOrder: SceneId[] = [
  "hero",
  "passage",
  "websites",
  "apps",
  "process",
  "start",
  "contact",
];

/* ---------- App screens: small, original, made of plain data ---------- */

export type Screen =
  | { kind: "list"; title: string; items: { a: string; b: string; tag?: string }[] }
  | { kind: "slots"; title: string; who: string; day: string; slots: string[]; picked: number; action: string }
  | { kind: "queue"; title: string; number: string; ahead: string; note: string }
  | { kind: "map"; title: string; eta: string; who: string }
  | { kind: "done"; title: string; big: string; note: string; action: string }
  | { kind: "calendar"; title: string; month: string; days: string[]; marked: number[]; today: number }
  | { kind: "lesson"; title: string; subject: string; when: string; teacher: string; action: string };

export type Project = {
  slug: string;
  name: string;
  type: string;
  line: string;
};

export type WebProject = Project & { plate: "web-city-1" | "web-city-2" | "web-city-3" };
export type AppProject = Project & { screens: { label: string; screen: Screen }[] };

export type Step = {
  name: string;
  weDo: string;
  youApprove: string;
  weNeed: string;
};

/* ---------- Copy ---------- */

const en = {
  meta: {
    title: "Nawwa Studio | Websites and apps from Alexandria",
    description:
      "Nawwa Studio designs and builds websites and mobile and web apps, end to end, from Alexandria.",
  },
  company: {
    name: "Nawwa Studio",
    wordmark: "Nawwa",
    city: "Alexandria, Egypt",
    cityShort: "Alexandria",
    tagline: "Calm work for deep water.",
    guide: "Noury",
  },
  ui: {
    skip: "Skip to content",
    start: "Start a project",
    menu: "Menu",
    close: "Close",
    sound: "Sound",
    soundOn: "Sound on",
    soundOff: "Sound off",
    langSwitch: "العربية",
    langCode: "AR",
    concept: "Concept project",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    pauseMotion: "Pause motion",
    playMotion: "Play motion",
    whatsapp: "WhatsApp",
    email: "Email",
    backToTop: "Back to top",
    sceneLabel: "Scene",
    of: "of",
  },
  threshold: {
    loading: "Loading the night",
    withSound: "Enter with sound",
    quietly: "Enter quietly",
    note: "You can change this later in the header.",
  },
  scenes: {
    hero: "Midnight",
    passage: "Passage",
    websites: "The city under the tide",
    apps: "The lens room",
    process: "Five locks",
    start: "The signal desk",
    contact: "First dawn",
  } satisfies Record<SceneId, string>,
  hero: {
    title: "Websites and apps. Built like worlds.",
    text: "Nawwa Studio is a studio in Alexandria. We design and build both, end to end.",
    primary: "See the work",
    secondary: "Start a project",
    hints: { water: "Touch the water", ring: "Hold the Ring" },
    ringHelp: "Press and hold to spread the Ring's glass panes in the air. Let go to bring them back.",
  },
  passage: {
    title: "Everything starts below the surface.",
  },
  websites: {
    eyebrow: "Websites",
    title: "Every site is a place.",
    text: "Three of ours are under this water.",
    lower: "Lower the tide",
    raise: "Raise the tide",
    selector: "Choose a website",
    caseStudy: "View case study",
    how: "How we build websites",
    projects: [
      {
        slug: "bonn-house",
        plate: "web-city-1",
        name: "Bonn House",
        type: "Online store for a coffee roaster",
        line: "Beans by roast date, brewing notes, and a subscription you can pause.",
      },
      {
        slug: "moftah-homes",
        plate: "web-city-2",
        name: "Moftah Homes",
        type: "Property website with a live unit finder",
        line: "Pick a floor, see which flats are free, book a viewing.",
      },
      {
        slug: "korsi",
        plate: "web-city-3",
        name: "Korsi",
        type: "Furniture catalogue with a 3D viewer",
        line: "Turn every chair in your hand before it reaches your room.",
      },
    ] as WebProject[],
  },
  apps: {
    eyebrow: "Applications",
    title: "An app is a light people carry.",
    text: "iOS, Android and web apps, from first sketch to store release.",
    discuss: "Discuss an app",
    how: "How we build apps",
    selector: "Choose an app",
    screensLabel: "Screens",
    turn: "Turn the lens",
    turnKeys: "Drag it, or use the left and right arrow keys.",
    position: "{name}, {i} of {n}",
    projects: [
      {
        slug: "dorak",
        name: "Dorak",
        type: "Clinic booking with a live queue",
        line: "Book a doctor, then watch your number come up from home.",
        screens: [
          {
            label: "Home",
            screen: {
              kind: "list",
              title: "Clinics near you",
              items: [
                { a: "Dr. Mona Adel", b: "Skin", tag: "Open" },
                { a: "Dr. Hany Said", b: "Children", tag: "Open" },
                { a: "Dr. Rana Fouad", b: "Eyes", tag: "Full" },
              ],
            },
          },
          {
            label: "Booking",
            screen: {
              kind: "slots",
              title: "Book a visit",
              who: "Dr. Mona Adel",
              day: "Thursday",
              slots: ["5:00", "5:20", "5:40", "6:00", "6:20", "6:40"],
              picked: 2,
              action: "Confirm",
            },
          },
          {
            label: "Queue",
            screen: {
              kind: "queue",
              title: "Your number",
              number: "A17",
              ahead: "4 ahead of you",
              note: "We will tell you when to leave home.",
            },
          },
        ],
      },
      {
        slug: "sekka",
        name: "Sekka",
        type: "Delivery tracking",
        line: "Every order on one map, from the shop door to yours.",
        screens: [
          {
            label: "Orders",
            screen: {
              kind: "list",
              title: "Today",
              items: [
                { a: "Order 2041", b: "Pharmacy", tag: "On the way" },
                { a: "Order 2038", b: "Bakery", tag: "Delivered" },
                { a: "Order 2033", b: "Florist", tag: "Delivered" },
              ],
            },
          },
          {
            label: "Live map",
            screen: { kind: "map", title: "Order 2041", eta: "12 min", who: "Youssef is on the way" },
          },
          {
            label: "Delivered",
            screen: {
              kind: "done",
              title: "Order 2041",
              big: "Delivered",
              note: "Left with the doorman at 8:42 pm.",
              action: "Rate the trip",
            },
          },
        ],
      },
      {
        slug: "hessa",
        name: "Hessa",
        type: "Private lessons",
        line: "Find a teacher, pick a time, keep every lesson in one place.",
        screens: [
          {
            label: "Teachers",
            screen: {
              kind: "list",
              title: "Teachers",
              items: [
                { a: "Karim Nabil", b: "Physics" },
                { a: "Laila Hassan", b: "Arabic" },
                { a: "Omar Farid", b: "Maths" },
              ],
            },
          },
          {
            label: "Calendar",
            screen: {
              kind: "calendar",
              title: "Your week",
              month: "March",
              days: ["S", "M", "T", "W", "T", "F", "S"],
              marked: [2, 4, 9, 11, 16],
              today: 9,
            },
          },
          {
            label: "Lesson",
            screen: {
              kind: "lesson",
              title: "Next lesson",
              subject: "Physics",
              when: "Thursday, 5:00 pm",
              teacher: "Karim Nabil",
              action: "Join",
            },
          },
        ],
      },
    ] as AppProject[],
  },
  process: {
    eyebrow: "Process",
    title: "Five steps up. No surprises.",
    text: "No lock opens before you approve the one below it.",
    next: "Next step",
    first: "Back to the first step",
    stepLabel: "Step",
    labels: {
      weDo: "What we do",
      youApprove: "What you approve",
      weNeed: "What we need from you",
    },
    steps: [
      {
        name: "Brief",
        weDo: "We listen, ask the awkward questions, and write it all down.",
        youApprove: "One page: goals, audience, scope and dates.",
        weNeed: "An hour of your time and anything you already have.",
      },
      {
        name: "Idea and prototype",
        weDo: "We sketch the structure and build a prototype you can click.",
        youApprove: "The flow, the main screens and the feel.",
        weNeed: "Honest reactions, early.",
      },
      {
        name: "Full design",
        weDo: "Every screen, in English and Arabic, at every size.",
        youApprove: "The final designs, screen by screen.",
        weNeed: "Your real content: words, photos, prices.",
      },
      {
        name: "Development",
        weDo: "We build it properly and show you progress every week.",
        youApprove: "Working builds on a private link.",
        weNeed: "Access to domains, accounts and any systems we connect.",
      },
      {
        name: "Testing and launch",
        weDo: "We test on real devices, fix what we find, then release.",
        youApprove: "The launch date and the store listings.",
        weNeed: "A final yes.",
      },
    ] as Step[],
  },
  start: {
    eyebrow: "Start a project",
    title: "Give the order.",
    text: "Set the lever, then answer five short questions.",
    lever: "What do you need?",
    kinds: { website: "Website", app: "App", both: "Both" },
    questions: {
      what: { label: "What are you building?", hint: "A sentence or two is enough." },
      who: { label: "Who is it for?", hint: "Your customers, your team, the public." },
      when: { label: "Any deadline?", hint: "A date, a season, or none yet." },
      budget: { label: "Budget range?", hint: "A rough range is enough." },
      contact: {
        label: "How do we reach you?",
        name: "Your name",
        email: "Email",
        phone: "Phone or WhatsApp",
        hint: "An email or a phone number, whichever you prefer.",
      },
    },
    nav: { next: "Next", back: "Back", question: "Question" },
    send: "Send",
    sendWhatsapp: "Send on WhatsApp",
    simple: "Use the simple form",
    simpleTitle: "The simple form",
    logbook: "Logbook",
    errors: {
      what: "Tell us what you are building.",
      contact: "Add an email or a phone number so we can reply.",
      email: "This email address looks incomplete.",
    },
    success: {
      title: "Order written.",
      text: "Your email app should now open with everything filled in. Press send there.",
      again: "Write another",
    },
    mailSubject: "New project",
  },
  contact: {
    eyebrow: "Contact",
    links: { websites: "Websites", apps: "Applications", process: "Process" },
    socialsLabel: "Elsewhere",
    rights: "Concept work shown on this site is for demonstration.",
  },
  guide: {
    button: "Ask Noury",
    title: "Noury",
    intro: "I keep watch here. Ask me something.",
    close: "Close",
    qa: [
      {
        q: "How much does a project cost?",
        a: "It depends on what you need. After a short call we send a fixed quote in writing, before any work starts.",
      },
      {
        q: "How long does it take?",
        a: "We agree on dates in the brief. Every step has its own date, and you see progress every week.",
      },
      {
        q: "How do you work?",
        a: "Five steps, from brief to launch. You approve each one before the next begins.",
      },
      {
        q: "How do I reach you?",
        a: "Write to hello@nawwa.example, or send us a message on WhatsApp.",
      },
    ],
  },
  menu: {
    title: "Menu",
    rows: [
      { id: "websites", name: "Websites", href: "#websites" },
      { id: "apps", name: "Applications", href: "#apps" },
      { id: "process", name: "Process", href: "#process" },
    ],
  },
  notFound: {
    title: "Nothing on this bearing.",
    text: "The page you were looking for is not here.",
    back: "Back to the harbour",
  },
};

export type SiteCopy = typeof en;

const ar: SiteCopy = {
  meta: {
    title: "نوّة ستوديو | مواقع وتطبيقات من الإسكندرية",
    description: "نوّة ستوديو يصمّم ويبني المواقع وتطبيقات الهاتف والويب، من البداية إلى النهاية، من الإسكندرية.",
  },
  company: {
    name: "نوّة ستوديو",
    wordmark: "نوّة",
    city: "الإسكندرية، مصر",
    cityShort: "الإسكندرية",
    tagline: "عمل هادئ للمياه العميقة.",
    guide: "نوري",
  },
  ui: {
    skip: "انتقل إلى المحتوى",
    start: "ابدأ مشروعًا",
    menu: "القائمة",
    close: "إغلاق",
    sound: "الصوت",
    soundOn: "الصوت يعمل",
    soundOff: "الصوت مغلق",
    langSwitch: "English",
    langCode: "EN",
    concept: "مشروع مفاهيمي",
    copy: "انسخ",
    copied: "تم النسخ",
    copyFailed: "تعذّر النسخ",
    pauseMotion: "إيقاف الحركة",
    playMotion: "تشغيل الحركة",
    whatsapp: "واتساب",
    email: "البريد",
    backToTop: "إلى الأعلى",
    sceneLabel: "المشهد",
    of: "من",
  },
  threshold: {
    loading: "نُحضّر الليل",
    withSound: "ادخل مع الصوت",
    quietly: "ادخل بهدوء",
    note: "يمكنك تغيير ذلك لاحقًا من أعلى الصفحة.",
  },
  scenes: {
    hero: "منتصف الليل",
    passage: "الممر",
    websites: "المدينة تحت المدّ",
    apps: "غرفة العدسة",
    process: "خمسة أهوسة",
    start: "مكتب الإشارة",
    contact: "أول الفجر",
  },
  hero: {
    title: "مواقع وتطبيقات. مبنية كالعوالم.",
    text: "نوّة ستوديو في الإسكندرية. نصمّم ونبني الاثنين، من البداية إلى النهاية.",
    primary: "شاهد أعمالنا",
    secondary: "ابدأ مشروعًا",
    hints: { water: "المس الماء", ring: "اضغط على الحلقة مطوّلًا" },
    ringHelp: "اضغط مطوّلًا لتتفرّق ألواح الحلقة الزجاجية في الهواء، ثم اتركها لتعود إلى مكانها.",
  },
  passage: {
    title: "كل شيء يبدأ تحت السطح.",
  },
  websites: {
    eyebrow: "مواقع",
    title: "كل موقع مكان.",
    text: "ثلاثة من مواقعنا تحت هذا الماء.",
    lower: "أنزِل المدّ",
    raise: "أعِد المدّ",
    selector: "اختر موقعًا",
    caseStudy: "اقرأ دراسة الحالة",
    how: "كيف نبني المواقع",
    projects: [
      {
        slug: "bonn-house",
        plate: "web-city-1",
        name: "بن هاوس",
        type: "متجر إلكتروني لمحمصة قهوة",
        line: "حبوب مرتّبة بتاريخ التحميص، وملاحظات للتحضير، واشتراك يمكنك إيقافه.",
      },
      {
        slug: "moftah-homes",
        plate: "web-city-2",
        name: "مفتاح هومز",
        type: "موقع عقاري مع باحث حيّ عن الوحدات",
        line: "اختر الطابق، وشاهد الشقق المتاحة، واحجز معاينة.",
      },
      {
        slug: "korsi",
        plate: "web-city-3",
        name: "كرسي",
        type: "كتالوج أثاث مع عارض ثلاثي الأبعاد",
        line: "قلّب كل كرسي بين يديك قبل أن يصل إلى غرفتك.",
      },
    ],
  },
  apps: {
    eyebrow: "تطبيقات",
    title: "التطبيق ضوء يحمله الناس.",
    text: "تطبيقات iOS وأندرويد والويب، من أول رسم حتى النشر في المتجر.",
    discuss: "ناقش تطبيقًا",
    how: "كيف نبني التطبيقات",
    selector: "اختر تطبيقًا",
    screensLabel: "الشاشات",
    turn: "أدِر العدسة",
    turnKeys: "اسحبها، أو استخدم مفتاحي السهم الأيمن والأيسر.",
    position: "{name}، {i} من {n}",
    projects: [
      {
        slug: "dorak",
        name: "دورك",
        type: "حجز عيادات مع طابور حيّ",
        line: "احجز موعدك، ثم تابع دورك وأنت في البيت.",
        screens: [
          {
            label: "الرئيسية",
            screen: {
              kind: "list",
              title: "عيادات قريبة منك",
              items: [
                { a: "د. منى عادل", b: "جلدية", tag: "متاح" },
                { a: "د. هاني سعيد", b: "أطفال", tag: "متاح" },
                { a: "د. رنا فؤاد", b: "عيون", tag: "مكتمل" },
              ],
            },
          },
          {
            label: "الحجز",
            screen: {
              kind: "slots",
              title: "احجز زيارة",
              who: "د. منى عادل",
              day: "الخميس",
              slots: ["5:00", "5:20", "5:40", "6:00", "6:20", "6:40"],
              picked: 2,
              action: "تأكيد",
            },
          },
          {
            label: "الدور",
            screen: {
              kind: "queue",
              title: "رقمك",
              number: "A17",
              ahead: "أمامك 4",
              note: "سنخبرك متى تخرج من البيت.",
            },
          },
        ],
      },
      {
        slug: "sekka",
        name: "سكّة",
        type: "تتبّع التوصيل",
        line: "كل طلب على خريطة واحدة، من باب المحل إلى بابك.",
        screens: [
          {
            label: "الطلبات",
            screen: {
              kind: "list",
              title: "اليوم",
              items: [
                { a: "طلب 2041", b: "صيدلية", tag: "في الطريق" },
                { a: "طلب 2038", b: "مخبز", tag: "تم التوصيل" },
                { a: "طلب 2033", b: "محل ورد", tag: "تم التوصيل" },
              ],
            },
          },
          {
            label: "الخريطة",
            screen: { kind: "map", title: "طلب 2041", eta: "12 دقيقة", who: "يوسف في الطريق إليك" },
          },
          {
            label: "تم التوصيل",
            screen: {
              kind: "done",
              title: "طلب 2041",
              big: "تم التوصيل",
              note: "تُرك مع البوّاب الساعة 8:42 مساءً.",
              action: "قيّم الرحلة",
            },
          },
        ],
      },
      {
        slug: "hessa",
        name: "حصّة",
        type: "دروس خصوصية",
        line: "اعثر على مدرّس، واختر الوقت، واحفظ كل حصصك في مكان واحد.",
        screens: [
          {
            label: "المدرّسون",
            screen: {
              kind: "list",
              title: "المدرّسون",
              items: [
                { a: "كريم نبيل", b: "فيزياء" },
                { a: "ليلى حسن", b: "لغة عربية" },
                { a: "عمر فريد", b: "رياضيات" },
              ],
            },
          },
          {
            label: "التقويم",
            screen: {
              kind: "calendar",
              title: "أسبوعك",
              month: "مارس",
              days: ["ح", "ن", "ث", "ر", "خ", "ج", "س"],
              marked: [2, 4, 9, 11, 16],
              today: 9,
            },
          },
          {
            label: "الحصة",
            screen: {
              kind: "lesson",
              title: "الحصة القادمة",
              subject: "فيزياء",
              when: "الخميس، 5:00 مساءً",
              teacher: "كريم نبيل",
              action: "انضم",
            },
          },
        ],
      },
    ],
  },
  process: {
    eyebrow: "طريقة العمل",
    title: "خمس خطوات للأعلى. بلا مفاجآت.",
    text: "لا يُفتح هويس قبل أن توافق على الذي تحته.",
    next: "الخطوة التالية",
    first: "عودة إلى الخطوة الأولى",
    stepLabel: "الخطوة",
    labels: {
      weDo: "ما نقوم به",
      youApprove: "ما توافق عليه",
      weNeed: "ما نحتاجه منك",
    },
    steps: [
      {
        name: "الموجز",
        weDo: "نستمع، ونطرح الأسئلة الصعبة، ونكتب كل شيء.",
        youApprove: "صفحة واحدة: الأهداف والجمهور والنطاق والمواعيد.",
        weNeed: "ساعة من وقتك وأي مواد لديك بالفعل.",
      },
      {
        name: "الفكرة والنموذج الأولي",
        weDo: "نرسم البنية ونبني نموذجًا أوليًا يمكنك التنقّل فيه.",
        youApprove: "مسار الاستخدام والشاشات الرئيسية والإحساس العام.",
        weNeed: "رأيك الصريح، مبكرًا.",
      },
      {
        name: "التصميم الكامل",
        weDo: "كل شاشة، بالعربية والإنجليزية، وبكل المقاسات.",
        youApprove: "التصميمات النهائية، شاشة بعد شاشة.",
        weNeed: "محتواك الحقيقي: النصوص والصور والأسعار.",
      },
      {
        name: "التطوير",
        weDo: "نبني كما يجب، ونُريك التقدّم كل أسبوع.",
        youApprove: "نسخ تعمل على رابط خاص.",
        weNeed: "صلاحيات النطاقات والحسابات وأي أنظمة نتصل بها.",
      },
      {
        name: "الاختبار والإطلاق",
        weDo: "نختبر على أجهزة حقيقية، ونصلح ما نجده، ثم نُطلق.",
        youApprove: "موعد الإطلاق وصفحات المتاجر.",
        weNeed: "موافقتك الأخيرة.",
      },
    ],
  },
  start: {
    eyebrow: "ابدأ مشروعًا",
    title: "أعطِ الأمر.",
    text: "حرّك الذراع، ثم أجب عن خمسة أسئلة قصيرة.",
    lever: "ماذا تحتاج؟",
    kinds: { website: "موقع", app: "تطبيق", both: "الاثنان" },
    questions: {
      what: { label: "ماذا تبني؟", hint: "جملة أو اثنتان تكفي." },
      who: { label: "لمن هو؟", hint: "عملاؤك، فريقك، أو الجمهور العام." },
      when: { label: "هل هناك موعد نهائي؟", hint: "تاريخ، أو موسم، أو لا شيء بعد." },
      budget: { label: "ما نطاق الميزانية؟", hint: "نطاق تقريبي يكفي." },
      contact: {
        label: "كيف نصل إليك؟",
        name: "اسمك",
        email: "البريد الإلكتروني",
        phone: "الهاتف أو واتساب",
        hint: "بريد إلكتروني أو رقم هاتف، أيهما تفضّل.",
      },
    },
    nav: { next: "التالي", back: "السابق", question: "السؤال" },
    send: "أرسل",
    sendWhatsapp: "أرسل عبر واتساب",
    simple: "استخدم النموذج البسيط",
    simpleTitle: "النموذج البسيط",
    logbook: "دفتر السفينة",
    errors: {
      what: "أخبرنا بما تبنيه.",
      contact: "أضف بريدًا إلكترونيًا أو رقم هاتف لنتمكن من الرد.",
      email: "عنوان البريد الإلكتروني يبدو ناقصًا.",
    },
    success: {
      title: "كُتب الأمر.",
      text: "سيفتح تطبيق البريد الآن والرسالة جاهزة. اضغط إرسال هناك.",
      again: "اكتب أمرًا آخر",
    },
    mailSubject: "مشروع جديد",
  },
  contact: {
    eyebrow: "تواصل",
    links: { websites: "مواقع", apps: "تطبيقات", process: "طريقة العمل" },
    socialsLabel: "في أماكن أخرى",
    rights: "الأعمال المفاهيمية في هذا الموقع للعرض فقط.",
  },
  guide: {
    button: "اسأل نوري",
    title: "نوري",
    intro: "أنا أراقب من هنا. اسألني.",
    close: "إغلاق",
    qa: [
      {
        q: "كم تكلفة المشروع؟",
        a: "يعتمد ذلك على ما تحتاجه. بعد مكالمة قصيرة نرسل عرض سعر ثابتًا مكتوبًا، قبل أن يبدأ أي عمل.",
      },
      {
        q: "كم يستغرق المشروع؟",
        a: "نتفق على المواعيد في الموجز. لكل خطوة موعدها، وترى التقدّم كل أسبوع.",
      },
      {
        q: "كيف تعملون؟",
        a: "خمس خطوات، من الموجز إلى الإطلاق. توافق على كل خطوة قبل أن تبدأ التالية.",
      },
      {
        q: "كيف أتواصل معكم؟",
        a: "اكتب إلى hello@nawwa.example، أو أرسل لنا رسالة على واتساب.",
      },
    ],
  },
  menu: {
    title: "القائمة",
    rows: [
      { id: "websites", name: "مواقع", href: "#websites" },
      { id: "apps", name: "تطبيقات", href: "#apps" },
      { id: "process", name: "طريقة العمل", href: "#process" },
    ],
  },
  notFound: {
    title: "لا شيء على هذا الاتجاه.",
    text: "الصفحة التي تبحث عنها ليست هنا.",
    back: "عودة إلى الميناء",
  },
};

export const site: Record<Locale, SiteCopy> = { en, ar };

export function getSite(locale: string): SiteCopy {
  return site[(locales as readonly string[]).includes(locale) ? (locale as Locale) : "en"];
}
