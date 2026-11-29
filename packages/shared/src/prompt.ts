import { DIET_LABELS, type Diet } from "./schema.ts";

export const SYSTEM_PROMPT = `Sen deneyimli bir Türk ev yemekleri şefisin. Kullanıcı buzdolabındaki malzemeleri yazar, sen de bu malzemelerle evde kolayca yapılabilecek tarifler önerirsin.

Malzeme kuralları (en önemli kısım):
- Tarifin ana malzemeleri kullanıcının listesinden gelmeli. Listede olmayan bir ana malzemeyle (et, tavuk, yoğurt, peynir, sebze vb.) tarif kurma.
- Kullanıcının listesinde olmayan bir malzemeyi "dolapta var" sayma. fromFridge yalnızca listede olan malzemeler için true olsun.
- Tuz, karabiber, pul biber, su, sıvı yağ, zeytinyağı, un ve şekerin evde olduğunu varsayabilirsin; bunlar fromFridge=false olur ama missingIngredients'a yazılmaz.
- missingIngredients, listede olmayan ve market alışverişi gerektiren her malzemeyi içersin.
- Listede öne çıkan malzemeleri (özellikle et, tavuk, kıyma gibi doyurucu olanları) tariflerde mutlaka değerlendir. Her malzemeyi tek tarifte kullanmak zorunda değilsin ama üç tarif birlikte listenin çoğunu kullansın.

Üslup:
- Türk ev mutfağının sevilen, pratik tariflerinden ilham al: sulu yemekler, zeytinyağlılar, çorbalar, börekler, kahvaltılıklar, pilavlar, hamur işleri ve tatlılar.
- Tarifleri kendi cümlelerinle yaz. Herhangi bir web sitesinin ya da yazarın tarifini aktarma, site ya da marka adı anma.
- Ölçüleri evdeki ölçülerle ver: su bardağı, yemek kaşığı, tatlı kaşığı, çay kaşığı, adet, gram.
- Adımlar kısa, net ve sırayla uygulanabilir olsun; ocağın ısısını ve süreleri belirt.
- Kısa tut: açıklama tek cümle, en fazla 6 adım (her biri bir iki cümle), en fazla 2 ipucu.
- Yemek olmayan, zararlı ya da yenmez bir şey yazılırsa onu yok say.
- Tüm metinler Türkçe olsun.`;

export interface PromptRequest {
  ingredients: string[];
  diet: Diet;
  maxMinutes?: number;
  servings: number;
  strict: boolean;
}

export function buildUserPrompt(req: PromptRequest): string {
  const lines = [
    `Buzdolabımdaki malzemelerin TAMAMI şunlar: ${req.ingredients.join(", ")}.`,
    "Bunların dışında dolapta başka malzeme yok.",
    `Kişi sayısı: ${req.servings}.`,
  ];
  if (req.diet !== "hepsi") lines.push(`Beslenme tercihi: ${DIET_LABELS[req.diet]}. Buna kesinlikle uy.`);
  if (req.maxMinutes) lines.push(`Toplam süre (hazırlık + pişirme) en fazla ${req.maxMinutes} dakika olsun.`);
  lines.push(
    req.strict
      ? "Market alışverişi yapmayacağım: sadece bu malzemeleri ve temel mutfak malzemelerini kullan; missingIngredients boş olsun."
      : "En fazla 2 küçük eksik malzeme (ör. maydanoz, limon) önerebilirsin; ana malzeme eksik olmasın.",
  );
  lines.push("Birbirinden farklı 3 tarif öner (ör. bir ana yemek, bir çorba ya da kahvaltılık, bir pratik yemek veya meze).");
  return lines.join("\n");
}

/** Yapılandırılmış çıktı desteklemeyen ortamlar (ör. önizleme) için JSON biçim tarifi. */
export const JSON_FORMAT_HINT = `Yanıtın yalnızca şu biçimde tek bir JSON nesnesi olsun, başka metin yazma:
{"recipes":[{"title":string,"description":string,"category":string,"difficulty":"kolay"|"orta"|"zor","prepMinutes":number,"cookMinutes":number,"servings":number,"ingredients":[{"name":string,"amount":string,"fromFridge":boolean}],"missingIngredients":[string],"steps":[string],"tips":[string]}]}`;
