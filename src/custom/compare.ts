/**
 * «نسخة لاعب ولا جمهور؟» — text and images for the home comparison.
 * Edit freely. Images: public/custom/compare/ (placeholders until real fabric
 * close-ups are added — then change the paths here, e.g. "/custom/compare/player.jpg").
 */
export const COMPARE = {
  images: {
    player: "/custom/compare/player.svg",
    fan: "/custom/compare/fan.svg",
  },
  title: { ar: "نسخة لاعب ولا جمهور؟", en: "Player or fan version?" },
  intro: {
    ar: "اسحب الخط وشوف الفرق بالقماش. اختار صح من أول مرة وريّح حالك من التبديل.",
    en: "Drag the line to see the fabric up close. Pick right the first time and skip the exchange.",
  },
  points: [
    {
      label: { ar: "القَصّة", en: "Fit" },
      player: { ar: "ضيّقة على الجسم (Slim)", en: "Slim, close to the body" },
      fan: { ar: "عادية ومريحة (Regular)", en: "Regular, relaxed" },
    },
    {
      label: { ar: "القماش", en: "Fabric" },
      player: { ar: "خفيف ومسامي، بيتنفّس", en: "Light and breathable" },
      fan: { ar: "أنعم وأثقل شوي، مريح", en: "Softer, a bit heavier, comfortable" },
    },
    {
      label: { ar: "الشعار", en: "Crest" },
      player: { ar: "مطبوع حراري", en: "Heat-pressed" },
      fan: { ar: "مطرّز", en: "Embroidered" },
    },
  ],
  tip: {
    ar: "نصيحة: نسخة اللاعب ضيّقة — إذا بتحب اللبسة الواسعة كبّر مقاس واحد أو خذ نسخة الجمهور.",
    en: "Tip: the player version runs slim — size up once for a looser fit, or take the fan version.",
  },
} as const;
