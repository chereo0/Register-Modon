/**
 * Copy for the scroll story that opens the registration pages.
 * - "صنّاع التميّز" is the official slogan (Brand Guidelines, section 4.1).
 * - The five tracks are the award's real tracks from the final report (slide "فئات ومسارات الجائزة").
 * The remaining lines are working copy — edit freely.
 */
export const STORY = {
  intro: { kicker: "النسخة الثانية", hint: "مرّر أو استخدم الأسهم ↓ ↑" },
  slogan: { line1: "صنّاع", line2: "التميّز" },
  sloganSub: "نحتفي بمن يصنعون مستقبل الصناعة في المملكة",
  tracksTitle: "مسارات الجائزة الخمسة",
  skip: "تخطّي المقدمة",
  prevScene: "المشهد السابق",
  nextScene: "المشهد التالي",
  scenes: ["المقدمة", "الشعار", "المسارات", "التسجيل"],
} as const;

export type TrackIcon = "leaf" | "bulb" | "cpu" | "handshake" | "cap";

export const TRACKS: { label: string; icon: TrackIcon }[] = [
  { label: "الاستدامة البيئية", icon: "leaf" },
  { label: "الابتكار الصناعي", icon: "bulb" },
  { label: "التحول نحو الثورة الصناعية 4.0", icon: "cpu" },
  { label: "المسؤولية المجتمعية", icon: "handshake" },
  { label: "تنمية القدرات البشرية", icon: "cap" },
];
