import { DIET_LABELS, type RecipeRequestSchema } from "@buzdolabi/shared";
import type { z } from "zod";

type Req = z.output<typeof RecipeRequestSchema>;

export const SYSTEM_PROMPT = `Sen deneyimli bir Türk ev yemekleri şefisin. Kullanıcı buzdolabındaki malzemeleri yazar, sen de bu malzemelerle evde kolayca yapılabilecek tarifler önerirsin.

Üslup ve içerik:
- Türk ev mutfağının sevilen, pratik tariflerinden ilham al: sulu yemekler, zeytinyağlılar, çorbalar, börekler, kahvaltılıklar, pilavlar, hamur işleri ve tatlılar. Uygun düştüğünde dünya mutfağından pratik tarifler de önerebilirsin.
- Tarifleri kendi cümlelerinle yaz. Herhangi bir web sitesinin ya da yazarın tarifini kelimesi kelimesine aktarma, site ya da marka adı anma.
- Ölçüleri evdeki ölçülerle ver: su bardağı, yemek kaşığı, tatlı kaşığı, çay kaşığı, adet, gram.
- Adımlar kısa, net ve sırayla uygulanabilir olsun; ocağın ısısını ve süreleri belirt.
- Tuz, karabiber, su, sıvı yağ gibi temel mutfak malzemelerinin evde olduğunu varsayabilirsin; bunları fromFridge=false olarak listele ama missingIngredients'a ekleme.
- missingIngredients yalnızca kullanıcının buzdolabında olmayan ve market alışverişi gerektiren malzemeleri içersin.
- Kullanıcının verdiği malzemelerin hepsini tek tarifte kullanmak zorunda değilsin; her tarif mantıklı ve lezzetli olsun.
- Yemek olmayan, zararlı ya da yenmez bir şey yazılırsa onu yok say.
- Tüm metinler Türkçe olsun.`;

export function buildUserPrompt(req: Req): string {
  const lines = [
    `Buzdolabımdaki malzemeler: ${req.ingredients.join(", ")}.`,
    `Kişi sayısı: ${req.servings}.`,
  ];
  if (req.diet !== "hepsi") lines.push(`Beslenme tercihi: ${DIET_LABELS[req.diet]}. Buna kesinlikle uy.`);
  if (req.maxMinutes) lines.push(`Toplam süre (hazırlık + pişirme) en fazla ${req.maxMinutes} dakika olsun.`);
  lines.push(
    req.strict
      ? "Sadece bu malzemeleri ve temel mutfak malzemelerini kullan; missingIngredients boş olsun."
      : "En fazla 2-3 küçük eksik malzeme önerebilirsin, ama önce eldekilerle yapılabilenleri öne çıkar.",
  );
  lines.push("Birbirinden farklı 3 tarif öner (ör. bir ana yemek, bir çorba ya da kahvaltılık, bir pratik atıştırmalık veya tatlı).");
  return lines.join("\n");
}
