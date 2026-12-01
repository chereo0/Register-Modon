import type { CategoryConfig, CategoryId, FieldConfig } from "@/types";

/** Fields shared by every registration category. */
const commonFields: FieldConfig[] = [
  {
    name: "fullName",
    label: "الاسم الكامل",
    type: "text",
    required: true,
    step: 1,
    placeholder: "الاسم كما سيظهر على بطاقة الدخول",
    autoComplete: "name",
    maxLength: 80,
  },
  {
    name: "email",
    label: "البريد الإلكتروني",
    type: "email",
    required: true,
    step: 1,
    placeholder: "name@company.com",
    hint: "سيتم إرسال تأكيد التسجيل إلى هذا البريد.",
    autoComplete: "email",
    maxLength: 120,
  },
  {
    name: "mobile",
    label: "رقم الجوال",
    type: "tel",
    required: true,
    step: 1,
    placeholder: "05xxxxxxxx",
    hint: "رقم جوال سعودي، مثال: 0501234567",
    autoComplete: "tel",
    maxLength: 20,
  },
  {
    name: "organization",
    label: "الجهة / الشركة",
    type: "text",
    required: true,
    step: 1,
    placeholder: "اسم الجهة أو الشركة",
    autoComplete: "organization",
    maxLength: 100,
  },
  {
    name: "jobTitle",
    label: "المسمى الوظيفي",
    type: "text",
    required: true,
    step: 1,
    placeholder: "المسمى الوظيفي",
    autoComplete: "organization-title",
    maxLength: 80,
  },
];

export const categories: Record<CategoryId, CategoryConfig> = {
  guests: {
    id: "guests",
    code: "GST",
    route: "/register/guests",
    icon: "users",
    title: "تسجيل الضيوف",
    heroTitle: "تسجيل ضيوف الحفل",
    intro: "نرحب بكم ضيوفًا في حفل جائزة مدن للتميز الصناعي.",
    description:
      "سجّلوا بياناتكم للحصول على رمز دخول QR خاص بكم لحضور حفل إعلان الفائزين.",
    highlights: [
      {
        icon: "moon",
        title: "حفل إعلان الفائزين",
        text: "الفترة المسائية من 7 إلى 9 مساءً في هيلتون غرناطة.",
      },
      {
        icon: "qr",
        title: "رمز دخول شخصي",
        text: "رمز QR فريد يُعرض عند البوابة لتسريع الدخول.",
      },
      {
        icon: "badge",
        title: "استقبال وتجليس",
        text: "فريق مراسم وبروتوكول لاستقبالكم وإرشادكم إلى مقاعدكم.",
      },
    ],
    securityLabel: "يتطلب رمز دعوة",
    securityNote:
      "التسجيل للضيوف المدعوين فقط. يُراجَع رمز الدعوة وتُفعَّل بطاقة الدخول بعد الاعتماد.",
    successNote:
      "بعد اعتماد طلبك يُفعَّل رمز QR الخاص بك، ويمكنك متابعة الحالة من صفحة «متابعة الطلب» باستخدام رقم المرجع.",
    fields: [
      ...commonFields,
      {
        name: "guestType",
        label: "نوع الضيف",
        type: "select",
        required: true,
        step: 2,
        options: [
          { value: "government", label: "جهة حكومية" },
          { value: "private-sector", label: "القطاع الخاص" },
          { value: "partner", label: "شريك / راعٍ" },
          { value: "other", label: "أخرى" },
        ],
      },
      {
        name: "invitationCode",
        sensitive: true,
        label: "رمز الدعوة",
        type: "text",
        required: true,
        step: 2,
        placeholder: "الرمز المذكور في بطاقة الدعوة",
        hint: "الرمز الموجود في بطاقة الدعوة التي وصلتك.",
        maxLength: 40,
      },
      {
        name: "invitedBy",
        label: "جهة الدعوة",
        type: "text",
        required: false,
        step: 2,
        placeholder: "اسم الجهة أو الشخص الذي وجّه الدعوة (اختياري)",
        maxLength: 100,
      },
    ],
  },

  nominees: {
    id: "nominees",
    code: "NOM",
    route: "/register/nominees",
    icon: "award",
    title: "تسجيل المرشحين",
    heroTitle: "تسجيل المرشحين للجائزة",
    intro: "نشكركم على ترشحكم لجائزة مدن للتميز الصناعي.",
    description:
      "سجّلوا بياناتكم للحصول على رمز دخول QR بعد اعتماد طلبكم.",
    highlights: [
      {
        icon: "sun",
        title: "الفترة الصباحية",
        text: "ورش عمل تدريبية من 9 صباحًا إلى 1 مساءً.",
      },
      {
        icon: "moon",
        title: "الفترة الرئيسية",
        text: "الحفل وإعلان الفائزين من 7 إلى 9 مساءً.",
      },
      {
        icon: "qr",
        title: "رمز دخول QR",
        text: "يُصدر لكل مرشح رمز دخول فريد بعد إتمام التسجيل.",
      },
    ],
    securityLabel: "يتطلب رقم الترشح",
    securityNote:
      "تُطابَق بياناتك مع قائمة المرشحين المعتمدة، وتُفعَّل بطاقة الدخول بعد الاعتماد.",
    successNote:
      "بعد مطابقة بياناتك مع قائمة المرشحين يُفعَّل رمز QR، ويمكنك متابعة الحالة من صفحة «متابعة الطلب».",
    fields: [
      ...commonFields,
      {
        name: "session",
        label: "الفترة",
        type: "select",
        required: true,
        step: 2,
        isSession: true,
        options: [
          { value: "main", label: "الفترة الرئيسية — الحفل وإعلان الفائزين (7 – 9 مساءً)" },
          { value: "morning", label: "الفترة الصباحية — ورش العمل (9 صباحًا – 1 مساءً)" },
        ],
      },
      {
        name: "nominationCategory",
        label: "فئة الترشح",
        type: "select",
        required: true,
        step: 2,
        options: [
          { value: "industry-leaders", label: "فئة رواد الصناعة" },
          { value: "small-medium", label: "فئة المصانع الصغيرة والمتوسطة" },
          { value: "large-factories", label: "فئة المصانع الكبيرة" },
          { value: "core-industries", label: "فئة الصناعات الأساسية" },
        ],
      },
      {
        name: "nominationRef",
        sensitive: true,
        label: "رقم طلب الترشح",
        type: "text",
        required: true,
        step: 2,
        placeholder: "الرقم المرسل عند التقديم على الجائزة",
        maxLength: 40,
      },
      {
        name: "facilityName",
        label: "اسم المنشأة المرشحة",
        type: "text",
        required: true,
        step: 2,
        placeholder: "اسم المنشأة كما وردت في طلب الترشح",
        maxLength: 120,
      },
    ],
  },

  media: {
    id: "media",
    code: "MED",
    route: "/register/media",
    icon: "camera",
    title: "تسجيل الإعلاميين",
    heroTitle: "تسجيل الفريق الإعلامي",
    intro: "للصحفيين والمصورين والعاملين في الإعلام المعتمدين.",
    description:
      "سجّلوا بياناتكم للحصول على تصريح التغطية الإعلامية للحفل.",
    highlights: [
      {
        icon: "camera",
        title: "تغطية إعلامية",
        text: "ركن إعلامي وغرفة مخصصة للفريق الإعلامي.",
      },
      {
        icon: "shield",
        title: "تصريح معتمد",
        text: "الدخول بتصريح QR مرتبط بتسجيلكم لضمان التنظيم والأمان.",
      },
      {
        icon: "mail",
        title: "تأكيد عبر البريد",
        text: "تصلكم رسالة تأكيد تتضمن بيانات الدخول.",
      },
    ],
    securityLabel: "يتطلب اعتماد الإعلام",
    securityNote:
      "لا يُفعَّل تصريح الإعلام تلقائيًا. يراجع فريق الإعلام بطاقتك الصحفية ومؤسستك قبل الاعتماد.",
    successNote:
      "بعد اعتماد فريق الإعلام لطلبك يُفعَّل التصريح، ويمكنك متابعة الحالة من صفحة «متابعة الطلب». أحضر بطاقتك الصحفية يوم الحدث.",
    fields: [
      ...commonFields,
      {
        name: "mediaOrganization",
        label: "المؤسسة الإعلامية",
        type: "text",
        required: true,
        step: 2,
        placeholder: "اسم الصحيفة / القناة / الوكالة",
        maxLength: 100,
      },
      {
        name: "mediaRole",
        label: "الدور الإعلامي",
        type: "select",
        required: true,
        step: 2,
        options: [
          { value: "journalist", label: "صحفي / مراسل" },
          { value: "photographer", label: "مصور فوتوغرافي" },
          { value: "videographer", label: "مصور فيديو" },
          { value: "producer", label: "منتج / مخرج" },
          { value: "technician", label: "فني / مساعد" },
        ],
      },
      {
        name: "pressCardNumber",
        sensitive: true,
        label: "رقم البطاقة الصحفية / التصريح الإعلامي",
        type: "text",
        required: true,
        step: 2,
        placeholder: "رقم البطاقة أو ترخيص المؤسسة",
        hint: "سيُراجَع هذا الرقم يدويًا قبل اعتماد التصريح.",
        maxLength: 40,
      },
      {
        name: "equipment",
        label: "المعدات",
        type: "textarea",
        required: false,
        step: 2,
        placeholder: "مثال: كاميرا + حامل ثلاثي + ميكروفون (اختياري)",
        hint: "اذكر المعدات التي ستحضرها للتغطية.",
        maxLength: 300,
      },
    ],
  },
};

export const categoryList: CategoryConfig[] = [
  categories.guests,
  categories.nominees,
  categories.media,
];
