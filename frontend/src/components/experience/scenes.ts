/**
 * Content of the full-screen experience. Wording follows award.modon.gov.sa (reproduced with the
 * owner's authorisation); the pictures in public/assets/scenes are MODON's.
 */
export interface Scene {
  id: "home" | "about" | "goals" | "tracks" | "register";
  /** short name in the side list and on the portal card */
  name: string;
  title: string;
  lead: string;
  image: string;
  imageMobile?: string;
  /** CSS object-position keeping the subject in view when the picture is cropped */
  focus: string;
  facts: [string, string][];
}

export const SCENES: Scene[] = [
  {
    id: "home",
    name: "الرئيسية",
    title: "جائزة مدن",
    lead: "للتميز الصناعي",
    image: "/assets/scenes/stage.webp",
    imageMobile: "/assets/scenes/stage-mobile.webp",
    focus: "50% 50%",
    facts: [
      ["الدورة", "الثالثة"],
      ["عام الدورة", "2026"],
      ["فئات المصانع", "3 فئات"],
      ["مسارات رواد الصناعة", "3 مسارات"],
    ],
  },
  {
    id: "about",
    name: "عن الجائزة",
    title: "عن الجائزة",
    lead: "منصة وطنية تحتفي برواد التميز الصناعي",
    image: "/assets/scenes/about.webp",
    focus: "34% 50%",
    facts: [
      ["المبادرة", "مبادرة وطنية ترسّخ أثرًا صناعيًا مستدامًا"],
      ["من تكرّم", "المنشآت والأفراد الذين يقودون التميز الصناعي"],
      ["المجالات", "الابتكار، الاستدامة، التحول الصناعي، تنمية القدرات"],
    ],
  },
  {
    id: "goals",
    name: "الأهداف",
    title: "الأهداف",
    lead: "ستة أهداف لقطاع صناعي يقود المستقبل",
    image: "/assets/scenes/goals.webp",
    focus: "30% 40%",
    facts: [
      ["التميز", "تعزيز التميز التشغيلي والمؤسسي"],
      ["التنافسية", "رفع جاهزية المنشآت وتحسين تنافسيتها"],
      ["التكامل", "تعزيز التكامل مع الجهات الصناعية والتنظيمية"],
      ["الابتكار", "تحفيز تبني الجودة والاستدامة والابتكار"],
      ["النماذج", "إبراز النماذج والتجارب المتميزة"],
      ["المعرفة", "نشر أفضل الممارسات الصناعية"],
    ],
  },
  {
    id: "tracks",
    name: "المسارات",
    title: "المسارات",
    lead: "تسعة مسارات تغطي أبعاد التميز الصناعي",
    image: "/assets/scenes/tracks.webp",
    focus: "62% 50%",
    facts: [
      ["المصانع", "الاستدامة البيئية · تنمية القدرات البشرية · مرونة سلاسل الإمداد"],
      ["", "المسؤولية المجتمعية · الابتكار الصناعي · حلول التصنيع المتقدم"],
      ["رواد الصناعة", "القيادة في الصناعة · المرأة في الصناعة · صانع التميز الصناعي"],
    ],
  },
  {
    id: "register",
    name: "التسجيل",
    title: "سجّل الآن",
    lead: "أرسل طلبك وتابع حالته برقم المرجع",
    image: "/assets/scenes/register.webp",
    focus: "35% 50%",
    facts: [],
  },
];

/** The client's page (/client) ends with the links to send, in place of the registration form. */
export const CLIENT_SCENES: Scene[] = SCENES.map((scene) =>
  scene.id === "register"
    ? { ...scene, name: "الروابط", title: "الروابط", lead: "انسخ رابط كل فئة وأرسله للمعنيين بها" }
    : scene,
);
