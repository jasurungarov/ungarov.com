import { translated } from "./professional";
import type { Locale } from "./routes";
import { entrySchema, type Entry } from "./schema";

const diploma =
  "https://diplom.edu.gov.kg/diploma/Z3V0dFNMWGN0QUFtOTUrdGdHV29XdUovbk1wdkZabUEyQUFIQkw0UDVxOD0=";

export function cvRecords(locale: Locale): Entry[] {
  const t = (en: string, uz: string, ru: string, ky: string) =>
    translated(en, uz, ru, ky)[locale];
  const records = [
    {
      kind: "experience",
      slug: "freelance",
      title: t(
        "Full-Stack Developer · Freelance & personal projects",
        "Full-stack dasturchi · Frilans va shaxsiy loyihalar",
        "Full-stack разработчик · Фриланс и собственные проекты",
        "Full-stack иштеп чыгуучу · Фриланс жана жеке долбоорлор",
      ),
      period: t(
        "2025 – present",
        "2025-yildan hozirgacha",
        "С 2025 года по настоящее время",
        "2025-жылдан азыркыга чейин",
      ),
      summary: t(
        "I build learning platforms, content management systems and commercial web applications.",
        "Ta’lim platformalari, kontent boshqaruv tizimlari va tijorat veb-ilovalarini yarataman.",
        "Разрабатываю образовательные платформы, системы управления контентом и коммерческие веб-приложения.",
        "Билим берүү платформаларын, контентти башкаруу тутумдарын жана коммерциялык веб-тиркемелерди иштеп чыгам.",
      ),
      body: t(
        "I build admin dashboards and multilingual interfaces, connect payment services and external APIs, and work with cloud storage. My work also covers performance, technical SEO, testing, security and deployment on Vercel.",
        "Boshqaruv panellari va ko‘p tilli interfeyslar yarataman, to‘lov xizmatlari hamda tashqi APIlarni ulayman, bulutli saqlash xizmatlari bilan ishlayman. Ishimga tezkorlikni optimallashtirish, texnik SEO, testlash, xavfsizlik va Vercel orqali joylashtirish ham kiradi.",
        "Создаю панели администрирования и многоязычные интерфейсы, подключаю платёжные сервисы и внешние API, работаю с облачными хранилищами. Занимаюсь производительностью, техническим SEO, тестированием, безопасностью и развёртыванием на Vercel.",
        "Башкаруу панелдерин жана көп тилдүү интерфейстерди түзөм, төлөм кызматтары менен тышкы APIлерди туташтырам, булут сактагычтары менен иштейм. Өндүрүмдүүлүктү жакшыртуу, техникалык SEO, тестирлөө, коопсуздук жана Vercel аркылуу жайгаштыруу да ишиме кирет.",
      ),
    },
    {
      kind: "experience",
      slug: "sammi-practice",
      title: t(
        "Sammi Academy · Full-stack practical training",
        "Sammi Academy · Full-stack dasturlash amaliyoti",
        "Sammi Academy · Практика full-stack разработки",
        "Sammi Academy · Full-stack иштеп чыгуу практикасы",
      ),
      period: t(
        "Since March 2025",
        "2025-yil mart oyidan",
        "С марта 2025 года",
        "2025-жылдын март айынан бери",
      ),
      summary: t(
        "Built full-stack applications with Next.js, TypeScript and MongoDB during practical training.",
        "Amaliyot davomida Next.js, TypeScript va MongoDB yordamida full-stack ilovalar yaratdim.",
        "В рамках практики разрабатывал full-stack приложения на Next.js и TypeScript с MongoDB.",
        "Практика учурунда Next.js, TypeScript жана MongoDB аркылуу full-stack тиркемелерди иштеп чыктым.",
      ),
      body: t(
        "Implemented server logic, REST APIs, authentication, role-based access, validation and error handling. Built responsive interfaces with React, Tailwind CSS and shadcn/ui.",
        "Server mantig‘i, REST API, autentifikatsiya, rollar bo‘yicha kirish, ma’lumotlarni tekshirish va xatolarni qayta ishlashni amalga oshirdim. React, Tailwind CSS va shadcn/ui yordamida moslashuvchan interfeyslar yaratdim.",
        "Реализовал серверную логику, REST API, аутентификацию, ролевой доступ, проверку данных и обработку ошибок. Создавал адаптивные интерфейсы на React, Tailwind CSS и shadcn/ui.",
        "Сервердик логиканы, REST APIлерди, аутентификацияны, ролдор боюнча жеткиликтүүлүктү, маалыматтарды текшерүүнү жана каталарды иштетүүнү ишке ашырдым. React, Tailwind CSS жана shadcn/ui менен ыңгайлашма интерфейстерди түздүм.",
      ),
    },
    {
      kind: "education",
      slug: "arabaev",
      period: "2022–2026",
      title: t(
        "Kyrgyz State University named after I. Arabaev",
        "I. Arabayev nomidagi Qirg‘iz davlat universiteti",
        "Кыргызский государственный университет имени И. Арабаева",
        "И. Арабаев атындагы Кыргыз мамлекеттик университети",
      ),
      summary: t(
        "Institute of New Information Technologies · Bachelor’s degree in Informatics and Computer Engineering, 240 academic credits.",
        "Yangi axborot texnologiyalari instituti · Informatika va hisoblash texnikasi bo‘yicha bakalavr, 240 akademik kredit.",
        "Институт новых информационных технологий · Бакалавр по направлению «Информатика и вычислительная техника», 240 академических кредитов.",
        "Жаңы маалыматтык технологиялар институту · Информатика жана эсептөө техникасы боюнча бакалавр, 240 академиялык кредит.",
      ),
      body: t(
        "Specialization in automated information processing and control systems. Coursework included object-oriented programming, Java, web development, databases, algorithms, operating systems and computer networks.\n\nGraduation thesis: InTeract, a social network built with Next.js. Grade: Excellent.",
        "Mutaxassislik — axborotni qayta ishlash va boshqarishning avtomatlashtirilgan tizimlari. O‘quv fanlari orasida obyektga yo‘naltirilgan dasturlash, Java, veb-dasturlash, ma’lumotlar bazalari, algoritmlar, operatsion tizimlar va kompyuter tarmoqlari bor.\n\nBitiruv ishi — Next.js yordamida yaratilgan InTeract ijtimoiy tarmog‘i. Baho — a’lo.",
        "Профиль — автоматизированные системы обработки информации и управления. Изучал объектно-ориентированное программирование, Java, веб-разработку, базы данных, алгоритмы, операционные системы и компьютерные сети.\n\nВыпускная работа — социальная сеть InTeract на Next.js. Оценка — отлично.",
        "Адистешүү багыты — маалыматты иштетүүнүн жана башкаруунун автоматташтырылган тутумдары. Окуган сабактарымдын ичинде объектке багытталган программалоо, Java, веб-иштеп чыгуу, маалымат базалары, алгоритмдер, операциялык тутумдар жана компьютердик тармактар бар.\n\nДипломдук ишим — Next.js менен түзүлгөн InTeract социалдык тармагы. Баасы — эң жакшы.",
      ),
      url: diploma,
    },
    {
      kind: "education",
      slug: "sammi-academy",
      title: "Sammi Academy",
      summary: t(
        "Additional education in full-stack web development.",
        "Full-stack veb-dasturlash bo‘yicha qo‘shimcha ta’lim kursi.",
        "Дополнительное образование — курс full-stack веб-разработки.",
        "Кошумча билим — full-stack веб-иштеп чыгуу курсу.",
      ),
    },
  ];
  return records.map((record) =>
    entrySchema.parse({ published: true, locale, body: "", ...record }),
  );
}
