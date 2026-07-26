import type { Dietary, Language } from "@/lib/guests/types";

/**
 * Plain typed He/En/Ru/Ar dictionary for the guest-facing RSVP page
 * (CON-12). No locale-framework decision baked in here — that's the CON-18
 * open TBD; this is deliberately a flat lookup table, not `next-intl`/`i18next`.
 */
export interface RsvpStrings {
  heading: string;
  subheading: string;
  yes: string;
  no: string;
  maybe: string;
  plusOnesLabel: string;
  dietaryHeading: string;
  dietaryLabels: Record<Dietary, string>;
  allergyNoteLabel: string;
  allergyNotePlaceholder: string;
  allergyWarning: string;
  languageHeading: string;
  submit: string;
  editResponse: string;
  confirmedHeading: string;
  confirmedYes: string;
  confirmedNo: string;
  confirmedMaybe: string;
  plusOnesSummary: string;
}

export const RSVP_STRINGS: Record<Language, RsvpStrings> = {
  he: {
    heading: "אישור הגעה",
    subheading: "נשמח לדעת אם תגיעו",
    yes: "מגיע/ה",
    no: "לא מגיע/ה",
    maybe: "אולי",
    plusOnesLabel: "כמה מלווים מגיעים איתך",
    dietaryHeading: "העדפות תזונה",
    dietaryLabels: {
      none: "ללא הגבלה",
      vegetarian: "צמחוני",
      vegan: "טבעוני",
      glatt: "גלאט כשר",
      "gluten-free": "ללא גלוטן",
      "kids-meal": "מנת ילדים",
      allergy: "אלרגיה",
    },
    allergyNoteLabel: "פרטי האלרגיה",
    allergyNotePlaceholder: "לדוגמה: אלרגיה לבוטנים",
    allergyWarning: "נא לפרט את האלרגיה כדי שהמטבח יוכל להיערך",
    languageHeading: "שפה",
    submit: "אישור הגעה",
    editResponse: "עריכת התשובה",
    confirmedHeading: "התשובה נשלחה!",
    confirmedYes: "מעולה, נתראה בחתונה!",
    confirmedNo: "תודה שעדכנתם אותנו.",
    confirmedMaybe: "תודה על העדכון — נשמח לתשובה סופית בהמשך.",
    plusOnesSummary: "מלווים",
  },
  en: {
    heading: "RSVP",
    subheading: "Let us know if you can make it",
    yes: "I'll be there",
    no: "Can't make it",
    maybe: "Maybe",
    plusOnesLabel: "How many guests are coming with you",
    dietaryHeading: "Dietary preferences",
    dietaryLabels: {
      none: "No restriction",
      vegetarian: "Vegetarian",
      vegan: "Vegan",
      glatt: "Glatt kosher",
      "gluten-free": "Gluten-free",
      "kids-meal": "Kids meal",
      allergy: "Allergy",
    },
    allergyNoteLabel: "Allergy details",
    allergyNotePlaceholder: "e.g. severe peanut allergy",
    allergyWarning: "Please add a note so the kitchen can prepare",
    languageHeading: "Language",
    submit: "Confirm RSVP",
    editResponse: "Edit response",
    confirmedHeading: "You're all set!",
    confirmedYes: "Wonderful — see you at the wedding!",
    confirmedNo: "Thanks for letting us know.",
    confirmedMaybe: "Thanks for the update — we'd love a final answer soon.",
    plusOnesSummary: "Plus-ones",
  },
  ru: {
    heading: "Подтверждение присутствия",
    subheading: "Дайте нам знать, сможете ли вы прийти",
    yes: "Приду",
    no: "Не смогу прийти",
    maybe: "Возможно",
    plusOnesLabel: "Сколько гостей придёт с вами",
    dietaryHeading: "Пищевые предпочтения",
    dietaryLabels: {
      none: "Без ограничений",
      vegetarian: "Вегетарианское",
      vegan: "Веганское",
      glatt: "Глат кошер",
      "gluten-free": "Без глютена",
      "kids-meal": "Детское меню",
      allergy: "Аллергия",
    },
    allergyNoteLabel: "Детали аллергии",
    allergyNotePlaceholder: "например, аллергия на арахис",
    allergyWarning: "Пожалуйста, укажите детали, чтобы кухня могла подготовиться",
    languageHeading: "Язык",
    submit: "Подтвердить",
    editResponse: "Изменить ответ",
    confirmedHeading: "Готово!",
    confirmedYes: "Отлично — увидимся на свадьбе!",
    confirmedNo: "Спасибо, что сообщили нам.",
    confirmedMaybe: "Спасибо за ответ — будем рады узнать точнее позже.",
    plusOnesSummary: "Сопровождающие",
  },
  ar: {
    heading: "تأكيد الحضور",
    subheading: "أخبرونا إذا كنتم قادرين على الحضور",
    yes: "سأحضر",
    no: "لن أتمكن من الحضور",
    maybe: "ربما",
    plusOnesLabel: "كم عدد الضيوف القادمين معك",
    dietaryHeading: "التفضيلات الغذائية",
    dietaryLabels: {
      none: "بدون قيود",
      vegetarian: "نباتي",
      vegan: "نباتي صرف",
      glatt: "غلات كوشر",
      "gluten-free": "خالٍ من الغلوتين",
      "kids-meal": "وجبة أطفال",
      allergy: "حساسية",
    },
    allergyNoteLabel: "تفاصيل الحساسية",
    allergyNotePlaceholder: "مثال: حساسية شديدة من الفول السوداني",
    allergyWarning: "الرجاء إضافة ملاحظة حتى يتمكن المطبخ من التحضير",
    languageHeading: "اللغة",
    submit: "تأكيد الحضور",
    editResponse: "تعديل الرد",
    confirmedHeading: "تم الإرسال!",
    confirmedYes: "رائع، أراكم في حفل الزفاف!",
    confirmedNo: "شكرًا لإعلامنا.",
    confirmedMaybe: "شكرًا على التحديث — يسعدنا الحصول على رد نهائي قريبًا.",
    plusOnesSummary: "المرافقون",
  },
};

const RTL_LANGUAGES: Language[] = ["he", "ar"];

export function isRtlLanguage(language: Language): boolean {
  return RTL_LANGUAGES.includes(language);
}

export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  he: "עברית",
  en: "English",
  ru: "Русский",
  ar: "العربية",
};
