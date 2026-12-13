import { locales, type Locale } from "./routes";
import { entrySchema, type Entry } from "./schema";

type Translation = [en: string, uz: string, ru: string, ky: string];
type Study = {
  slug: string;
  title: string;
  category: "business-software" | "education" | "communication";
  cover: string;
  url: string;
  repository?: string;
  stack: string[];
  summary: Translation;
  purpose: Translation;
  interface: Translation;
  implementation: Translation;
  venture?: { slug: string; category: Translation };
};

const headings = {
  purpose: [
    "Project brief",
    "Loyiha vazifasi",
    "Задача проекта",
    "Долбоордун максаты",
  ],
  interface: [
    "Using the platform",
    "Platformadan foydalanish",
    "Работа с платформой",
    "Платформаны колдонуу",
  ],
  implementation: [
    "Engineering decisions",
    "Texnik yechimlar",
    "Технические решения",
    "Техникалык чечимдер",
  ],
} satisfies Record<string, Translation>;

const studies: Study[] = [
  {
    slug: "ansor-edu",
    title: "Ansor Edu Consulting",
    category: "education",
    cover: "ansor-edu",
    url: "https://ansoredu.uz",
    repository: "https://github.com/jasurungarov/ansoredu_consulting",
    stack: ["Next.js", "TypeScript", "next-intl", "Zod", "Telegram Bot API"],
    summary: [
      "Applicants can compare universities, read admission information in four languages and send an inquiry to the consulting team.",
      "Abituriyentlar universitetlarni solishtirishi, qabul haqida to‘rt tilda ma’lumot olishi va maslahatchilarga murojaat yuborishi mumkin.",
      "Абитуриенты могут сравнить университеты, изучить условия поступления на четырёх языках и отправить запрос консультантам.",
      "Абитуриенттер университеттерди салыштырып, кабыл алуу шарттарын төрт тилде окуп, кеңешчилерге кайрыла алышат.",
    ],
    purpose: [
      "Choosing a university starts well before an application. I worked on a public consulting website that brings university information and the first contact with an adviser into one place.",
      "Universitet tanlash ariza topshirishdan ancha oldin boshlanadi. Men universitet haqidagi ma’lumot va maslahatchiga birinchi murojaatni bir joyga jamlagan ochiq sayt ustida ishladim.",
      "Выбор университета начинается задолго до подачи документов. Я работал над сайтом, где абитуриент может изучить варианты и впервые связаться с консультантом.",
      "Университет тандоо документ тапшыруудан алда канча эрте башталат. Мен абитуриент окуу жайларды карап чыгып, кеңешчиге түз кайрыла ала турган сайттын үстүндө иштедим.",
    ],
    interface: [
      "A university catalog leads into individual admissions pages. Applicants can switch between Uzbek, Kyrgyz, Russian and English, then submit an inquiry through the application form.",
      "Katalogdan har bir universitetning qabul sahifasiga o‘tish mumkin. Abituriyent o‘zbek, qirg‘iz, rus yoki ingliz tilini tanlab, forma orqali murojaat yuboradi.",
      "Из каталога можно перейти на страницу конкретного университета. Доступны узбекский, кыргызский, русский и английский языки. Заявка подаётся через форму на сайте.",
      "Каталогдон ар бир университеттин кабыл алуу барагына өтүүгө болот. Абитуриент өзбек, кыргыз, орус же англис тилин тандап, арызды сайттагы форма аркылуу жөнөтөт.",
    ],
    implementation: [
      "Typed catalog records supply the Next.js detail pages and their localized search metadata. A sitemap exposes the public pages to search engines. On submission, the server validates the form with Zod and forwards the inquiry to the team through Telegram.",
      "Next.js universitet sahifalari va ularning har bir tildagi qidiruv metama’lumotlarini tiplashtirilgan katalogdan oladi. Sayt xaritasi ochiq sahifalarni qidiruv tizimlariga ko‘rsatadi. Server formani Zod orqali tekshiradi va murojaatni Telegram orqali jamoaga yuboradi.",
      "Типизированные записи каталога используются для страниц университетов на Next.js и их поисковых метаданных на каждом языке. Открытые страницы включены в карту сайта. Сервер проверяет заявку с помощью Zod и передаёт её команде через Telegram.",
      "Next.js университеттердин барактарын жана ар бир тилдеги издөө метамаалыматтарын типтештирилген каталогдон алат. Ачык барактар сайт картасына киргизилген. Сервер форманы Zod менен текшерип, кайрылууну Telegram аркылуу командага жөнөтөт.",
    ],
  },
  {
    slug: "crm-system",
    title: "Ansor Edu CRM",
    category: "business-software",
    cover: "crm-system",
    url: "https://crm-system-plum.vercel.app",
    repository: "https://github.com/jasurungarov/CRM-System",
    stack: [
      "Next.js",
      "TypeScript",
      "MongoDB",
      "Mongoose",
      "JWT",
      "Cloudflare R2",
      "SheetJS",
    ],
    summary: [
      "A sign-in-only workspace for an education consultancy. Staff track applicants, review documents and record payments as each application moves forward.",
      "Ta’lim konsaltingi uchun yopiq ish muhiti. Xodimlar ariza jarayonida mijozlar bilan ishlaydi, hujjatlarni tekshiradi va to‘lovlarni qayd etadi.",
      "Закрытая система для образовательного консалтинга. Сотрудники ведут клиентов, проверяют документы и учитывают платежи по мере продвижения заявки.",
      "Билим берүү боюнча кеңешчилер үчүн жабык иш мейкиндиги. Кызматкерлер арыздын жүрүшүн көзөмөлдөп, документтерди текшерип, төлөмдөрдү катташат.",
    ],
    purpose: [
      "I worked on a CRM that keeps an applicant’s documents, payments and application stage together. Its public entry point is the sign-in page.",
      "Men abituriyentning hujjatlari, to‘lovlari va ariza bosqichini birlashtiradigan CRM ustida ishladim. Saytga kirish sahifasi hamma uchun ochiq.",
      "Я работал над CRM, которая объединяет документы абитуриента, платежи и этапы заявки. Снаружи доступна страница входа.",
      "Мен абитуриенттин документтерин, төлөмдөрүн жана арызынын баскычтарын бириктирген CRM үстүндө иштедим. Сырттан системага кирүү барагы жеткиликтүү.",
    ],
    interface: [
      "Consultants work with their assigned records. Managers can review the application funnel and monthly revenue reports. A spreadsheet export makes records available for further analysis in Excel.",
      "Maslahatchilar o‘zlariga biriktirilgan yozuvlar bilan ishlaydi. Rahbarlar arizalarning bosqichlar bo‘yicha taqsimoti va oylik tushumni ko‘ra oladi. Yozuvlarni Excelda tahlil qilish uchun eksport qilish mumkin.",
      "Консультанты работают с закреплёнными за ними записями. Руководителям доступны воронка заявок и отчёты о поступлениях по месяцам. Данные можно экспортировать для анализа в Excel.",
      "Кеңешчилер өздөрүнө бекитилген жазуулар менен иштешет. Жетекчилер арыздардын баскычтар боюнча бөлүштүрүлүшүн жана айлык түшүмдү көрө алышат. Маалыматты Excel аркылуу талдоо үчүн экспорттоого болот.",
    ],
    implementation: [
      "The Next.js application uses JWT sessions and checks staff roles and record assignments on the server. Mongoose models connect client, application, document and payment records in MongoDB. Uploaded files use Cloudflare R2, and SheetJS creates XLSX exports.",
      "Next.js ilovasi JWT sessiyalaridan foydalanadi. Server xodimning roli va yozuv unga biriktirilganini tekshiradi. Mongoose modellari MongoDB’dagi mijoz, ariza, hujjat va to‘lov yozuvlarini bog‘laydi. Fayllar Cloudflare R2’da saqlanadi, XLSX eksportini SheetJS tayyorlaydi.",
      "Приложение на Next.js использует JWT-сессии. Сервер проверяет роль сотрудника и принадлежность записи. Модели Mongoose связывают клиентов, заявки, документы и платежи в MongoDB. Файлы хранятся в Cloudflare R2, экспорт в XLSX выполняет SheetJS.",
      "Next.js тиркемеси JWT сессияларын колдонот. Сервер кызматкердин ролун жана жазуу ага бекитилгенин текшерет. Mongoose моделдери MongoDB ичиндеги кардар, арыз, документ жана төлөм жазууларын байланыштырат. Файлдар Cloudflare R2 кызматында сакталат, XLSX экспортун SheetJS даярдайт.",
    ],
  },
  {
    slug: "interact",
    title: "InTeract",
    category: "communication",
    cover: "interact",
    url: "https://in-teract.vercel.app",
    repository: "https://github.com/jasurungarov/InTeract",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "NextAuth.js",
      "MongoDB",
      "Mongoose",
    ],
    summary: [
      "My bachelor’s thesis is a social network with a post feed, searchable profiles, follows, comments and likes. The thesis received an Excellent grade.",
      "Bakalavriat bitiruv ishim — postlar tasmasi, profil qidiruvi, obuna, izoh va layklarga ega ijtimoiy tarmoq. Ish «A’lo» baholangan.",
      "Моя выпускная работа бакалавра — социальная сеть с лентой публикаций, поиском профилей, подписками, комментариями и отметками «Нравится». Оценка за работу — «Отлично».",
      "Бакалаврдык бүтүрүү ишим — жарыялар түрмөгү, профилдерди издөө, жазылуу, пикирлер жана жактыруу белгилери бар социалдык тармак. Иш «Эң жакшы» деген баа алган.",
    ],
    purpose: [
      "I built InTeract for my graduation thesis at Kyrgyz State University named after I. Arabaev. The project connects account identity, publishing and social interactions in a single Next.js application.",
      "InTeract’ni I. Arabaev nomidagi Qirg‘iz davlat universitetidagi bitiruv ishim uchun yaratdim. Bitta Next.js ilovasi foydalanuvchi akkaunti, post joylash va ijtimoiy aloqalarni birlashtiradi.",
      "Я разработал InTeract для выпускной работы в Кыргызском государственном университете имени И. Арабаева. В одном приложении на Next.js объединены учётные записи, публикации и общение пользователей.",
      "InTeract тармагын И. Арабаев атындагы Кыргыз мамлекеттик университетиндеги бүтүрүү ишим үчүн түздүм. Бир Next.js тиркемеси колдонуучунун аккаунтун, жарыяларды жана өз ара байланышты бириктирет.",
    ],
    interface: [
      "Readers can browse posts, find another user’s profile and follow or unfollow that account. Likes and comments sit alongside the post they refer to.",
      "Foydalanuvchi postlarni ko‘radi, kerakli profilni topadi, unga obuna bo‘ladi yoki obunani bekor qiladi. Layk va izohlar tegishli postga bog‘langan.",
      "Пользователь может читать ленту, найти профиль и оформить или отменить подписку. Комментарии и отметки «Нравится» привязаны к конкретной публикации.",
      "Колдонуучу жарыяларды көрүп, керектүү профилди таап, ага жазыла же жазылуудан баш тарта алат. Пикирлер жана жактыруу белгилери тиешелүү жарыяга байланышкан.",
    ],
    implementation: [
      "NextAuth.js handles account sessions. The feed reads and sorts post records and resolves author references through Mongoose. MongoDB stores posts, profile relationships and interactions so they can be read back on another visit.",
      "Akkaunt sessiyalarini NextAuth.js boshqaradi. Tasma post yozuvlarini o‘qib saralaydi va Mongoose orqali muallif ma’lumotlarini oladi. Postlar, profillar orasidagi aloqalar va munosabatlar MongoDB’da saqlanadi.",
      "Сессиями управляет NextAuth.js. При загрузке ленты записи сортируются, а ссылки на авторов раскрываются через Mongoose. MongoDB хранит публикации, связи между профилями и реакции пользователей.",
      "Аккаунт сессияларын NextAuth.js башкарат. Түрмөк жарыяларды иреттеп, авторлор тууралуу маалыматты Mongoose аркылуу алат. Жарыялар, профилдердин байланышы жана колдонуучулардын аракеттери MongoDB ичинде сакталат.",
    ],
  },
  {
    slug: "advisor",
    title: "Ungarov Advisor",
    category: "education",
    cover: "advisor",
    url: "https://advisor-omega.vercel.app",
    repository: "https://github.com/jasurungarov/advisor",
    stack: [
      "Next.js",
      "TypeScript",
      "NextAuth.js",
      "MongoDB",
      "Zod",
      "next-intl",
    ],
    summary: [
      "A career questionnaire matches interests and skills to IT specializations. Each of the top three suggestions comes with an explanation.",
      "Kasbiy yo‘nalish so‘rovnomasi qiziqish va ko‘nikmalarga mos IT mutaxassisliklarini topadi. Eng mos uchta tavsiyaning har biri izoh bilan beriladi.",
      "Анкета помогает подобрать специализацию в ИТ по интересам и навыкам. Каждая из трёх наиболее подходящих рекомендаций сопровождается объяснением.",
      "Кесип тандоо сурамжылоосу кызыгууларга жана көндүмдөргө ылайык IT адистиктерин сунуштайт. Эң ылайыктуу үч сунуштун ар бири түшүндүрмө менен берилет.",
    ],
    purpose: [
      "I worked on a guidance tool for students choosing an IT specialization. Giving reasons for a recommendation lets a student compare possible paths after the questionnaire.",
      "Men IT mutaxassisligini tanlayotgan talabalar uchun maslahat vositasini ishlab chiqishda qatnashdim. Tavsiyaga berilgan izohlar talabaga yo‘nalishlarni solishtirishga yordam beradi.",
      "Я работал над инструментом для студентов, которые выбирают специализацию в ИТ. Обоснования к рекомендациям помогают сопоставить несколько направлений после опроса.",
      "Мен IT адистигин тандап жаткан студенттерге арналган кеңеш берүүчү тиркеменин үстүндө иштедим. Ар бир сунуштун түшүндүрмөсү сурамжылоодон кийин багыттарды салыштырууга жардам берет.",
    ],
    interface: [
      "A localized questionnaire collects answers and shows a ranked shortlist with explanations. Signed-in users can return to assessments saved under their own account.",
      "Mahalliylashtirilgan so‘rovnoma javoblarni yig‘ib, tavsiyalarni izohlari bilan tartiblab ko‘rsatadi. Tizimga kirgan foydalanuvchi oldingi natijalarini qayta ochishi mumkin.",
      "Локализованная анкета собирает ответы и показывает упорядоченный список рекомендаций с объяснениями. Авторизованные пользователи могут вернуться к результатам своих прошлых опросов.",
      "Бир нече тилге которулган сурамжылоо жоопторду чогултуп, сунуштарды түшүндүрмөлөрү менен иреттеп көрсөтөт. Аккаунтка кирген колдонуучу мурунку жыйынтыктарын кайра ача алат.",
    ],
    implementation: [
      "A weighted rule engine scores the available specializations and returns the three best matches. Zod validates the input. NextAuth.js identifies the account, and the native MongoDB driver stores assessments for the history view.",
      "Vaznli qoidalar mexanizmi yo‘nalishlarni baholab, eng mos uchtasini qaytaradi. Kiritilgan ma’lumot Zod orqali tekshiriladi. NextAuth.js akkauntni aniqlaydi, natijalar esa tarix sahifasi uchun MongoDB’ning rasmiy drayveri orqali saqlanadi.",
      "Механизм взвешенных правил оценивает специализации и выбирает три лучших совпадения. Zod проверяет входные данные. NextAuth.js определяет учётную запись, а история результатов сохраняется через нативный драйвер MongoDB.",
      "Салмак берилген эрежелер адистиктерди баалап, эң ылайыктуу үчөөнү тандайт. Zod киргизилген маалыматты текшерет. NextAuth.js аккаунтту аныктайт, ал эми MongoDB драйвери жыйынтыктар таржымалын сактайт.",
    ],
  },
  {
    slug: "testpro",
    title: "TestPro",
    category: "education",
    cover: "test-platform",
    url: "https://test-platform-one.vercel.app",
    repository: "https://github.com/jasurungarov/test-platform",
    stack: ["Next.js", "React", "TypeScript", "Telegram Bot API"],
    summary: [
      "A multilingual testing platform with timed quizzes, automatic scoring and an answer review. Participants can start from the public question catalog.",
      "Vaqt cheklovi, avtomatik baholash va javoblarni tahlil qilish imkoniyati bor ko‘p tilli test platformasi. Ishtirokchilar testni ochiq katalogdan tanlaydi.",
      "Многоязычная платформа с тестами на время, автоматическим подсчётом баллов и разбором ответов. Участники выбирают тест из открытого каталога.",
      "Убактысы чектелген тесттерди, автоматтык баалоону жана жоопторду талдоону сунуштаган көп тилдүү платформа. Катышуучулар тестти ачык каталогдон тандашат.",
    ],
    purpose: [
      "I worked on an online testing application that lets a learner take a short assessment and understand which answers need another look.",
      "Men o‘quvchiga qisqa test topshirish va qaysi javoblarni qayta ko‘rib chiqish kerakligini aniqlash imkonini beradigan ilova ustida ishladim.",
      "Я работал над приложением, где можно пройти короткий тест и увидеть, какие ответы стоит разобрать ещё раз.",
      "Мен окуучу кыска тест тапшырып, кайсы жоопту кайра карап чыгышы керектигин көрө алган тиркеменин үстүндө иштедим.",
    ],
    interface: [
      "A learner chooses a test and answers questions in a timed session. The session submits automatically when time runs out. The results screen shows the score and the answers for review.",
      "O‘quvchi testni tanlab, ajratilgan vaqt ichida savollarga javob beradi. Vaqt tugashi bilan test avtomatik topshiriladi. Natija sahifasida ball va javoblar ko‘rsatiladi.",
      "Участник выбирает тест и отвечает на вопросы за отведённое время. По окончании времени тест отправляется автоматически. На экране результата доступны балл и разбор ответов.",
      "Окуучу тест тандап, белгиленген убакытта суроолорго жооп берет. Убакыт бүткөндө тест автоматтык түрдө тапшырылат. Жыйынтык барагынан упайды жана жоопторду көрүүгө болот.",
    ],
    implementation: [
      "A typed question bank keeps each question and its answer options together across languages. The browser calculates the score and remembers the language preference locally. A server handler forwards result notifications through Telegram.",
      "Tiplashtirilgan savollar bankida har bir savol va javob variantlari turli tillarda birga saqlanadi. Brauzer ballni hisoblaydi va til tanlovini qurilmada saqlaydi. Server natija haqidagi xabarni Telegram orqali yuboradi.",
      "В типизированном банке вопросов для каждого вопроса собраны варианты ответов на разных языках. Браузер подсчитывает баллы и сохраняет выбор языка локально. Серверный обработчик передаёт уведомления о результатах через Telegram.",
      "Типтештирилген суроолор жыйнагында ар бир суроо жана анын жооптору бир нече тилде сакталат. Браузер упайды эсептеп, тил тандоосун түзмөккө сактайт. Сервер жыйынтык тууралуу билдирүүнү Telegram аркылуу жөнөтөт.",
    ],
  },
  {
    slug: "agency-platform",
    title: "Bytwise Agency",
    category: "business-software",
    cover: "bytwise",
    url: "https://bytwise.asia",
    stack: [
      "Next.js",
      "TypeScript",
      "Cloudflare R2",
      "next-intl",
      "MongoDB",
      "Mongoose",
      "Zod",
      "Telegram Bot API",
      "Vitest",
    ],
    venture: {
      slug: "bytwise",
      category: [
        "Digital agency",
        "Raqamli agentlik",
        "Цифровое агентство",
        "Санарип агенттиги",
      ],
    },
    summary: [
      "I founded Bytwise Agency. Its multilingual platform presents our services and client work, with a CMS for editors and Telegram delivery for new inquiries.",
      "Men Bytwise Agency asoschisiman. Agentlikning ko‘p tilli sayti xizmatlarimiz va mijozlar uchun ishlarimizni tanishtiradi. Kontent CMS orqali boshqariladi, murojaatlar Telegram orqali keladi.",
      "Я основал Bytwise Agency. На многоязычном сайте агентства представлены наши услуги и работы для клиентов. Редакторы работают в CMS, а заявки поступают в Telegram.",
      "Мен Bytwise Agency агенттигин негиздегем. Агенттиктин көп тилдүү сайты кызматтарыбызды жана кардарлар үчүн аткарган иштерибизди көрсөтөт. Редакторлор CMS колдонот, кайрылуулар Telegram аркылуу келет.",
    ],
    purpose: [
      "As founder, I needed a place for prospective clients to understand our services, review work and contact the agency. The website connects that public experience to the team’s publishing and inquiry workflows.",
      "Asoschi sifatida mijozlar xizmatlarimizni tushunishi, ishlarimiz bilan tanishishi va agentlikka murojaat qilishi uchun sayt kerak edi. Sayt bu jarayonni jamoaning nashr qilish va murojaatlarni qabul qilish ishlari bilan bog‘laydi.",
      "Как основателю мне нужен был сайт, где потенциальные клиенты могли бы изучить услуги, посмотреть работы и связаться с агентством. Сайт связывает эту задачу с публикацией материалов и обработкой заявок внутри команды.",
      "Негиздөөчү катары мага кардарлар кызматтарыбызды түшүнүп, иштерибизди көрүп, агенттикке кайрыла турган сайт керек эле. Сайт бул мүмкүнчүлүктөрдү команданын материал жарыялоо жана кайрылууларды кабыл алуу иштери менен байланыштырат.",
    ],
    interface: [
      "Visitors browse localized service and project pages before sending a brief. Authorized editors can publish service descriptions and portfolio entries through the CMS.",
      "Saytga kirgan mijoz o‘z tilida xizmatlar va loyihalar bilan tanishib, topshiriq yuborishi mumkin. Ruxsat berilgan muharrirlar xizmat tavsiflari va portfolio ishlarini CMS orqali e’lon qiladi.",
      "Посетитель может изучить услуги и проекты на своём языке, а затем отправить описание задачи. Редакторы с правами доступа публикуют описания услуг и работы в портфолио через CMS.",
      "Конок кызматтарды жана долбоорлорду өз тилинде карап, андан соң тапшырмасын жөнөтө алат. Уруксаты бар редакторлор кызматтардын сүрөттөмөлөрүн жана портфолио иштерин CMS аркылуу жарыялашат.",
    ],
    implementation: [
      "Next.js and next-intl serve the multilingual site. Cloudflare R2 stores uploaded media. The application validates inquiries with Zod, stores them in MongoDB through Mongoose and notifies the team through Telegram. Vitest coverage includes authorization and notification handling.",
      "Ko‘p tilli sayt Next.js va next-intl asosida ishlaydi. Yuklangan mediafayllar Cloudflare R2’da saqlanadi. Ilova murojaatlarni Zod orqali tekshiradi, Mongoose yordamida MongoDB’ga saqlaydi va jamoaga Telegram orqali xabar beradi. Vitest testlari kirish huquqlari va bildirishnomalarni qayta ishlashni qamrab oladi.",
      "Многоязычный сайт работает на Next.js и next-intl. Загруженные медиафайлы хранятся в Cloudflare R2. Приложение проверяет заявки с помощью Zod, сохраняет их в MongoDB через Mongoose и уведомляет команду в Telegram. В наборе Vitest есть тесты проверки прав доступа и обработки уведомлений.",
      "Көп тилдүү сайт Next.js жана next-intl менен иштейт. Жүктөлгөн медиафайлдар Cloudflare R2 сактагычында сакталат. Тиркеме кайрылууларды Zod менен текшерип, Mongoose аркылуу MongoDB ичине сактайт жана командага Telegram аркылуу кабар берет. Vitest тесттери кирүү укуктарын жана билдирүүлөрдү иштетүүнү камтыйт.",
    ],
  },
  {
    slug: "academy-lms",
    title: "Ungarov Academy",
    category: "education",
    cover: "ungarov-academy",
    url: "https://ungarovacademy.uz",
    repository: "https://github.com/jasurungarov/ungarov.academy",
    stack: ["Next.js", "TypeScript", "Clerk", "MongoDB", "Mongoose", "Stripe"],
    venture: {
      slug: "ungarov-academy",
      category: [
        "Online academy",
        "Onlayn akademiya",
        "Онлайн-академия",
        "Онлайн академия",
      ],
    },
    summary: [
      "I founded Ungarov Academy. Its multilingual learning platform brings course publishing, instructor dashboards, paid access and lesson progress into one place.",
      "Men Ungarov Academy asoschisiman. Akademiyaning ko‘p tilli ta’lim platformasi kurs nashri, o‘qituvchi kabineti, pulli kirish va o‘quvchining darslardagi natijalarini birlashtiradi.",
      "Я основал Ungarov Academy. Многоязычная образовательная платформа объединяет публикацию курсов, кабинеты преподавателей, платный доступ и учёт пройденных уроков.",
      "Мен Ungarov Academy академиясын негиздегем. Көп тилдүү окуу платформасы курстарды жарыялоону, окутуучунун кабинетин, акы төлөнүүчү мүмкүнчүлүктөрдү жана сабактардын өтүлүшүн бириктирет.",
    ],
    purpose: [
      "The academy needs to support both the person teaching a course and the person taking it. As founder, I brought the catalog, course administration and learner experience together in one LMS.",
      "Akademiya kurs yaratayotgan o‘qituvchiga ham, uni o‘tayotgan o‘quvchiga ham xizmat qilishi kerak. Asoschi sifatida kurslar katalogi, boshqaruv va o‘qish jarayonini bitta LMS’da birlashtirdim.",
      "Платформа должна помогать как преподавателю, так и слушателю курса. Как основатель я объединил каталог, управление курсами и процесс обучения в одной LMS.",
      "Академия курсту даярдаган окутуучуга да, аны окуган адамга да кызмат кылышы керек. Негиздөөчү катары мен каталогду, курстарды башкарууну жана окуу процессин бир LMS ичинде бириктирдим.",
    ],
    interface: [
      "Students browse the localized catalog and track completed lessons. Instructors organize a curriculum into sections and lessons in their dashboard. Administrators have a separate area for managing the platform.",
      "O‘quvchilar katalogni o‘z tilida ko‘radi va o‘tilgan darslarni kuzatadi. O‘qituvchi kabinetida kurs dasturini bo‘lim va darslarga ajratadi. Administratorlar platformani alohida boshqaruv qismidan boshqaradi.",
      "Слушатели просматривают каталог на своём языке и отслеживают пройденные уроки. В кабинете преподавателя программа делится на разделы и уроки. Для администраторов предусмотрен отдельный раздел управления.",
      "Окуучулар каталогду өз тилинде карап, өткөн сабактарын көрүшөт. Окутуучу кабинетинде курсту бөлүмдөргө жана сабактарга бөлөт. Администраторлор платформаны өзүнчө бөлүм аркылуу башкарышат.",
    ],
    implementation: [
      "Next.js checks Clerk identity and distinguishes instructor and administrator access. Mongoose models in MongoDB represent courses and learner records. The Stripe integration calculates the amount on the server and checks the purchaser’s account before recording a purchase.",
      "Next.js ilovasi Clerk orqali foydalanuvchini aniqlab, o‘qituvchi va administrator huquqlarini ajratadi. MongoDB’dagi Mongoose modellari kurslar va o‘quvchi yozuvlarini saqlaydi. Stripe integratsiyasi summani serverda hisoblaydi va xaridni qayd etishdan oldin xaridor akkauntini tekshiradi.",
      "Приложение на Next.js определяет пользователя через Clerk и разграничивает доступ преподавателей и администраторов. Модели Mongoose в MongoDB описывают курсы и записи об обучении. Интеграция со Stripe рассчитывает сумму на сервере и проверяет аккаунт покупателя перед записью покупки.",
      "Next.js тиркемеси Clerk аркылуу колдонуучуну аныктап, окутуучу менен администратордун укуктарын ажыратат. MongoDB ичиндеги Mongoose моделдери курстарды жана окуу жазууларын сактайт. Stripe интеграциясы сумманы серверде эсептеп, сатып алууну каттоодон мурун алуучунун аккаунтун текшерет.",
    ],
  },
];

export function portfolioEntries(
  locale: Locale,
  categoryLabel: (category: string, locale: Locale) => string,
): Entry[] {
  const index = locales.indexOf(locale);
  return studies.flatMap((study) => {
    const body = (["purpose", "interface", "implementation"] as const)
      .map((key) => `## ${headings[key][index]}\n\n${study[key][index]}`)
      .join("\n\n");
    const project = entrySchema.parse({
      kind: "project",
      locale,
      slug: study.slug,
      title: study.title,
      summary: study.summary[index],
      category: categoryLabel(study.category, locale),
      image: `/images/project-${study.cover}.webp`,
      tags: study.stack,
      url: study.url,
      repository: study.repository,
      body,
      published: true,
    });
    return study.venture
      ? [
          project,
          {
            ...project,
            kind: "venture" as const,
            slug: study.venture.slug,
            category: study.venture.category[index],
            body: "",
          },
        ]
      : [project];
  });
}

export const ventureStudies = new Map(
  studies.flatMap((study) =>
    study.venture ? [[study.venture.slug, study.slug] as const] : [],
  ),
);

const projectFacts = {
  developer: ["Developer", "Dasturchi", "Разработчик", "Иштеп чыгуучу"],
  thesis: [
    "Thesis author",
    "Bitiruv ishi muallifi",
    "Автор выпускной работы",
    "Бүтүрүү ишинин автору",
  ],
  founder: [
    "Founder and developer",
    "Asoschi va dasturchi",
    "Основатель и разработчик",
    "Негиздөөчү жана иштеп чыгуучу",
  ],
  live: ["Public website", "Ochiq sayt", "Открытый сайт", "Ачык сайт"],
  testMode: [
    "Public test mode",
    "Ochiq sinov rejimi",
    "Открытое тестирование",
    "Ачык сыноо режими",
  ],
  signIn: [
    "Sign-in page online",
    "Kirish sahifasi ochiq",
    "Доступна страница входа",
    "Кирүү барагы ачык",
  ],
} satisfies Record<string, Translation>;

export function projectAttribution(entry: Entry, locale: Locale) {
  const study = studies.find(
    (item) => item.slug === entry.slug && item.url === entry.url,
  );
  if (!study) return;
  const index = locales.indexOf(locale);
  const role = study.venture
    ? "founder"
    : study.slug === "interact"
      ? "thesis"
      : "developer";
  const access =
    study.slug === "academy-lms"
      ? "testMode"
      : ["crm-system", "interact"].includes(study.slug)
        ? "signIn"
        : "live";
  return `${projectFacts[role][index]} · ${projectFacts[access][index]}`;
}
