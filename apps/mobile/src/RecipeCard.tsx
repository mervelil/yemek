import { useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared';
import { useColors, type Colors } from './theme';

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };

export function RecipeCard({ recipe, defaultOpen }: { recipe: ApiRecipe; defaultOpen?: boolean }) {
  const { colors } = useColors();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [open, setOpen] = useState(!!defaultOpen);
  const missing = recipe.missingIngredients.length;
  const video = recipeVideoLink(recipe);
  const facts = [
    { k: 'SÜRE', v: `${recipe.prepMinutes + recipe.cookMinutes} dk` },
    { k: 'PORSİYON', v: `${recipe.servings} kişi` },
    { k: 'ZORLUK', v: DIFFICULTY[recipe.difficulty] },
    { k: 'EKSİK', v: missing ? `${missing}` : 'Yok', color: missing ? colors.orange : colors.green },
  ];

  return (
    <View style={s.card}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.head}>
        <View style={s.headTop}>
          <Text style={s.cat}>{recipe.category}</Text>
          <Text style={s.chev}>{open ? '⌃' : '⌄'}</Text>
        </View>
        <Text style={s.title}>{recipe.title}</Text>
        <Text style={s.desc}>{recipe.description}</Text>
        <View style={s.facts}>
          {facts.map((f, i) => (
            <View key={f.k} style={[s.fact, i > 0 && s.factDivider]}>
              <Text style={s.factK}>{f.k}</Text>
              <Text style={[s.factV, f.color ? { color: f.color } : null]}>{f.v}</Text>
            </View>
          ))}
        </View>
      </Pressable>

      {open && (
        <View style={s.body}>
          <Text style={s.h3}>Malzemeler</Text>
          <View style={s.ingList}>
            {recipe.ingredients.map((i, idx) => (
              <View key={i.name} style={[s.ingRow, idx === recipe.ingredients.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[s.dot, i.fromFridge && s.dotHave]} />
                <Text style={s.ingName}>{i.name}</Text>
                <Text style={s.amt}>{i.amount}</Text>
              </View>
            ))}
          </View>
          {missing > 0 && (
            <Text style={s.missing}><Text style={{ color: colors.orange, fontWeight: '600' }}>Alınacaklar: </Text>{recipe.missingIngredients.join(', ')}</Text>
          )}

          <Pressable onPress={() => Linking.openURL(video.url)} style={({ pressed }) => [s.video, pressed && { opacity: 0.6 }]} accessibilityRole="link">
            <Text style={s.videoIcon}>▶︎</Text>
            <Text style={s.videoText}>{video.label}</Text>
          </Pressable>

          <Text style={[s.h3, { marginTop: 8 }]}>Hazırlanışı</Text>
          {recipe.steps.map((step, idx) => (
            <View key={idx} style={s.step}>
              <View style={s.stepNo}><Text style={s.stepNoText}>{idx + 1}</Text></View>
              <Text style={s.stepText}>{step}</Text>
            </View>
          ))}

          {recipe.tips.length > 0 && (
            <View style={s.tips}>
              <Text style={s.tipsTitle}>Püf noktaları</Text>
              {recipe.tips.map((t, idx) => <Text key={idx} style={s.tipText}>• {t}</Text>)}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  card: { backgroundColor: c.surface, borderRadius: 18, marginTop: 8, overflow: 'hidden' },
  head: { padding: 18, gap: 4 },
  headTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { color: c.orange, fontSize: 13, fontWeight: '600' },
  chev: { color: c.tertiary, fontSize: 18 },
  title: { color: c.label, fontSize: 22, fontWeight: '700', letterSpacing: 0.35 },
  desc: { color: c.secondary, fontSize: 15, lineHeight: 20 },
  facts: { flexDirection: 'row', marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.separator },
  fact: { flex: 1, gap: 2 },
  factDivider: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: c.separator, paddingLeft: 10 },
  factK: { color: c.secondary, fontSize: 10, letterSpacing: 0.5 },
  factV: { color: c.label, fontSize: 15, fontWeight: '600' },
  body: { paddingHorizontal: 18, paddingBottom: 20, gap: 10 },
  h3: { color: c.label, fontSize: 17, fontWeight: '600' },
  ingList: { backgroundColor: c.fill, borderRadius: 12 },
  ingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: c.tertiary },
  dotHave: { backgroundColor: c.green, borderColor: c.green },
  ingName: { flex: 1, color: c.label, fontSize: 15 },
  amt: { color: c.secondary, fontSize: 14, textAlign: 'right', maxWidth: '45%' },
  missing: { color: c.secondary, fontSize: 14 },
  video: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 4 },
  videoIcon: { color: c.accent, fontSize: 14 },
  videoText: { color: c.accent, fontSize: 16, fontWeight: '500' },
  step: { flexDirection: 'row', gap: 12 },
  stepNo: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
  stepNoText: { color: c.label, fontWeight: '600', fontSize: 13 },
  stepText: { flex: 1, color: c.label, fontSize: 16, lineHeight: 22 },
  tips: { backgroundColor: c.tip, borderRadius: 14, padding: 14, gap: 4, marginTop: 4 },
  tipsTitle: { color: c.green, fontWeight: '600', fontSize: 15 },
  tipText: { color: c.label, fontSize: 15, lineHeight: 20 },
});
