import type { Locale } from "./routes";

export function translated(
  en: string,
  uz: string,
  ru: string,
  ky: string,
): Record<Locale, string> {
  return { en, uz, ru, ky };
}

export const contact = {
  phone: "+996 707 067 776",
  email: "jasurungarov17@gmail.com",
  github: "https://github.com/jasurungarov",
  telegram: "https://t.me/jasur_ungarov",
  cv: "/jasur-ungarov-cv-2026-ru.pdf",
};

export const profession = {
  role: translated(
    "Full-Stack Developer & Founder",
    "Full-stack dasturchi va asoschi",
    "Full-stack разработчик и основатель",
    "Full-stack иштеп чыгуучу жана негиздөөчү",
  ),
  introduction: translated(
    "I build digital products and lead businesses in technology and education.",
    "Raqamli mahsulotlar yarataman, texnologiya va ta’lim sohasidagi bizneslarni boshqaraman.",
    "Создаю цифровые продукты и развиваю компании в сфере технологий и образования.",
    "Санариптик өнүмдөрдү түзөм жана технология менен билим берүү тармагындагы бизнестерди жетектейм.",
  ),
  summary: translated(
    "I build web applications with React, Next.js and TypeScript. I founded Bytwise Agency and Ungarov Academy.",
    "React, Next.js va TypeScript yordamida veb-ilovalar yarataman. Bytwise Agency va Ungarov Academy asoschisiman.",
    "Разрабатываю веб-приложения на React, Next.js и TypeScript. Основал Bytwise Agency и Ungarov Academy.",
    "React, Next.js жана TypeScript менен веб-тиркемелерди иштеп чыгам. Bytwise Agency менен Ungarov Academy уюмдарын негиздегем.",
  ),
  focus: translated(
    "My work spans learning platforms, content management systems and commercial websites. I design interfaces, model data and build the APIs that connect them.",
    "Ta’lim platformalari, kontent boshqaruv tizimlari va tijorat saytlari ustida ishlayman. Interfeys va ma’lumotlar modellarini loyihalayman, ularni bog‘laydigan APIlarni yarataman.",
    "Работаю над образовательными платформами, системами управления контентом и коммерческими сайтами. Проектирую интерфейсы и модели данных, разрабатываю API для их взаимодействия.",
    "Билим берүү платформаларын, контентти башкаруу тутумдарын жана коммерциялык сайттарды түзөм. Интерфейстерди жана маалымат моделдерин долбоорлоп, аларды байланыштырган APIлерди иштеп чыгам.",
  ),
  availability: translated(
    "Based in Bishkek, Kyrgyzstan. Available for on-site, remote and hybrid work.",
    "Qirg‘izistonning Bishkek shahrida yashayman. Ofisda, masofadan yoki gibrid tartibda ishlashga tayyorman.",
    "Живу в Бишкеке, Кыргызстан. Готов работать в офисе, удалённо или в гибридном формате.",
    "Кыргызстандын Бишкек шаарында жашайм. Кеңседе, аралыктан же аралаш тартипте иштөөгө даярмын.",
  ),
  languagesTitle: translated(
    "Languages",
    "Tillar",
    "Владение языками",
    "Тил билүү деңгээли",
  ),
  diploma: translated(
    "Verify diploma",
    "Diplomni tekshirish",
    "Проверить диплом",
    "Дипломду текшерүү",
  ),
};

export const spokenLanguages = [
  [
    translated("Uzbek", "O‘zbek tili", "Узбекский", "Өзбек тили"),
    translated("Native", "Ona tili", "Родной", "Эне тили"),
  ],
  [
    translated("Kyrgyz", "Qirg‘iz tili", "Кыргызский", "Кыргыз тили"),
    translated("Fluent", "Erkin", "Свободно", "Эркин"),
  ],
  [
    translated("Turkish", "Turk tili", "Турецкий", "Түрк тили"),
    translated(
      "Conversational",
      "Suhbat darajasi",
      "Разговорный",
      "Сүйлөшүү деңгээлинде",
    ),
  ],
  [
    translated("English", "Ingliz tili", "Английский", "Англис тили"),
    translated(
      "Conversational",
      "Suhbat darajasi",
      "Разговорный",
      "Сүйлөшүү деңгээлинде",
    ),
  ],
  [
    translated("Russian", "Rus tili", "Русский", "Орус тили"),
    translated("Basic", "Boshlang‘ich", "Базовый", "Баштапкы"),
  ],
] as const;

export const skillGroups = [
  {
    label: translated(
      "Languages & web technologies",
      "Dasturlash tillari va veb-texnologiyalar",
      "Языки и веб-технологии",
      "Программалоо тилдери жана веб-технологиялар",
    ),
    tools: ["JavaScript", "TypeScript", "HTML5", "CSS3"],
  },
  {
    label: translated("Frontend", "Frontend", "Фронтенд", "Фронтенд"),
    tools: [
      "React",
      "Next.js",
      "Vue.js",
      "Tailwind CSS",
      "shadcn/ui",
      "Redux",
      "Zustand",
    ],
  },
  {
    label: translated(
      "Backend & APIs",
      "Backend va API",
      "Бэкенд и API",
      "Бэкенд жана API",
    ),
    tools: [
      "Node.js",
      "Next.js API Routes",
      "Server Actions",
      "REST API",
      "Zod",
    ],
  },
  {
    label: translated(
      "Databases & storage",
      "Ma’lumotlar bazalari va saqlash xizmatlari",
      "Базы данных и хранилища",
      "Маалымат базалары жана сактагычтар",
    ),
    tools: ["MongoDB", "Mongoose", "Firebase", "Cloudflare R2"],
  },
  {
    label: translated(
      "Authentication & integrations",
      "Autentifikatsiya va integratsiyalar",
      "Аутентификация и интеграции",
      "Аутентификация жана интеграциялар",
    ),
    tools: ["Clerk", "JWT", "RBAC", "Stripe", "Telegram Bot API", "next-intl"],
  },
  {
    label: translated(
      "Development & testing",
      "Dasturlash va testlash",
      "Разработка и тестирование",
      "Иштеп чыгуу жана тестирлөө",
    ),
    tools: [
      "Git",
      "GitHub",
      "VS Code",
      "Figma",
      "Vercel",
      "Netlify",
      "ESLint",
      "Vitest",
      "Playwright",
    ],
  },
  {
    label: translated(
      "Architecture & optimization",
      "Arxitektura va optimallashtirish",
      "Архитектура и оптимизация",
      "Архитектура жана оптималдаштыруу",
    ),
    tools: ["SSR", "SSG", "ISR", "SEO", "Web Performance", "Responsive Design"],
  },
];

export const skillNames: Record<string, Record<Locale, string>> = {
  "Web Performance": translated(
    "Web performance",
    "Veb-ilovalar tezkorligi",
    "Веб-производительность",
    "Веб-тиркемелердин өндүрүмдүүлүгү",
  ),
  "Responsive Design": translated(
    "Responsive design",
    "Moslashuvchan dizayn",
    "Адаптивный дизайн",
    "Ыңгайлашма дизайн",
  ),
};
