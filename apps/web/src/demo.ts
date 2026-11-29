import type { Recipe, RecipeRequest, RecipeResponse } from '@buzdolabi/shared'

/** VITE_DEMO=1 ile derlenince backend yerine bu örnek tarifler gösterilir (API anahtarı gerekmez). */
export const DEMO_MODE = import.meta.env.VITE_DEMO === '1'

const SAMPLES: Recipe[] = [
  {
    title: 'Biberli Domatesli Menemen',
    description: 'Kahvaltının vazgeçilmezi; tereyağında sotelenmiş biber ve domatesle yumuşacık pişen yumurtalar.',
    category: 'Kahvaltılık',
    difficulty: 'kolay',
    prepMinutes: 5,
    cookMinutes: 12,
    servings: 2,
    ingredients: [
      { name: 'yumurta', amount: '3 adet', fromFridge: true },
      { name: 'domates', amount: '2 adet', fromFridge: true },
      { name: 'yeşil biber', amount: '2 adet', fromFridge: true },
      { name: 'tereyağı', amount: '1 yemek kaşığı', fromFridge: false },
      { name: 'tuz, karabiber, pul biber', amount: 'göz kararı', fromFridge: false },
    ],
    missingIngredients: [],
    steps: [
      'Biberleri ince halkalar halinde doğrayın, domateslerin kabuğunu soyup küçük küpler halinde kesin.',
      'Tereyağını tavada orta ateşte eritin, biberleri ekleyip 3-4 dakika yumuşayana kadar soteleyin.',
      'Domatesleri ekleyin, suyunu çekene kadar yaklaşık 5 dakika pişirin. Tuz ve karabiberle tatlandırın.',
      'Yumurtaları tavaya kırın, sarıları dağılacak şekilde hafifçe karıştırın.',
      'Yumurtalar tam katılaşmadan ocaktan alın; pul biber serpip sıcak servis edin.',
    ],
    tips: ['Yumurtayı fazla pişirmeyin, tabakta pişmeye devam eder.', 'Soğanlı seviyorsanız biberlerden önce ince doğranmış yarım soğanı kavurun.'],
  },
  {
    title: 'Yoğurtlu Patates Kızartması Salatası',
    description: 'Fırında çıtır patatesler, sarımsaklı yoğurt ve kızdırılmış biberli yağ ile pratik bir meze.',
    category: 'Meze',
    difficulty: 'kolay',
    prepMinutes: 10,
    cookMinutes: 30,
    servings: 2,
    ingredients: [
      { name: 'patates', amount: '3 orta boy', fromFridge: true },
      { name: 'yoğurt', amount: '1,5 su bardağı', fromFridge: true },
      { name: 'sarımsak', amount: '1 diş', fromFridge: false },
      { name: 'zeytinyağı', amount: '3 yemek kaşığı', fromFridge: false },
      { name: 'tereyağı', amount: '1 yemek kaşığı', fromFridge: false },
      { name: 'maydanoz', amount: 'yarım demet', fromFridge: false },
    ],
    missingIngredients: ['maydanoz'],
    steps: [
      'Fırını 200°C\'ye ısıtın. Patatesleri kabuklarıyla iyice yıkayıp küp küp doğrayın.',
      'Zeytinyağı, tuz ve kırmızı tozbiberle harmanlayıp tepsiye tek kat yayın; 25-30 dakika kızarana kadar pişirin.',
      'Yoğurdu ezilmiş sarımsak ve bir tutam tuzla çırpın.',
      'Sıcak patatesleri servis tabağına alıp üzerine yoğurdu dökün.',
      'Tereyağını pul biberle kızdırıp yoğurdun üzerine gezdirin, kıyılmış maydanozla süsleyin.',
    ],
    tips: ['Patatesleri tepside üst üste koymazsanız daha çıtır olur.'],
  },
  {
    title: 'Domates Çorbası',
    description: 'Unla hafifçe koyulaştırılmış, üzerine rendelenmiş peynirle servis edilen ev usulü çorba.',
    category: 'Çorba',
    difficulty: 'kolay',
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 4,
    ingredients: [
      { name: 'domates', amount: '4 adet', fromFridge: true },
      { name: 'un', amount: '2 yemek kaşığı', fromFridge: false },
      { name: 'tereyağı', amount: '2 yemek kaşığı', fromFridge: false },
      { name: 'su', amount: '5 su bardağı', fromFridge: false },
      { name: 'süt', amount: '1 su bardağı', fromFridge: false },
      { name: 'kaşar peyniri', amount: 'yarım su bardağı, rendelenmiş', fromFridge: true },
    ],
    missingIngredients: ['süt'],
    steps: [
      'Domatesleri rendeleyin.',
      'Tereyağını tencerede eritin, unu ekleyip kokusu çıkana kadar 2 dakika kavurun.',
      'Rendelenmiş domatesi ekleyip 3-4 dakika pişirin, ardından sıcak suyu yavaş yavaş ilave ederek karıştırın.',
      'Kaynadıktan sonra kısık ateşte 15 dakika pişirin, tuzunu ekleyip blenderdan geçirin.',
      'Sütü ekleyip bir taşım daha kaynatın. Kaselere alıp rendelenmiş peynirle servis edin.',
    ],
    tips: ['Sütü eklerken çorbayı sürekli karıştırın ki kesilmesin.', 'Süt yoksa bir kaşık yoğurtla da terbiye edebilirsiniz.'],
  },
]

export async function fetchDemoRecipes(req: RecipeRequest): Promise<RecipeResponse> {
  await new Promise((r) => setTimeout(r, 1400))
  const servings = req.servings ?? 2
  return { recipes: SAMPLES.map((r) => ({ ...r, servings })) }
}
