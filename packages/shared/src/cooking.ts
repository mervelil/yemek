/** Yaygın malzemeler için ikon. Bulunamazsa genel bir kavanoz ikonu döner. */
const EMOJI: [RegExp, string][] = [
  [/^tuz|salça/, "🧂"],
  [/yumurta/, "🥚"], [/domates/, "🍅"], [/biber/, "🫑"], [/soğan/, "🧅"], [/sarımsak/, "🧄"],
  [/patates/, "🥔"], [/patlıcan/, "🍆"], [/kabak/, "🥒"], [/salatalık|hıyar/, "🥒"], [/havuç/, "🥕"],
  [/mantar/, "🍄"], [/ıspanak|marul|roka|maydanoz|dereotu|nane|yeşillik/, "🥬"], [/brokoli|karnabahar/, "🥦"],
  [/mısır/, "🌽"], [/limon/, "🍋"], [/elma/, "🍎"], [/muz/, "🍌"], [/çilek/, "🍓"], [/portakal|mandalina/, "🍊"],
  [/kıyma|et\b|dana|kuzu|köfte|sucuk|pastırma/, "🥩"], [/tavuk|hindi/, "🍗"], [/balık|somon|hamsi|ton/, "🐟"],
  [/karides/, "🦐"], [/peynir|kaşar|lor|hellim/, "🧀"], [/yoğurt|ayran/, "🥛"], [/süt|krema/, "🥛"],
  [/tereyağ/, "🧈"], [/pirinç|pilav/, "🍚"], [/makarna|erişte|şehriye/, "🍝"], [/bulgur|mercimek|nohut|fasulye|bakla/, "🫘"],
  [/un\b|ekmek|yufka|lavaş/, "🍞"], [/zeytin/, "🫒"], [/bal\b|pekmez/, "🍯"], [/çikolata|kakao/, "🍫"],
  [/ceviz|fındık|badem|fıstık/, "🥜"], [/avokado/, "🥑"],
];

export function ingredientEmoji(name: string): string {
  const n = name.toLocaleLowerCase("tr-TR");
  for (const [re, e] of EMOJI) if (re.test(n)) return e;
  return "🫙";
}

/** Adım metnindeki süreyi dakika olarak bulur ("25-30 dakika" → 30, "1 saat" → 60). Yoksa null. */
export function stepMinutes(step: string): number | null {
  const t = step.toLocaleLowerCase("tr-TR");
  const m = t.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*(dakika|dk|saat)/);
  if (!m) return null;
  const n = Number(m[2] ?? m[1]);
  return m[3] === "saat" ? n * 60 : n;
}

/** Tarifteki malzemelerden kaçının dolapta olduğunu verir. */
export function fridgeMatch(ingredients: { fromFridge: boolean }[]): { have: number; total: number } {
  return { have: ingredients.filter((i) => i.fromFridge).length, total: ingredients.length };
}
