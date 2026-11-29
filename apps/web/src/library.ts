import { inFridge, isStaple, type Diet, type Recipe, type RecipeRequest } from '@buzdolabi/shared'

/**
 * Önizleme için yerel tarif kütüphanesi. Claude'a ulaşılamadığında dolaptaki malzemelere göre puanlanır.
 * Rol: k = dolapta olmak zorunda, m = ana malzeme (eksikse alışveriş listesine girer), o = isteğe bağlı/temel.
 */
type Role = 'k' | 'm' | 'o'
interface LibRecipe {
  title: string; description: string; category: string; difficulty: Recipe['difficulty']
  prep: number; cook: number; serves: number; diets: Diet[]
  items: [name: string, amount: string, role: Role][]
  steps: string[]; tips: string[]
}

const V: Diet[] = ['vejetaryen']
const VG: Diet[] = ['vejetaryen', 'vegan']
const GF: Diet[] = ['glutensiz']

const LIB: LibRecipe[] = [
  { title: 'Biberli Domatesli Menemen', description: 'Tereyağında sotelenmiş biber ve domatesle yumuşacık pişen yumurtalar.', category: 'Kahvaltılık', difficulty: 'kolay', prep: 5, cook: 12, serves: 2, diets: [...V, ...GF],
    items: [['yumurta', '3 adet', 'k'], ['domates', '2 adet', 'k'], ['biber', '2 adet', 'm'], ['tereyağı', '1 yemek kaşığı', 'o'], ['tuz, karabiber, pul biber', 'göz kararı', 'o']],
    steps: ['Biberleri halka halka, domatesleri kabuğunu soyup küp küp doğrayın.', 'Tereyağını tavada orta ateşte eritin, biberleri 3-4 dakika soteleyin.', 'Domatesleri ekleyip suyunu çekene kadar yaklaşık 5 dakika pişirin, tuz ve karabiberle tatlandırın.', 'Yumurtaları kırın, sarıları dağılacak şekilde hafifçe karıştırın.', 'Yumurtalar tam katılaşmadan ocaktan alın, pul biber serpip servis edin.'],
    tips: ['Yumurtayı fazla pişirmeyin, tabakta pişmeye devam eder.'] },
  { title: 'Kıymalı Patates Yemeği', description: 'Salçalı sosta kıymayla birlikte yumuşayan küp patatesler; pilavın yanına tam bir ev yemeği.', category: 'Ana yemek', difficulty: 'kolay', prep: 10, cook: 35, serves: 4, diets: GF,
    items: [['kıyma', '250 gram', 'k'], ['patates', '4 orta boy', 'k'], ['soğan', '1 adet', 'm'], ['domates', '1 adet', 'o'], ['domates salçası', '1 yemek kaşığı', 'o'], ['sıvı yağ', '2 yemek kaşığı', 'o'], ['sıcak su', '2 su bardağı', 'o'], ['tuz, karabiber, pul biber', 'göz kararı', 'o']],
    steps: ['Soğanı ince doğrayın, patatesleri soyup küp küp kesin.', 'Yağı tencerede ısıtın, soğanı 3 dakika kavurun, kıymayı ekleyip suyunu çekene kadar yaklaşık 8 dakika pişirin.', 'Salçayı ve rendelenmiş domatesi ekleyip 2 dakika kavurun.', 'Patatesleri, baharatları ve sıcak suyu ekleyin; kapağı kapalı, kısık ateşte 25 dakika patatesler yumuşayana kadar pişirin.', '10 dakika dinlendirip servis edin.'],
    tips: ['Patatesleri suya koymadan önce 1 dakika kıymayla çevirirseniz dağılmazlar.'] },
  { title: 'Kıymalı Makarna', description: 'Domatesli kıyma sosuyla harmanlanan, akşam yemeği kurtaran pratik makarna.', category: 'Ana yemek', difficulty: 'kolay', prep: 5, cook: 20, serves: 3, diets: [],
    items: [['makarna', '1 paket (500 gram)', 'k'], ['kıyma', '200 gram', 'k'], ['soğan', '1 adet', 'm'], ['domates', '2 adet', 'm'], ['sarımsak', '1 diş', 'o'], ['sıvı yağ', '2 yemek kaşığı', 'o'], ['tuz, karabiber', 'göz kararı', 'o']],
    steps: ['Makarnayı tuzlu kaynar suda paketteki süre kadar, yaklaşık 9 dakika haşlayıp süzün.', 'Bu sırada yağda doğranmış soğanı 3 dakika kavurun, kıymayı ekleyip 7 dakika pişirin.', 'Rendelenmiş domatesi ve sarımsağı ekleyip 5 dakika sos koyulaşana kadar pişirin.', 'Makarnayı sosa ekleyip karıştırın, sıcak servis edin.'],
    tips: ['Haşlama suyundan yarım çay bardağı sosa eklerseniz makarnaya daha iyi tutunur.'] },
  { title: 'Karnıyarık', description: 'Kızartılmış patlıcanların içi kıymalı harçla doldurulup fırında pişirilir.', category: 'Ana yemek', difficulty: 'orta', prep: 20, cook: 40, serves: 4, diets: GF,
    items: [['patlıcan', '4 adet', 'k'], ['kıyma', '250 gram', 'k'], ['soğan', '1 adet', 'm'], ['domates', '2 adet', 'm'], ['biber', '2 adet', 'm'], ['sıvı yağ', 'kızartmak için', 'o'], ['tuz, karabiber', 'göz kararı', 'o']],
    steps: ['Patlıcanları alacalı soyup tuzlu suda 15 dakika bekletin, kurulayıp yağda çevirerek kızartın.', 'Soğanı kavurun, kıymayı ekleyip 8 dakika pişirin; doğranmış domatesin yarısını ve baharatları ekleyin.', 'Patlıcanları tepsiye dizip ortalarını kaşıkla yarın, içlerine harcı doldurun.', 'Üzerlerine biber ve kalan domatesi koyup bir çay bardağı su ekleyin.', '180°C fırında 30 dakika pişirin.'],
    tips: ['Kızartma yerine patlıcanları fırında közlerseniz daha hafif olur.'] },
  { title: 'Fırında Kıymalı Patates Oturtma', description: 'Dilim patateslerin üzerinde kıymalı köfte harcı, domates sosuyla fırında.', category: 'Ana yemek', difficulty: 'orta', prep: 20, cook: 40, serves: 4, diets: [],
    items: [['kıyma', '300 gram', 'k'], ['patates', '4 adet', 'k'], ['soğan', '1 adet', 'm'], ['yumurta', '1 adet', 'o'], ['domates', '1 adet', 'o'], ['domates salçası', '1 yemek kaşığı', 'o'], ['tuz, karabiber, kimyon', 'göz kararı', 'o']],
    steps: ['Kıymayı rendelenmiş soğan, yumurta ve baharatlarla yoğurup ceviz büyüklüğünde köfteler yapın.', 'Patatesleri halka halka kesip yağlanmış tepsiye dizin.', 'Köfteleri patateslerin arasına yerleştirin.', 'Salçayı ve rendelenmiş domatesi 1,5 su bardağı sıcak suyla açıp tepsiye dökün.', '200°C fırında 40 dakika, patatesler yumuşayana kadar pişirin.'],
    tips: ['Üzerini ilk 25 dakika folyoyla kapatırsanız patatesler kurumaz.'] },
  { title: 'Yoğurtlu Fırın Patates', description: 'Çıtır fırın patatesler, sarımsaklı yoğurt ve kızdırılmış biberli yağ.', category: 'Meze', difficulty: 'kolay', prep: 10, cook: 30, serves: 2, diets: [...V, ...GF],
    items: [['patates', '3 orta boy', 'k'], ['yoğurt', '1,5 su bardağı', 'k'], ['sarımsak', '1 diş', 'o'], ['tereyağı', '1 yemek kaşığı', 'o'], ['zeytinyağı', '3 yemek kaşığı', 'o'], ['tuz, pul biber', 'göz kararı', 'o']],
    steps: ['Fırını 200°C\'ye ısıtın, patatesleri kabuklu olarak küp küp doğrayın.', 'Zeytinyağı ve tuzla harmanlayıp tepsiye tek kat yayın, 25-30 dakika kızarana kadar pişirin.', 'Yoğurdu ezilmiş sarımsakla çırpın.', 'Sıcak patateslerin üzerine yoğurdu, ardından pul biberle kızdırılmış tereyağını gezdirin.'],
    tips: ['Patatesleri üst üste koymazsanız daha çıtır olur.'] },
  { title: 'Domates Çorbası', description: 'Unla hafifçe koyulaşan, üzerine rendelenmiş peynirle servis edilen ev usulü çorba.', category: 'Çorba', difficulty: 'kolay', prep: 10, cook: 20, serves: 4, diets: V,
    items: [['domates', '4 adet', 'k'], ['un', '2 yemek kaşığı', 'o'], ['tereyağı', '2 yemek kaşığı', 'o'], ['süt', '1 su bardağı', 'm'], ['kaşar peyniri', 'yarım su bardağı', 'o'], ['sıcak su', '5 su bardağı', 'o'], ['tuz', 'göz kararı', 'o']],
    steps: ['Domatesleri rendeleyin.', 'Tereyağında unu 2 dakika kavurun.', 'Domatesi ekleyip 4 dakika pişirin, sıcak suyu yavaş yavaş ilave edin.', 'Kısık ateşte 15 dakika pişirip blenderdan geçirin.', 'Sütü ekleyip bir taşım kaynatın, peynirle servis edin.'],
    tips: ['Süt yoksa bir kaşık yoğurtla terbiye edebilirsiniz.'] },
  { title: 'Mercimek Çorbası', description: 'Havuç ve soğanla pişen, limonla servis edilen kadife kıvamlı çorba.', category: 'Çorba', difficulty: 'kolay', prep: 10, cook: 30, serves: 4, diets: [...VG, ...GF],
    items: [['kırmızı mercimek', '1 su bardağı', 'k'], ['soğan', '1 adet', 'm'], ['havuç', '1 adet', 'o'], ['patates', '1 adet', 'o'], ['zeytinyağı', '2 yemek kaşığı', 'o'], ['limon', 'servis için', 'o'], ['sıcak su', '6 su bardağı', 'o'], ['tuz, kimyon', 'göz kararı', 'o']],
    steps: ['Mercimeği yıkayıp süzün; soğan, havuç ve patatesi doğrayın.', 'Zeytinyağında soğanı 3 dakika kavurun, sebzeleri ekleyip 2 dakika çevirin.', 'Mercimek ve sıcak suyu ekleyip kısık ateşte 25 dakika pişirin.', 'Blenderdan geçirip tuz ve kimyonla tatlandırın, limonla servis edin.'],
    tips: ['Üzerine pul biberli yağ gezdirmek çorbayı lezzetlendirir.'] },
  { title: 'Sebzeli Tavuk Sote', description: 'Biber ve domatesle tavada sotelenen, sulu sulu tavuk.', category: 'Ana yemek', difficulty: 'kolay', prep: 10, cook: 25, serves: 3, diets: GF,
    items: [['tavuk göğsü', '500 gram', 'k'], ['biber', '2 adet', 'm'], ['domates', '2 adet', 'm'], ['soğan', '1 adet', 'o'], ['sarımsak', '2 diş', 'o'], ['sıvı yağ', '2 yemek kaşığı', 'o'], ['tuz, karabiber, kekik', 'göz kararı', 'o']],
    steps: ['Tavuğu kuşbaşı doğrayın; soğanı, biberleri ve domatesleri doğrayın.', 'Yağı ısıtıp tavukları yüksek ateşte suyunu salıp çekene kadar yaklaşık 8 dakika soteleyin.', 'Soğan ve biberleri ekleyip 5 dakika pişirin.', 'Domatesi ve baharatları ekleyip kısık ateşte 10 dakika pişirin.'],
    tips: ['Tavuğu tavaya az az koyarsanız haşlanmaz, kızarır.'] },
  { title: 'Domatesli Bulgur Pilavı', description: 'Biber ve domatesle tane tane pişen bulgur pilavı.', category: 'Pilav', difficulty: 'kolay', prep: 5, cook: 25, serves: 4, diets: VG,
    items: [['bulgur', '1,5 su bardağı', 'k'], ['domates', '2 adet', 'm'], ['biber', '1 adet', 'o'], ['soğan', '1 adet', 'o'], ['sıvı yağ', '3 yemek kaşığı', 'o'], ['sıcak su', '2,5 su bardağı', 'o'], ['tuz, karabiber', 'göz kararı', 'o']],
    steps: ['Soğan ve biberi yağda 4 dakika kavurun.', 'Rendelenmiş domatesi ekleyip 3 dakika pişirin.', 'Bulguru ekleyip 1 dakika çevirin, sıcak su ve tuzu ilave edin.', 'Kısık ateşte suyunu çekene kadar 15 dakika pişirip 10 dakika demlendirin.'],
    tips: ['Demlenirken kapağın altına kağıt havlu koyarsanız tane tane olur.'] },
  { title: 'Kabak Mücveri', description: 'Rendelenmiş kabak, yumurta ve peynirle yapılan, tavada kızaran çıtır mücver.', category: 'Meze', difficulty: 'kolay', prep: 15, cook: 15, serves: 3, diets: V,
    items: [['kabak', '3 adet', 'k'], ['yumurta', '2 adet', 'k'], ['beyaz peynir', '100 gram', 'm'], ['un', '4 yemek kaşığı', 'o'], ['dereotu', 'yarım demet', 'o'], ['sıvı yağ', 'kızartmak için', 'o'], ['tuz, karabiber', 'göz kararı', 'o']],
    steps: ['Kabakları rendeleyip tuzlayın, 10 dakika bekletip suyunu iyice sıkın.', 'Yumurta, ufalanmış peynir, un, dereotu ve baharatlarla karıştırın.', 'Kızgın yağa kaşıkla bırakıp her yüzünü 3-4 dakika kızartın.', 'Kağıt havluya alıp yoğurtla servis edin.'],
    tips: ['Kabağın suyunu iyi sıkmak mücverin dağılmamasının sırrı.'] },
  { title: 'Peynirli Omlet', description: 'Beş dakikada hazır, içi eriyen peynirli yumuşak omlet.', category: 'Kahvaltılık', difficulty: 'kolay', prep: 3, cook: 5, serves: 1, diets: [...V, ...GF],
    items: [['yumurta', '2 adet', 'k'], ['peynir', '2 yemek kaşığı', 'k'], ['tereyağı', '1 tatlı kaşığı', 'o'], ['tuz, karabiber', 'göz kararı', 'o']],
    steps: ['Yumurtaları tuz ve karabiberle çırpın.', 'Tereyağını tavada orta ateşte eritip yumurtayı dökün.', 'Kenarları tutunca peyniri yarısına serpin.', 'İkiye katlayıp 1 dakika daha pişirin ve servis edin.'],
    tips: ['Ateşi yüksek tutmayın, omlet içi pişmeden dışı kurur.'] },
  { title: 'Nohut Yemeği', description: 'Salçalı sosta yumuşacık pişen, pilavın klasik eşi.', category: 'Ana yemek', difficulty: 'kolay', prep: 5, cook: 30, serves: 4, diets: [...VG, ...GF],
    items: [['haşlanmış nohut', '3 su bardağı', 'k'], ['soğan', '1 adet', 'm'], ['domates salçası', '1 yemek kaşığı', 'o'], ['sıvı yağ', '3 yemek kaşığı', 'o'], ['sıcak su', '2 su bardağı', 'o'], ['tuz, karabiber, pul biber', 'göz kararı', 'o']],
    steps: ['Soğanı yağda 4 dakika kavurun.', 'Salçayı ekleyip 2 dakika kavurun.', 'Nohut, baharatlar ve sıcak suyu ekleyin.', 'Kısık ateşte 25 dakika sosu koyulaşana kadar pişirin.'],
    tips: ['Kuru nohut kullanacaksanız bir gece önceden ıslatıp haşlayın.'] },
  { title: 'Yoğurtlu Makarna', description: 'Sarımsaklı yoğurt ve kızdırılmış tereyağıyla hızlı makarna.', category: 'Ana yemek', difficulty: 'kolay', prep: 5, cook: 12, serves: 2, diets: V,
    items: [['makarna', '250 gram', 'k'], ['yoğurt', '1 su bardağı', 'k'], ['sarımsak', '1 diş', 'o'], ['tereyağı', '1 yemek kaşığı', 'o'], ['tuz, pul biber', 'göz kararı', 'o']],
    steps: ['Makarnayı tuzlu suda yaklaşık 9 dakika haşlayıp süzün.', 'Yoğurdu ezilmiş sarımsakla çırpın.', 'Makarnayı tabağa alıp üzerine yoğurdu dökün.', 'Tereyağını pul biberle kızdırıp gezdirin.'],
    tips: ['Yoğurdu oda sıcaklığında kullanırsanız makarnayı soğutmaz.'] },
  { title: 'Cacık', description: 'Salatalık, yoğurt ve nane ile serinleten klasik.', category: 'Meze', difficulty: 'kolay', prep: 10, cook: 0, serves: 3, diets: [...V, ...GF],
    items: [['yoğurt', '2 su bardağı', 'k'], ['salatalık', '2 adet', 'k'], ['sarımsak', '1 diş', 'o'], ['kuru nane', '1 tatlı kaşığı', 'o'], ['zeytinyağı', '1 yemek kaşığı', 'o'], ['su', 'yarım su bardağı', 'o']],
    steps: ['Salatalıkları rendeleyin ya da küçük doğrayın.', 'Yoğurdu su ve ezilmiş sarımsakla çırpın.', 'Salatalığı ekleyip karıştırın, nane ve zeytinyağıyla servis edin.'],
    tips: ['Soğuk servis edin.'] },
  { title: 'Patatesli Yumurta', description: 'Tavada kızaran küp patateslerin üzerine kırılan yumurtalar.', category: 'Kahvaltılık', difficulty: 'kolay', prep: 5, cook: 20, serves: 2, diets: [...V, ...GF],
    items: [['patates', '2 adet', 'k'], ['yumurta', '3 adet', 'k'], ['soğan', '1 adet', 'o'], ['sıvı yağ', '3 yemek kaşığı', 'o'], ['tuz, karabiber, pul biber', 'göz kararı', 'o']],
    steps: ['Patatesleri küçük küp doğrayın.', 'Yağda orta ateşte 12-15 dakika ara ara çevirerek kızartın, soğanı son 3 dakika ekleyin.', 'Yumurtaları üzerine kırıp kapağı kapalı 3-4 dakika pişirin.', 'Baharatları serpip servis edin.'],
    tips: ['Patatesleri önceden haşlarsanız süre yarıya iner.'] },
]

/** Dolaba göre en uygun 3 tarifi seçer; dolapta olmayan zorunlu malzemesi olan tarifi asla önermez. */
export function pickLibraryRecipes(req: RecipeRequest): Recipe[] {
  const fridge = req.ingredients
  const diet = req.diet ?? 'hepsi'
  const scored = LIB.flatMap((r) => {
    if (diet !== 'hepsi' && !r.diets.includes(diet) && !(diet === 'vejetaryen' && r.diets.includes('vegan'))) return []
    if (req.maxMinutes && r.prep + r.cook > req.maxMinutes) return []
    const has = (n: string) => !isStaple(n) && inFridge(n, fridge)
    if (r.items.some(([n, , role]) => role === 'k' && !has(n))) return []
    const missing = r.items.filter(([n, , role]) => role === 'm' && !has(n)).map(([n]) => n)
    if (req.strict && missing.length > 0) return []
    const used = r.items.filter(([n]) => has(n)).length
    return [{ r, score: used * 3 - missing.length * 2 }]
  })
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 3).map(({ r }) => ({
    title: r.title, description: r.description, category: r.category, difficulty: r.difficulty,
    prepMinutes: r.prep, cookMinutes: r.cook, servings: req.servings ?? r.serves,
    ingredients: r.items.map(([name, amount]) => ({ name, amount, fromFridge: !isStaple(name) && inFridge(name, fridge) })),
    missingIngredients: r.items.filter(([n, , role]) => role === 'm' && !(!isStaple(n) && inFridge(n, fridge))).map(([n]) => n),
    steps: r.steps, tips: r.tips,
  }))
}
