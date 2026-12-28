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

/* ---------- Website screens for the case studies ---------- */

export type WebScreen =
  | { kind: "grid"; title: string; items: { a: string; b: string; c?: string }[] }
  | { kind: "detail"; title: string; sub: string; rows: [string, string][]; action: string }
  | { kind: "plan"; title: string; floors: string[]; picked: number; units: { name: string; free: boolean }[]; legend: [string, string] }
  | { kind: "viewer"; title: string; hint: string; swatches: number; action: string }
  | { kind: "book"; title: string; days: string[]; picked: number; times: string[]; time: number; action: string };

/** A concept case study. Website cases carry their own screens; app cases
 *  use the screens already shown in the lens. No results: none are real. */
export type Case = {
  problem: string;
  idea: string;
  site?: string;
  screens?: { label: string; screen: WebScreen }[];
};

export type HowStep = Step & { youGet: string };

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
  /** Short descriptions of each painted scene, read in place of the picture. */
  alts: {
    hero: "Night at sea: a tiny figure with an amber lamp stands in a narrow boat beneath a colossal broken ring of dark glass.",
    passage: "Passing through the ring: huge sheets of dark glass slide by, their edges lit amber, the black sea beyond.",
    "web-surface": "From high above, the small boat floats on a still black sea. Far below the surface, a sunken city glows amber.",
    "web-city-1": "The sea has drained from a wet stone city. A giant ceramic coffee cup, steaming in warm drizzle, towers over a tiny figure.",
    "web-city-2": "The sea has drained from a wet stone city. A giant ornate key stands upright under a clear night, a tiny figure at its foot.",
    "web-city-3": "The sea has drained from a wet stone city. A giant wooden chair stands in dust falling through moonlight, a tiny figure looking up.",
    "app-lensroom": "Inside a lighthouse lantern room at night: a lens three times a person's height glows amber above a tiny figure.",
    "process-locks": "Five giant canal locks climb a black cliff at night. The lower chambers glow amber; a small boat waits in the second.",
    "contact-desk": "A ship's bridge at night: a brass engine telegraph beside an open logbook under a small amber lamp, rain on the window.",
    "footer-dawn": "First dawn from high above: a thin warm line on the horizon, a glowing harbour, and a boat's golden wake across the sea.",
    lost: "A small boat alone in thick fog, its amber lamp the only light.",
  },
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
    /** Shown when scripts are off, in place of the lever, logbook and form. */
    noscript: "Write to us at {email}, or on {whatsapp}.",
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
  work: {
    website: "Website",
    app: "App",
    note: "A concept project. We wrote the brief ourselves to show how we work.",
    problem: "The problem",
    idea: "The idea",
    screens: "Key screens",
    next: "Next project",
    back: { websites: "All websites", apps: "All apps" },
    ask: "Have something like this in mind?",
    cases: {
      "bonn-house": {
        problem:
          "Bonn House roasts small batches every week, but people ordered by phone and never knew how fresh their beans were. Subscriptions lived in a notebook behind the counter.",
        idea: "Put the roast date first. Every bag shows the day it was roasted and how to brew it, and a subscription takes one tap to start, pause or skip.",
        site: "bonnhouse.example",
        screens: [
          {
            label: "This week's roast",
            screen: {
              kind: "grid",
              title: "This week's roast",
              items: [
                { a: "Sidamo, Ethiopia", b: "Roasted Sunday", c: "250 g" },
                { a: "Huila, Colombia", b: "Roasted Monday", c: "250 g" },
                { a: "Santos, Brazil", b: "Roasted Monday", c: "250 g" },
              ],
            },
          },
          {
            label: "A bean's page",
            screen: {
              kind: "detail",
              title: "Sidamo, Ethiopia",
              sub: "Roasted on Sunday",
              rows: [
                ["Tastes of", "Jasmine, peach, black tea"],
                ["Brew", "Pour-over, 1:16"],
                ["Water", "94°C"],
              ],
              action: "Add to bag",
            },
          },
          {
            label: "The subscription",
            screen: {
              kind: "detail",
              title: "Your subscription",
              sub: "Next bag on Sunday",
              rows: [
                ["Beans", "Roaster's choice"],
                ["Every", "2 weeks"],
                ["Grind", "Whole bean"],
              ],
              action: "Pause",
            },
          },
        ],
      },
      "moftah-homes": {
        problem:
          "Buyers called the sales office to ask which flats were still free. The answer changed every day, and the website never knew.",
        idea: "Make the building the menu. Pick a floor, see every flat marked free or sold, and book a viewing on the same page.",
        site: "moftahhomes.example",
        screens: [
          {
            label: "Choose a floor",
            screen: {
              kind: "plan",
              title: "Choose a floor",
              floors: ["8", "7", "6", "5", "4", "3", "2", "1"],
              picked: 3,
              units: [
                { name: "5A", free: true },
                { name: "5B", free: false },
                { name: "5C", free: true },
                { name: "5D", free: true },
                { name: "5E", free: false },
                { name: "5F", free: true },
              ],
              legend: ["Free", "Sold"],
            },
          },
          {
            label: "A flat",
            screen: {
              kind: "detail",
              title: "Flat 5C",
              sub: "Floor 5, facing the sea",
              rows: [
                ["Size", "142 m²"],
                ["Bedrooms", "3"],
                ["Bathrooms", "2"],
              ],
              action: "Book a viewing",
            },
          },
          {
            label: "The viewing",
            screen: {
              kind: "book",
              title: "Book a viewing",
              days: ["Sat 12", "Sun 13", "Mon 14"],
              picked: 1,
              times: ["10:00", "12:00", "4:00", "6:00"],
              time: 2,
              action: "Confirm",
            },
          },
        ],
      },
      korsi: {
        problem: "People wanted to see a chair from every side before paying for it, and the photos only ever showed the front.",
        idea: "Let them turn it. Every piece opens in a viewer you can rotate, in each of its fabrics, with its size in centimetres.",
        site: "korsi.example",
        screens: [
          {
            label: "The catalogue",
            screen: {
              kind: "grid",
              title: "Chairs",
              items: [
                { a: "Rimal", b: "Dining chair" },
                { a: "Salon", b: "Lounge chair" },
                { a: "Sahel", b: "Armchair" },
              ],
            },
          },
          {
            label: "The viewer",
            screen: { kind: "viewer", title: "Rimal", hint: "Drag to turn", swatches: 4, action: "Add to room" },
          },
          {
            label: "The sizes",
            screen: {
              kind: "detail",
              title: "Rimal",
              sub: "Sand linen",
              rows: [
                ["Width", "52 cm"],
                ["Depth", "55 cm"],
                ["Height", "81 cm"],
              ],
              action: "Order a fabric sample",
            },
          },
        ],
      },
      dorak: {
        problem: "Patients booked a time, then waited for hours in a crowded room, because the clinic's queue moved at its own pace.",
        idea: "Book the visit, then follow the queue from home. The app tells you when to leave, so you arrive as your number comes up.",
      },
      sekka: {
        problem: "Shops sent orders with several couriers, and customers called each shop to ask where their order was.",
        idea: "One map for every order, from the shop door to yours, with an honest arrival time and a note of where it was left.",
      },
      hessa: {
        problem: "Parents arranged tutors over WhatsApp: times, changes and payments scattered across many chats.",
        idea: "One calendar for every lesson. Find a tutor, choose a time that suits you both, and keep every lesson in one place.",
      },
    } as Record<string, Case>,
  },
  how: {
    lock: "Lock",
    youGet: "What you get",
    other: { websites: "How we build apps", apps: "How we build websites" },
    intro: {
      websites: "Five locks, from the first call to launch day. No gate opens until you have approved the one below it.",
      apps: "Five locks, from the first sketch to the store. No gate opens until you have approved the one below it.",
    },
    end: { title: "Ready for the first lock?", text: "Tell us what you are building. We start with the brief." },
    websites: [
      {
        name: "Brief",
        weDo: "We listen, ask the hard questions about who the site is for and what it must do, and write it all down.",
        youApprove: "A one-page brief: goals, audience, pages, languages, dates.",
        weNeed: "An hour of your time, and anything you already have: logo, photos, the old site.",
        youGet: "The brief, and a fixed quote in writing.",
      },
      {
        name: "Concept and prototype",
        weDo: "We map every page and build a plain grey prototype, so you can walk through the site before anything is styled.",
        youApprove: "The site map, the page flow and the main pages.",
        weNeed: "Honest reactions, early.",
        youGet: "A prototype link to share with your team.",
      },
      {
        name: "Full design",
        weDo: "Every page in Arabic and English, at phone, tablet and desktop sizes. The whole world of the site: type, colour, images, motion.",
        youApprove: "The final designs, page by page.",
        weNeed: "Your real content: words, photos, prices.",
        youGet: "The design files, and a style guide for anyone who adds pages later.",
      },
      {
        name: "Development",
        weDo: "We build it properly: fast pages, clean code, and a content editor you can use yourself. You see progress every week.",
        youApprove: "Working versions on a private link.",
        weNeed: "Access to your domain, hosting, and any payment or booking accounts.",
        youGet: "A private link to the site as it grows.",
      },
      {
        name: "Test and launch",
        weDo: "We test on real phones and browsers, check speed, accessibility and search basics, fix what we find, and launch.",
        youApprove: "The launch date.",
        weNeed: "Your final yes.",
        youGet: "The live site, every login in your name, the code, and a short guide to editing it.",
      },
    ] as HowStep[],
    apps: [
      {
        name: "Brief",
        weDo: "We listen, work out who will use the app and what they need to do in it, and write it all down.",
        youApprove: "A one-page brief: users, platforms, the first release's features, dates.",
        weNeed: "An hour of your time, and anything you already have.",
        youGet: "The brief, and a fixed quote in writing.",
      },
      {
        name: "Concept and prototype",
        weDo: "We sketch the flows and build a prototype you can tap through on your own phone.",
        youApprove: "The flows and the key screens.",
        weNeed: "Honest reactions, and a few people who would use the app.",
        youGet: "A prototype on your phone.",
      },
      {
        name: "Full design",
        weDo: "Every screen and every state, including empty, loading and error, in Arabic and English, for iOS and Android.",
        youApprove: "The final screens, one by one.",
        weNeed: "Your real content, and any brand rules.",
        youGet: "The design files and a library of components.",
      },
      {
        name: "Development",
        weDo: "We build the app and everything behind it: accounts, payments, notifications. A new test build every week.",
        youApprove: "Test builds on your own phone.",
        weNeed: "Apple and Google developer accounts, and access to any systems we connect to.",
        youGet: "A test build each week.",
      },
      {
        name: "Test and release",
        weDo: "We test on real devices, fix what we find, prepare the store pages and send the app for review.",
        youApprove: "The store listings and the release date.",
        weNeed: "Your final yes.",
        youGet: "The app in the stores, the source code, and every account in your name.",
      },
    ] as HowStep[],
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
  alts: {
    hero: "ليلٌ في البحر: شخص صغير يحمل مصباحًا كهرمانيًا يقف في قارب ضيق تحت حلقة هائلة مكسورة من الزجاج الداكن.",
    passage: "عبورٌ داخل الحلقة: ألواح ضخمة من الزجاج الداكن تنزلق بجوارنا، حوافها مضيئة بالكهرمان، والبحر الأسود خلفها.",
    "web-surface": "من أعلى، قارب صغير على بحر أسود ساكن، وفي الأعماق تحت السطح مدينة غارقة تتوهج بلون الكهرمان.",
    "web-city-1": "انحسر البحر عن مدينة حجرية مبتلة. فنجان قهوة خزفي عملاق يتصاعد منه البخار تحت رذاذ دافئ، وعند قدمه شخص صغير.",
    "web-city-2": "انحسر البحر عن مدينة حجرية مبتلة. مفتاح مزخرف عملاق يقف منتصبًا في ليلة صافية، وعند قدمه شخص صغير.",
    "web-city-3": "انحسر البحر عن مدينة حجرية مبتلة. كرسي خشبي عملاق وسط غبار يتساقط في ضوء القمر، وشخص صغير ينظر إليه.",
    "app-lensroom": "داخل غرفة فانوس منارة ليلًا: عدسة أطول من الإنسان بثلاث مرات تتوهج بالكهرمان فوق شخص صغير.",
    "process-locks": "خمسة أهوسة عملاقة تصعد جرفًا أسود في الليل. الغرف السفلى مضيئة بالكهرمان، وقارب صغير ينتظر في الثانية.",
    "contact-desk": "غرفة قيادة سفينة ليلًا: تلغراف محركات نحاسي بجانب دفتر سفينة مفتوح تحت مصباح كهرماني صغير، والمطر على النافذة.",
    "footer-dawn": "أول الفجر من علوٍّ شاهق: خيط دافئ رفيع على الأفق، وميناء مضيء، وأثر ذهبي طويل يتركه قارب عبر البحر.",
    lost: "قارب صغير وحيد في ضباب كثيف، ومصباحه الكهرماني هو الضوء الوحيد.",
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
    noscript: "اكتب لنا على {email}، أو على {whatsapp}.",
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
  work: {
    website: "موقع",
    app: "تطبيق",
    note: "مشروع مفاهيمي. كتبنا موجزه بأنفسنا لنُريك كيف نعمل.",
    problem: "المشكلة",
    idea: "الفكرة",
    screens: "الشاشات الرئيسية",
    next: "المشروع التالي",
    back: { websites: "كل المواقع", apps: "كل التطبيقات" },
    ask: "هل لديك شيء كهذا في بالك؟",
    cases: {
      "bonn-house": {
        problem:
          "تحمّص بن هاوس كميات صغيرة كل أسبوع، لكن الناس كانوا يطلبون بالهاتف ولا يعرفون متى حُمّصت حبوبهم. أما الاشتراكات فكانت في دفتر خلف الطاولة.",
        idea: "تاريخ التحميص أولًا. كل كيس يُظهر يوم تحميصه وطريقة تحضيره، والاشتراك يبدأ أو يتوقف أو يتخطّى شحنة بلمسة واحدة.",
        site: "bonnhouse.example",
        screens: [
          {
            label: "تحميص هذا الأسبوع",
            screen: {
              kind: "grid",
              title: "تحميص هذا الأسبوع",
              items: [
                { a: "سيدامو، إثيوبيا", b: "حُمّص الأحد", c: "250 جم" },
                { a: "هويلا، كولومبيا", b: "حُمّص الاثنين", c: "250 جم" },
                { a: "سانتوس، البرازيل", b: "حُمّص الاثنين", c: "250 جم" },
              ],
            },
          },
          {
            label: "صفحة البن",
            screen: {
              kind: "detail",
              title: "سيدامو، إثيوبيا",
              sub: "حُمّص يوم الأحد",
              rows: [
                ["المذاق", "ياسمين، خوخ، شاي أسود"],
                ["التحضير", "بالتقطير، 1:16"],
                ["الماء", "94 درجة"],
              ],
              action: "أضف إلى الحقيبة",
            },
          },
          {
            label: "الاشتراك",
            screen: {
              kind: "detail",
              title: "اشتراكك",
              sub: "الكيس القادم يوم الأحد",
              rows: [
                ["البن", "اختيار المحمصة"],
                ["كل", "أسبوعين"],
                ["الطحن", "حبوب كاملة"],
              ],
              action: "إيقاف مؤقت",
            },
          },
        ],
      },
      "moftah-homes": {
        problem: "كان المشترون يتصلون بمكتب المبيعات ليسألوا أي الشقق ما زالت متاحة. الإجابة تتغيّر كل يوم، والموقع لا يعرف.",
        idea: "اجعل المبنى نفسه هو القائمة. اختر الطابق، وشاهد كل شقة متاحة أو مباعة، واحجز معاينة من الصفحة نفسها.",
        site: "moftahhomes.example",
        screens: [
          {
            label: "اختر الطابق",
            screen: {
              kind: "plan",
              title: "اختر الطابق",
              floors: ["8", "7", "6", "5", "4", "3", "2", "1"],
              picked: 3,
              units: [
                { name: "5A", free: true },
                { name: "5B", free: false },
                { name: "5C", free: true },
                { name: "5D", free: true },
                { name: "5E", free: false },
                { name: "5F", free: true },
              ],
              legend: ["متاحة", "مباعة"],
            },
          },
          {
            label: "الشقة",
            screen: {
              kind: "detail",
              title: "شقة 5C",
              sub: "الطابق الخامس، على البحر",
              rows: [
                ["المساحة", "142 م²"],
                ["غرف النوم", "3"],
                ["الحمّامات", "2"],
              ],
              action: "احجز معاينة",
            },
          },
          {
            label: "المعاينة",
            screen: {
              kind: "book",
              title: "احجز معاينة",
              days: ["السبت 12", "الأحد 13", "الاثنين 14"],
              picked: 1,
              times: ["10:00", "12:00", "4:00", "6:00"],
              time: 2,
              action: "تأكيد",
            },
          },
        ],
      },
      korsi: {
        problem: "أراد الناس أن يروا الكرسي من كل جانب قبل أن يدفعوا ثمنه، والصور لا تُظهر إلا واجهته.",
        idea: "دعهم يقلّبونه. كل قطعة تُفتح في عارض يمكنك تدويره، بكل أقمشتها، ومعها مقاساتها بالسنتيمتر.",
        site: "korsi.example",
        screens: [
          {
            label: "الكتالوج",
            screen: {
              kind: "grid",
              title: "كراسي",
              items: [
                { a: "رمال", b: "كرسي طعام" },
                { a: "صالون", b: "كرسي استرخاء" },
                { a: "ساحل", b: "كرسي بذراعين" },
              ],
            },
          },
          {
            label: "العارض",
            screen: { kind: "viewer", title: "رمال", hint: "اسحب للتدوير", swatches: 4, action: "أضف إلى الغرفة" },
          },
          {
            label: "المقاسات",
            screen: {
              kind: "detail",
              title: "رمال",
              sub: "كتان رملي",
              rows: [
                ["العرض", "52 سم"],
                ["العمق", "55 سم"],
                ["الارتفاع", "81 سم"],
              ],
              action: "اطلب عيّنة قماش",
            },
          },
        ],
      },
      dorak: {
        problem: "كان المرضى يحجزون موعدًا، ثم ينتظرون لساعات في غرفة مزدحمة، لأن طابور العيادة يمشي على هواه.",
        idea: "احجز الزيارة، ثم تابع الطابور من البيت. يخبرك التطبيق متى تخرج، فتصل حين يقترب دورك.",
      },
      sekka: {
        problem: "كانت المحلات ترسل الطلبات مع أكثر من مندوب، والعملاء يتصلون بكل محل ليسألوا أين طلبهم.",
        idea: "خريطة واحدة لكل طلب، من باب المحل إلى بابك، مع وقت وصول صادق وملاحظة بمكان تسليمه.",
      },
      hessa: {
        problem: "كان الأهل ينظّمون الدروس الخصوصية عبر واتساب: المواعيد والتغييرات والمدفوعات مبعثرة في محادثات كثيرة.",
        idea: "تقويم واحد لكل الحصص. اعثر على مدرّس، واختر وقتًا يناسبكما، واحفظ كل الحصص في مكان واحد.",
      },
    },
  },
  how: {
    lock: "الهويس",
    youGet: "ما تحصل عليه",
    other: { websites: "كيف نبني التطبيقات", apps: "كيف نبني المواقع" },
    intro: {
      websites: "خمسة أهوسة، من أول مكالمة حتى يوم الإطلاق. لا يُفتح هويس قبل أن توافق على الذي تحته.",
      apps: "خمسة أهوسة، من أول رسم حتى المتجر. لا يُفتح هويس قبل أن توافق على الذي تحته.",
    },
    end: { title: "مستعد للهويس الأول؟", text: "أخبرنا بما تبنيه. نبدأ بالموجز." },
    websites: [
      {
        name: "الموجز",
        weDo: "نستمع، ونطرح الأسئلة الصعبة عن جمهور الموقع وما يجب أن يحققه، ونكتب كل شيء.",
        youApprove: "صفحة واحدة: الأهداف والجمهور والصفحات واللغات والمواعيد.",
        weNeed: "ساعة من وقتك، وأي شيء لديك بالفعل: الشعار والصور والموقع القديم.",
        youGet: "الموجز، وعرض سعر ثابت مكتوب.",
      },
      {
        name: "الفكرة والنموذج الأولي",
        weDo: "نرسم خريطة كل الصفحات ونبني نموذجًا أوليًا بسيطًا بالرمادي، لتتجوّل في الموقع قبل أن يُصمَّم.",
        youApprove: "خريطة الموقع ومسار الصفحات والصفحات الرئيسية.",
        weNeed: "رأيك الصريح، مبكرًا.",
        youGet: "رابط للنموذج الأولي تشاركه مع فريقك.",
      },
      {
        name: "التصميم الكامل",
        weDo: "كل صفحة بالعربية والإنجليزية، على الهاتف واللوحي والحاسوب. وعالم الموقع كله: الخط واللون والصور والحركة.",
        youApprove: "التصميمات النهائية، صفحة بعد صفحة.",
        weNeed: "محتواك الحقيقي: النصوص والصور والأسعار.",
        youGet: "ملفات التصميم، ودليل أسلوب لكل من يضيف صفحات لاحقًا.",
      },
      {
        name: "التطوير",
        weDo: "نبنيه كما يجب: صفحات سريعة، وكود نظيف، ولوحة محتوى تعدّلها بنفسك. وترى التقدّم كل أسبوع.",
        youApprove: "نسخ تعمل على رابط خاص.",
        weNeed: "صلاحيات النطاق والاستضافة وأي حسابات للدفع أو الحجز.",
        youGet: "رابط خاص للموقع وهو يكبر.",
      },
      {
        name: "الاختبار والإطلاق",
        weDo: "نختبر على هواتف ومتصفحات حقيقية، ونراجع السرعة وسهولة الوصول وأساسيات محركات البحث، ونصلح ما نجده، ثم نُطلق.",
        youApprove: "موعد الإطلاق.",
        weNeed: "موافقتك الأخيرة.",
        youGet: "الموقع منشورًا، وكل الحسابات باسمك، والكود، ودليل قصير للتعديل.",
      },
    ],
    apps: [
      {
        name: "الموجز",
        weDo: "نستمع، ونحدّد من سيستخدم التطبيق وما يحتاج أن يفعله فيه، ونكتب كل شيء.",
        youApprove: "صفحة واحدة: المستخدمون والمنصّات ومزايا الإصدار الأول والمواعيد.",
        weNeed: "ساعة من وقتك، وأي شيء لديك بالفعل.",
        youGet: "الموجز، وعرض سعر ثابت مكتوب.",
      },
      {
        name: "الفكرة والنموذج الأولي",
        weDo: "نرسم مسارات الاستخدام ونبني نموذجًا أوليًا تتنقّل فيه على هاتفك.",
        youApprove: "مسارات الاستخدام والشاشات الرئيسية.",
        weNeed: "رأيك الصريح، وبعض الأشخاص الذين سيستخدمون التطبيق.",
        youGet: "نموذج أولي على هاتفك.",
      },
      {
        name: "التصميم الكامل",
        weDo: "كل شاشة وكل حالة، ومنها الفارغة والتحميل والخطأ، بالعربية والإنجليزية، لنظامي iOS وأندرويد.",
        youApprove: "الشاشات النهائية، واحدة بعد واحدة.",
        weNeed: "محتواك الحقيقي، وأي قواعد لعلامتك.",
        youGet: "ملفات التصميم ومكتبة مكوّنات.",
      },
      {
        name: "التطوير",
        weDo: "نبني التطبيق وكل ما وراءه: الحسابات والمدفوعات والإشعارات. ونسخة تجريبية جديدة كل أسبوع.",
        youApprove: "النسخ التجريبية على هاتفك.",
        weNeed: "حسابات المطوّرين لدى Apple وGoogle، وصلاحيات أي أنظمة نتصل بها.",
        youGet: "نسخة تجريبية كل أسبوع.",
      },
      {
        name: "الاختبار والنشر",
        weDo: "نختبر على أجهزة حقيقية، ونصلح ما نجده، ونجهّز صفحات المتجر، ونرسل التطبيق للمراجعة.",
        youApprove: "صفحات المتجر وموعد النشر.",
        weNeed: "موافقتك الأخيرة.",
        youGet: "التطبيق في المتاجر، والكود المصدري، وكل الحسابات باسمك.",
      },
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
