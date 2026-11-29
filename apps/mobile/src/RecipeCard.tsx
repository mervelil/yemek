import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { recipeVideoLink, type ApiRecipe, type Recipe } from '@buzdolabi/shared';
import { colors } from './theme';

const DIFFICULTY: Record<Recipe['difficulty'], string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };

export function RecipeCard({ recipe, defaultOpen }: { recipe: ApiRecipe; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const missing = recipe.missingIngredients.length;
  const video = recipeVideoLink(recipe);

  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.cat}>{recipe.category.toLocaleUpperCase('tr-TR')}</Text>
        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.desc}>{recipe.description}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>⏱ {recipe.prepMinutes + recipe.cookMinutes} dk</Text>
          <Text style={styles.metaText}>👥 {recipe.servings} kişilik</Text>
          <Text style={styles.metaText}>📊 {DIFFICULTY[recipe.difficulty]}</Text>
          <Text style={[styles.metaText, { color: missing ? colors.amber : colors.green }]}>
            {missing ? `🛒 ${missing} eksik` : '✓ Eksik yok'}
          </Text>
        </View>
        <Text style={styles.toggle}>{open ? 'Tarifi gizle ▲' : 'Tarifi göster ▼'}</Text>
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Text style={styles.h3}>Malzemeler</Text>
          {recipe.ingredients.map((i) => (
            <Text key={i.name} style={styles.ing}>
              <Text style={{ fontWeight: '600' }}>{i.amount}</Text> {i.name}
              {i.fromFridge && <Text style={{ color: colors.green }}> ✓</Text>}
            </Text>
          ))}
          {missing > 0 && (
            <Text style={styles.missing}>Alışveriş listesi: {recipe.missingIngredients.join(', ')}</Text>
          )}

          <Pressable onPress={() => Linking.openURL(video.url)} style={styles.video} accessibilityRole="link">
            <Text style={styles.videoIcon}>▶</Text>
            <Text style={styles.videoText}>{video.label}</Text>
          </Pressable>

          <Text style={[styles.h3, { marginTop: 12 }]}>Hazırlanışı</Text>
          {recipe.steps.map((s, idx) => (
            <View key={idx} style={styles.step}>
              <Text style={styles.stepNo}>{idx + 1}</Text>
              <Text style={styles.stepText}>{s}</Text>
            </View>
          ))}

          {recipe.tips.length > 0 && (
            <View style={styles.tips}>
              <Text style={[styles.h3, { color: colors.green }]}>Püf noktaları</Text>
              {recipe.tips.map((t, idx) => <Text key={idx} style={styles.tipText}>• {t}</Text>)}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cat: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginVertical: 2 },
  desc: { color: colors.muted, marginBottom: 8 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 },
  metaText: { color: colors.muted, fontSize: 13 },
  toggle: { color: colors.accent, fontWeight: '600', marginTop: 10 },
  body: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  h3: { fontWeight: '700', fontSize: 16, color: colors.text, marginBottom: 6 },
  ing: { color: colors.text, paddingVertical: 4 },
  missing: { backgroundColor: colors.amberSoft, color: colors.amber, padding: 10, borderRadius: 10, marginTop: 8, overflow: 'hidden' },
  step: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  stepNo: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.accentSoft, color: colors.accent, textAlign: 'center', lineHeight: 24, fontWeight: '700', overflow: 'hidden' },
  stepText: { flex: 1, color: colors.text, lineHeight: 21 },
  video: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  videoIcon: { backgroundColor: colors.accent, color: '#fff', fontSize: 10, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  videoText: { color: colors.text, fontWeight: '600' },
  tips: { backgroundColor: colors.greenSoft, borderRadius: 10, padding: 12, marginTop: 4 },
  tipText: { color: colors.text, marginBottom: 4 },
});
