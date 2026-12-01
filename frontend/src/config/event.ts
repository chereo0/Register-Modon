/** Event facts taken from the Modon Industrial Excellence Award final report (2nd edition). */
export const EVENT = {
  name: "جائزة مدن للتميز الصناعي",
  nameEn: "Modon Industrial Excellence Award",
  edition: "النسخة الثانية",
  organizer: "الهيئة السعودية للمدن الصناعية ومناطق التقنية «مدن»",
  organizerEn: "Saudi Authority for Industrial Cities and Technology Zones (MODON)",
  date: "22 ديسمبر 2025",
  dateEn: "22 December 2025",
  venue: "هيلتون غرناطة، الرياض",
  venueEn: "Hilton Granada, Riyadh",
  editionEn: "2nd edition",
  sessions: [
    {
      key: "morning",
      title: "الفترة الصباحية",
      text: "ورش عمل تدريبية",
      time: "9 صباحًا – 1 مساءً",
      timeEn: "9 AM – 1 PM",
      icon: "sun" as const,
    },
    {
      key: "evening",
      title: "الفترة المسائية",
      text: "الحفل وإعلان الفائزين",
      time: "7 مساءً – 9 مساءً",
      timeEn: "7 – 9 PM",
      icon: "moon" as const,
    },
  ],
} as const;
