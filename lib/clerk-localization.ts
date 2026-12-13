import { enUS, ruRU } from "@clerk/localizations";
import type { Locale } from "./routes";
// Clerk supplies English and Russian. These overrides cover the sign-in,
// verification and password-recovery screens used by this private workspace.
export function clerkLocalization(locale: Locale) {
  if (locale === "en") return enUS;
  if (locale === "ru") return ruRU;
  const uz = locale === "uz";
  const t = (a: string, b: string) => (uz ? a : b);
  const code = t("Tasdiqlash kodi", "Текшерүү коду"),
    resend = t(
      "Kod kelmadimi? Qayta yuborish",
      "Код келген жокпу? Кайра жөнөтүү",
    ),
    subtitle = t(
      "{{applicationName}} ilovasiga kirish uchun",
      "{{applicationName}} колдонмосуна кирүү үчүн",
    );
  const emailCode = {
    formTitle: code,
    resendButton: resend,
    subtitle,
    title: t("Pochtangizni tekshiring", "Почтаңызды текшериңиз"),
  };
  const phoneCode = {
    formTitle: code,
    resendButton: resend,
    subtitle,
    title: t("Telefoningizni tekshiring", "Телефонуңузду текшериңиз"),
  };
  const passwordTitle = t("Parolingizni kiriting", "Сырсөзүңүздү киргизиңиз");
  return {
    ...enUS,
    locale: uz ? "uz-UZ" : "ky-KG",
    userButton: {
      action__addAccount: t("Hisob qo‘shish", "Аккаунт кошуу"),
      action__closeUserMenu: t(
        "Hisob menyusini yopish",
        "Аккаунт менюсун жабуу",
      ),
      action__manageAccount: t("Hisobni boshqarish", "Аккаунтту башкаруу"),
      action__openUserMenu: t("Hisob menyusini ochish", "Аккаунт менюсун ачуу"),
      action__signOut: t("Chiqish", "Чыгуу"),
      action__signOutAll: t(
        "Barcha hisoblardan chiqish",
        "Бардык аккаунттардан чыгуу",
      ),
    },
    backButton: t("Orqaga", "Артка"),
    dividerText: t("yoki", "же"),
    formButtonPrimary: t("Davom etish", "Улантуу"),
    formButtonPrimary__verify: t("Tasdiqlash", "Ырастоо"),
    formFieldAction__forgotPassword: t(
      "Parolni unutdingizmi?",
      "Сырсөздү унуттуңузбу?",
    ),
    formFieldLabel__emailAddress: t("Elektron pochta", "Электрондук почта"),
    formFieldLabel__emailAddress_username: t(
      "Elektron pochta yoki foydalanuvchi nomi",
      "Почта же колдонуучунун аты",
    ),
    formFieldLabel__username: t("Foydalanuvchi nomi", "Колдонуучунун аты"),
    formFieldLabel__password: t("Parol", "Сырсөз"),
    formFieldLabel__newPassword: t("Yangi parol", "Жаңы сырсөз"),
    formFieldLabel__confirmPassword: t(
      "Parolni takrorlang",
      "Сырсөздү кайталаңыз",
    ),
    formFieldLabel__phoneNumber: t("Telefon raqami", "Телефон номери"),
    formFieldLabel__backupCode: t("Zaxira kod", "Камдык код"),
    formFieldInputPlaceholder__emailAddress: t(
      "Email manzilingizni kiriting",
      "Почта дарегиңизди киргизиңиз",
    ),
    formFieldInputPlaceholder__emailAddress_username: t(
      "Email yoki foydalanuvchi nomini kiriting",
      "Почта же колдонуучунун атын киргизиңиз",
    ),
    formFieldInputPlaceholder__password: passwordTitle,
    formFieldInputPlaceholder__phoneNumber: t(
      "Telefon raqamingizni kiriting",
      "Телефон номериңизди киргизиңиз",
    ),
    formFieldInputPlaceholder__backupCode: t(
      "Zaxira kodni kiriting",
      "Камдык кодду киргизиңиз",
    ),
    socialButtonsBlockButton: t(
      "{{provider|titleize}} orqali kirish",
      "{{provider|titleize}} аркылуу кирүү",
    ),
    signInEnterPasswordTitle: passwordTitle,
    lastAuthenticationStrategy: t("Oxirgi ishlatilgan", "Акыркы колдонулган"),
    footerActionLink__useAnotherMethod: t("Boshqa usul", "Башка ыкма"),
    footerPageLink__help: t("Yordam", "Жардам"),
    footerPageLink__privacy: t("Maxfiylik", "Купуялык"),
    footerPageLink__terms: t("Shartlar", "Шарттар"),
    signIn: {
      ...enUS.signIn,
      start: {
        ...enUS.signIn?.start,
        title: t(
          "{{applicationName}} ilovasiga kirish",
          "{{applicationName}} колдонмосуна кирүү",
        ),
        titleCombined: subtitle,
        subtitle: t(
          "Xush kelibsiz. Davom etish uchun tizimga kiring.",
          "Кош келиңиз. Улантуу үчүн кириңиз.",
        ),
        actionText: t("Hisobingiz yo‘qmi?", "Аккаунтуңуз жокпу?"),
        actionLink: t("Ro‘yxatdan o‘tish", "Катталуу"),
        actionLink__use_email: t("Elektron pochta orqali", "Почта аркылуу"),
        actionLink__use_email_username: t(
          "Email yoki foydalanuvchi nomi",
          "Почта же колдонуучунун аты",
        ),
        actionLink__use_phone: t("Telefon orqali", "Телефон аркылуу"),
        actionLink__use_username: t(
          "Foydalanuvchi nomi orqali",
          "Колдонуучунун аты аркылуу",
        ),
        actionLink__use_passkey: t(
          "Kirish kalitidan foydalanish",
          "Кирүү ачкычын колдонуу",
        ),
      },
      password: {
        title: passwordTitle,
        subtitle: t(
          "Hisobingiz parolini kiriting",
          "Аккаунтуңуздун сырсөзүн киргизиңиз",
        ),
        actionLink: t("Boshqa usul", "Башка ыкма"),
      },
      emailCode,
      emailCodeMfa: emailCode,
      phoneCode,
      phoneCodeMfa: phoneCode,
      backupCodeMfa: {
        title: t("Zaxira kodni kiriting", "Камдык кодду киргизиңиз"),
        subtitle: t(
          "Ikki bosqichli himoyani sozlashda olingan koddan foydalaning.",
          "Эки баскычтуу коргоону орнотууда алынган кодду колдонуңуз.",
        ),
      },
      totpMfa: {
        formTitle: code,
        title: t("Ikki bosqichli tasdiqlash", "Эки баскычтуу текшерүү"),
        subtitle: t(
          "Tasdiqlash ilovasidagi kodni kiriting.",
          "Текшерүү колдонмосундагы кодду киргизиңиз.",
        ),
      },
      forgotPassword: {
        formTitle: code,
        resendButton: resend,
        title: t("Parolni tiklash", "Сырсөздү калыбына келтирүү"),
        subtitle: t("Parolni tiklash uchun", "Сырсөздү калыбына келтирүү үчүн"),
        subtitle_email: t(
          "Pochtangizga kelgan kodni kiriting",
          "Почтаңызга келген кодду киргизиңиз",
        ),
        subtitle_phone: t(
          "Telefoningizga kelgan kodni kiriting",
          "Телефонуңузга келген кодду киргизиңиз",
        ),
      },
      resetPassword: {
        formButtonPrimary: t("Parolni yangilash", "Сырсөздү жаңылоо"),
        requiredMessage: t(
          "Xavfsizlik uchun parolingizni yangilang.",
          "Коопсуздук үчүн сырсөзүңүздү жаңылаңыз.",
        ),
        successMessage: t(
          "Parol yangilandi. Kirish amalga oshirilmoqda.",
          "Сырсөз жаңыланды. Кирүү аткарылууда.",
        ),
        title: t("Yangi parol", "Жаңы сырсөз"),
      },
      newDeviceVerificationNotice: t(
        "Yangi qurilmadan kirmoqdasiz. Hisobingizni himoyalash uchun tasdiqlash kerak.",
        "Жаңы түзмөктөн кирип жатасыз. Аккаунтту коргоо үчүн текшерүү керек.",
      ),
    },
  };
}
