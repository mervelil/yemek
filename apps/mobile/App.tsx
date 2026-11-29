import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView,
  StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DIETS, DIET_LABELS, SUGGESTED_INGREDIENTS, addIngredients, fetchRecipes, ingredientEmoji,
  type ApiRecipe, type Diet,
} from '@buzdolabi/shared';
import { RecipeCard } from './src/RecipeCard';
import { CookingMode } from './src/CookingMode';
import { Magnet } from './src/Magnet';
import { brand, useColors, type Colors } from './src/theme';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';
const TIMES: { label: string; value: number | undefined }[] = [
  { label: 'Acelem yok', value: undefined }, { label: '15 dk', value: 15 }, { label: '30 dk', value: 30 }, { label: '1 saat', value: 60 },
];

function Pills<T>({ options, value, onChange, s }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void; s: Styles }) {
  return (
    <View style={s.pills} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.label} onPress={() => onChange(o.value)} style={[s.pill, on && s.pillOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
            <Text style={[s.pillText, on && s.pillTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function App() {
  const { colors, isDark } = useColors();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [diet, setDiet] = useState<Diet>('hepsi');
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>(undefined);
  const [servings, setServings] = useState(2);
  const [strict, setStrict] = useState(false);
  const [recipes, setRecipes] = useState<ApiRecipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooking, setCooking] = useState<ApiRecipe | null>(null);

  const commitDraft = () => {
    if (!draft.trim()) return;
    setIngredients((cur) => addIngredients(cur, draft));
    setDraft('');
  };

  const generate = async () => {
    const list = draft.trim() ? addIngredients(ingredients, draft) : ingredients;
    if (list.length === 0) return setError('Dolap boş görünüyor. Önce birkaç malzeme ekle.');
    setIngredients(list);
    setDraft('');
    setLoading(true);
    setError(null);
    try {
      const res = await fetchRecipes(API_URL, { ingredients: list, diet, maxMinutes, servings, strict });
      setRecipes(res.recipes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const suggestions = SUGGESTED_INGREDIENTS.filter((x) => !ingredients.includes(x)).slice(0, 8);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
          <Text style={s.kicker}>YAPAY ZEKÂ İLE EV YEMEKLERİ</Text>
          <Text style={s.hero}>Bugün dolapta{'\n'}<Text style={s.heroHl}> ne var? </Text></Text>
          <Text style={s.lede}>Malzemeleri kapağa yapıştır, şef sana tarif çıkarsın.</Text>

          <View style={s.fridge}>
            <View style={s.handle} />
            <View style={s.fridgeHead}>
              <Text style={s.fridgeTitle}>Dolabın</Text>
              <Text style={s.fridgeCount}>{ingredients.length} malzeme</Text>
            </View>
            <View style={s.freezerLine} />

            <View style={s.labelMaker}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={commitDraft}
                placeholder="Malzeme yaz"
                placeholderTextColor={brand.fridgeMuted}
                returnKeyType="done"
                submitBehavior="submit"
                style={s.input}
              />
              <Pressable onPress={commitDraft} disabled={!draft.trim()} style={[s.stick, !draft.trim() && { opacity: 0.45 }]}>
                <Text style={s.stickText}>Yapıştır</Text>
              </Pressable>
            </View>

            {ingredients.length === 0 ? (
              <Text style={s.empty}>Kapak boş. Yaz ya da aşağıdan seç.</Text>
            ) : (
              <View style={s.magnets}>
                {ingredients.map((i, idx) => (
                  <Magnet key={i} name={i} index={idx} shaking={loading} onRemove={() => setIngredients((c) => c.filter((x) => x !== i))} />
                ))}
              </View>
            )}

            <View style={s.shelf}>
              <Text style={s.shelfLabel}>HIZLI EKLE</Text>
              <View style={s.shelfRow}>
                {suggestions.map((x) => (
                  <Pressable key={x} onPress={() => setIngredients((c) => addIngredients(c, x))} style={({ pressed }) => [s.shelfChip, pressed && { opacity: 0.6 }]}>
                    <Text style={s.shelfText}>{ingredientEmoji(x)} {x}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Pressable onPress={generate} disabled={loading} style={({ pressed }) => [s.cookBtn, pressed && { transform: [{ scale: 0.98 }] }]}>
              <Text style={s.cookText}>{loading ? 'Şef düşünüyor…' : 'Ne pişirsem?  →'}</Text>
            </Pressable>
            {error && <Text style={s.error}>{error}</Text>}
          </View>

          <View style={s.prefs}>
            <Text style={s.legend}>BESLENME</Text>
            <Pills s={s} options={DIETS.map((d) => ({ label: DIET_LABELS[d], value: d }))} value={diet} onChange={setDiet} />
            <Text style={s.legend}>SÜRE</Text>
            <Pills s={s} options={TIMES} value={maxMinutes} onChange={setMaxMinutes} />
            <View style={s.prefRow}>
              <View style={{ gap: 6 }}>
                <Text style={s.legend}>KAÇ KİŞİ?</Text>
                <View style={s.counter}>
                  <Pressable onPress={() => setServings((n) => Math.max(1, n - 1))} style={s.round} accessibilityLabel="Azalt"><Text style={s.roundText}>−</Text></Pressable>
                  <Text style={s.count}>{servings}</Text>
                  <Pressable onPress={() => setServings((n) => Math.min(12, n + 1))} style={s.round} accessibilityLabel="Artır"><Text style={s.roundText}>+</Text></Pressable>
                </View>
              </View>
              <View style={s.strict}>
                <Text style={s.strictText}>Sadece{'\n'}elimdekiler</Text>
                <Switch value={strict} onValueChange={setStrict} trackColor={{ true: colors.ok, false: colors.line }} />
              </View>
            </View>
          </View>

          {!loading && recipes.length > 0 && <Text style={s.resultsTitle}>Dolabından çıkan {recipes.length} tarif</Text>}
          {!loading && recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} index={idx} defaultOpen={idx === 0} onCook={() => setCooking(r)} />)}

          <Text style={s.footer}>Tarifler yapay zekâ ile üretilir; alerjilerini göz önünde bulundur.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <CookingMode recipe={cooking} onClose={() => setCooking(null)} />
    </SafeAreaView>
  );
}

type Styles = ReturnType<typeof makeStyles>;

const makeStyles = (c: Colors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.bg },
  container: { padding: 18, paddingTop: 28, paddingBottom: 48, gap: 14 },
  kicker: { color: '#FF5B3A', fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
  hero: { color: c.ink, fontSize: 46, lineHeight: 46, fontWeight: '900', letterSpacing: -1.6 },
  heroHl: { backgroundColor: brand.saffron, color: brand.onTone },
  lede: { color: c.muted, fontSize: 16, lineHeight: 22 },
  fridge: { backgroundColor: brand.fridge, borderRadius: 30, padding: 20, paddingRight: 36, gap: 14, marginTop: 6, shadowColor: brand.fridgeDeep, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 18 }, elevation: 10 },
  handle: { position: 'absolute', right: 12, top: 96, width: 9, height: 110, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.18)' },
  fridgeHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  fridgeTitle: { color: brand.fridgeInk, fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  fridgeCount: { color: brand.fridgeMuted, fontSize: 13 },
  freezerLine: { height: 2, marginHorizontal: -20, marginRight: -36, backgroundColor: 'rgba(0,0,0,0.25)' },
  labelMaker: { flexDirection: 'row', gap: 8, padding: 5, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.25)' },
  input: { flex: 1, color: brand.fridgeInk, fontSize: 16, paddingHorizontal: 10, paddingVertical: 8 },
  stick: { backgroundColor: brand.fridgeInk, borderRadius: 11, paddingHorizontal: 14, justifyContent: 'center' },
  stickText: { color: brand.fridge, fontWeight: '800' },
  empty: { color: brand.fridgeMuted, fontStyle: 'italic' },
  magnets: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 12, paddingVertical: 4 },
  shelf: { gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', borderStyle: 'dashed' },
  shelfLabel: { color: brand.fridgeMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  shelfRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  shelfChip: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  shelfText: { color: brand.fridgeInk, fontSize: 14 },
  cookBtn: { backgroundColor: brand.saffron, borderRadius: 999, paddingVertical: 16, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'rgba(0,0,0,0.15)', marginTop: 4 },
  cookText: { color: brand.onTone, fontWeight: '900', fontSize: 19, letterSpacing: -0.3 },
  error: { color: '#FFD5CB', fontWeight: '600', backgroundColor: 'rgba(255,91,58,0.2)', padding: 10, borderRadius: 12, overflow: 'hidden' },
  prefs: { backgroundColor: c.surface, borderRadius: 22, padding: 18, gap: 8, borderWidth: 1, borderColor: c.line },
  legend: { color: c.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: c.line },
  pillOn: { backgroundColor: c.ink, borderColor: c.ink },
  pillText: { color: c.ink, fontWeight: '600', fontSize: 14 },
  pillTextOn: { color: c.bg },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 4 },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  round: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  roundText: { color: c.ink, fontSize: 20, fontWeight: '600' },
  count: { color: c.ink, fontSize: 28, fontWeight: '900', minWidth: 36, textAlign: 'center' },
  strict: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  strictText: { color: c.ink, fontWeight: '600', fontSize: 14, textAlign: 'right' },
  resultsTitle: { color: c.ink, fontSize: 28, fontWeight: '900', letterSpacing: -0.8, marginTop: 16 },
  footer: { textAlign: 'center', color: c.muted, fontSize: 12, marginTop: 16 },
});
