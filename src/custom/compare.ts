/**
 * «نسخة لاعب ولا جمهور؟» — the home comparison slider (home/PlayerOrFan.tsx)
 * and the "What's the difference?" sheet on player / fan product pages. Edit freely.
 * Images: public/custom/compare/ (placeholders until real fabric close-ups are
 * added — then change the paths here, e.g. "/custom/compare/player.jpg").
 */
export const COMPARE = {
  images: {
    player: "/custom/compare/player.svg",
    fan: "/custom/compare/fan.svg",
  },
  link: { ar: "شو الفرق بين لاعب وجمهور؟", en: "What's the difference?", he: "מה ההבדל?" },
  title: { ar: "نسخة لاعب ولا جمهور؟", en: "Player or fan version?", he: "גרסת שחקן או אוהדים?" },
  intro: {
    ar: "اختار صح من أول مرة وريّح حالك من التبديل.",
    en: "Pick right the first time and skip the exchange.",
    he: "בחרו נכון כבר בפעם הראשונה וחסכו החלפה.",
  },
  /** Home slider only. */
  drag: {
    ar: "اسحب الخط وشوف الفرق بالقماش.",
    en: "Drag the line to see the fabric up close.",
    he: "גררו את הקו כדי לראות את הבד מקרוב.",
  },
  points: [
    {
      label: { ar: "القَصّة", en: "Fit", he: "גזרה" },
      player: { ar: "ضيّقة على الجسم (Slim)", en: "Slim, close to the body", he: "צמודה לגוף (Slim)" },
      fan: { ar: "عادية ومريحة (Regular)", en: "Regular, relaxed", he: "רגילה ונוחה (Regular)" },
    },
    {
      label: { ar: "القماش", en: "Fabric", he: "בד" },
      player: { ar: "خفيف ومسامي، بيتنفّس", en: "Light and breathable", he: "קל ונושם" },
      fan: { ar: "أنعم وأثقل شوي، مريح", en: "Softer, a bit heavier, comfortable", he: "רך יותר, קצת יותר כבד, נוח" },
    },
    {
      label: { ar: "الشعار", en: "Crest", he: "סמל" },
      player: { ar: "مطبوع حراري", en: "Heat-pressed", he: "מודבק בחום" },
      fan: { ar: "مطرّز", en: "Embroidered", he: "רקום" },
    },
  ],
  tip: {
    ar: "نصيحة: نسخة اللاعب ضيّقة — إذا بتحب اللبسة الواسعة كبّر مقاس واحد أو خذ نسخة الجمهور.",
    en: "Tip: the player version runs slim — size up once for a looser fit, or take the fan version.",
    he: "טיפ: גרסת השחקן צרה — לגזרה רחבה יותר קחו מידה אחת גדולה יותר, או את גרסת האוהדים.",
  },
} as const;
