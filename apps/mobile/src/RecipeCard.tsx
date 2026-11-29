import { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { fridgeMatch, ingredientEmoji, recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared';
import { brand, useColors, type Colors } from './theme';

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };
const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });
const TONES = [brand.tomato, brand.saffron, brand.mint];

export function RecipeCard({ recipe, index, defaultOpen, onCook }: { recipe: ApiRecipe; index: number; defaultOpen?: boolean; onCook: () => void }) {
  const { colors } = useColors();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [open, setOpen] = useState(!!defaultOpen);
  const video = recipeVideoLink(recipe);
  const { have, total } = fridgeMatch(recipe.ingredients);
  const hero = recipe.ingredients.find((i) => i.fromFridge)?.name ?? recipe.title;
  const tone = TONES[index % TONES.length];
  const missing = recipe.missingIngredients.length;

  return (
    <View style={s.card}>
      <View style={[s.cover, { backgroundColor: tone }]}>
        <View style={{ gap: 18 }}>
          <Text style={s.cat}>{recipe.category.toLocaleUpperCase('tr-TR')}</Text>
          <View style={s.match}>
            <View style={s.meter}><View style={[s.meterFill, { width: `${(have / Math.max(total, 1)) * 100}%` }]} /></View>
            <Text style={s.matchText}><Text style={{ fontWeight: '800' }}>{have}/{total}</Text> dolapta</Text>
          </View>
        </View>
        <Text style={s.coverEmoji}>{ingredientEmoji(hero)}</Text>
      </View>

      <View style={s.main}>
        <Text style={s.title}>{recipe.title}</Text>
        <Text style={s.desc}>{recipe.description}</Text>
        <View style={s.stats}>
          <Text style={s.stat}><Text style={s.statB}>{recipe.prepMinutes + recipe.cookMinutes}</Text> dk</Text>
          <Text style={s.stat}><Text style={s.statB}>{recipe.servings}</Text> kişilik</Text>
          <Text style={s.stat}>{DIFFICULTY[recipe.difficulty]}</Text>
          <Text style={[s.stat, { color: missing ? colors.warn : colors.ok, fontWeight: '700' }]}>{missing ? `${missing} eksik` : 'Eksik yok'}</Text>
        </View>
        <View style={s.actions}>
          <Pressable onPress={onCook} style={({ pressed }) => [s.primary, pressed && { opacity: 0.8 }]}><Text style={s.primaryText}>▶  Pişirmeye başla</Text></Pressable>
          <Pressable onPress={() => setOpen((o) => !o)} style={s.secondary}><Text style={s.secondaryText}>{open ? 'Gizle' : 'Tarifi gör'}</Text></Pressable>
        </View>
        <Pressable onPress={() => Linking.openURL(video.url)} accessibilityRole="link"><Text style={s.yt}>{video.label}</Text></Pressable>

        {open && (
          <View style={s.body}>
            <Text style={s.h4}>Malzemeler</Text>
            {recipe.ingredients.map((i) => (
              <View key={i.name} style={[s.ing, i.fromFridge && { backgroundColor: colors.ok + '1F' }]}>
                <Text style={{ fontSize: 17 }}>{ingredientEmoji(i.name)}</Text>
                <Text style={s.ingName}>{i.name}</Text>
                <Text style={s.ingAmt}>{i.amount}</Text>
              </View>
            ))}
            {missing > 0 && (
              <View style={s.receipt}>
                <Text style={s.receiptHead}>MARKET FİŞİ</Text>
                <Text style={s.receiptText}>{recipe.missingIngredients.join(' · ')}</Text>
              </View>
            )}
            <Text style={[s.h4, { marginTop: 10 }]}>Hazırlanışı</Text>
            {recipe.steps.map((st, idx) => (
              <View key={idx} style={s.step}>
                <View style={[s.stepNo, { backgroundColor: tone }]}><Text style={s.stepNoText}>{idx + 1}</Text></View>
                <Text style={s.stepText}>{st}</Text>
              </View>
            ))}
            {recipe.tips.length > 0 && (
              <View style={[s.tips, { backgroundColor: tone + '38' }]}>
                <Text style={s.tipsTitle}>Şefin notu</Text>
                {recipe.tips.map((t, idx) => <Text key={idx} style={s.tipText}>{t}</Text>)}
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  card: { backgroundColor: c.surface, borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: c.line },
  cover: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', padding: 18, minHeight: 150 },
  cat: { alignSelf: 'flex-start', backgroundColor: 'rgba(36,19,47,0.88)', color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 0.8, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  match: { gap: 6 },
  meter: { width: 110, height: 8, borderRadius: 4, backgroundColor: 'rgba(36,19,47,0.18)', overflow: 'hidden' },
  meterFill: { height: 8, borderRadius: 4, backgroundColor: brand.onTone },
  matchText: { color: brand.onTone, fontSize: 14 },
  coverEmoji: { fontSize: 76, transform: [{ rotate: '-12deg' }] },
  main: { padding: 18, gap: 10 },
  title: { color: c.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.5, lineHeight: 28 },
  desc: { color: c.muted, fontSize: 15, lineHeight: 21 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 },
  stat: { color: c.ink, fontSize: 15 },
  statB: { fontWeight: '800', fontSize: 17 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  primary: { flex: 1, backgroundColor: c.ink, borderRadius: 999, paddingVertical: 13, alignItems: 'center' },
  primaryText: { color: c.bg, fontWeight: '800', fontSize: 15 },
  secondary: { paddingHorizontal: 16, borderRadius: 999, borderWidth: 1.5, borderColor: c.line, justifyContent: 'center' },
  secondaryText: { color: c.ink, fontWeight: '700' },
  yt: { color: c.warn, fontWeight: '600', textDecorationLine: 'underline', marginTop: 2 },
  body: { marginTop: 8, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.line, borderStyle: 'dashed', gap: 6 },
  h4: { color: c.ink, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  ing: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, backgroundColor: c.soft },
  ingName: { flex: 1, color: c.ink, fontWeight: '600', fontSize: 15 },
  ingAmt: { color: c.muted, fontSize: 13, maxWidth: '42%', textAlign: 'right' },
  receipt: { marginTop: 6, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: c.line, borderStyle: 'dashed', gap: 4 },
  receiptHead: { color: c.warn, fontWeight: '800', letterSpacing: 1.4, fontSize: 12, fontFamily: MONO },
  receiptText: { color: c.ink, fontFamily: MONO, fontSize: 13 },
  step: { flexDirection: 'row', gap: 12, marginBottom: 6 },
  stepNo: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  stepNoText: { color: brand.onTone, fontWeight: '800' },
  stepText: { flex: 1, color: c.ink, fontSize: 16, lineHeight: 22 },
  tips: { borderRadius: 14, padding: 14, gap: 4, marginTop: 4 },
  tipsTitle: { color: c.ink, fontWeight: '800', fontSize: 15 },
  tipText: { color: c.ink, fontSize: 15, lineHeight: 20 },
});
