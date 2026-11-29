import { useMemo, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView,
  StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DIETS, DIET_LABELS, SUGGESTED_INGREDIENTS, addIngredients, fetchRecipes,
  type ApiRecipe, type Diet,
} from '@buzdolabi/shared';
import { RecipeCard } from './src/RecipeCard';
import { useColors, type Colors } from './src/theme';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';
const TIMES: { label: string; value: number | undefined }[] = [
  { label: 'Fark etmez', value: undefined }, { label: '15 dk', value: 15 }, { label: '30 dk', value: 30 }, { label: '1 sa', value: 60 },
];

function Segmented<T>({ options, value, onChange, s }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void; s: Styles }) {
  return (
    <View style={s.segment} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.label} onPress={() => onChange(o.value)} style={[s.segItem, active && s.segActive]} accessibilityRole="radio" accessibilityState={{ checked: active }}>
            <Text style={[s.segText, active && s.segTextActive]} numberOfLines={1}>{o.label}</Text>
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

  const commitDraft = () => {
    if (!draft.trim()) return;
    setIngredients((cur) => addIngredients(cur, draft));
    setDraft('');
  };

  const generate = async () => {
    const list = draft.trim() ? addIngredients(ingredients, draft) : ingredients;
    if (list.length === 0) return setError('Önce buzdolabındaki birkaç malzemeyi yaz.');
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
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          <View style={s.header}>
            <Text style={s.eyebrow}>Yapay zekâ destekli tarifler</Text>
            <Text style={s.largeTitle}>Buzdolabı Şefi</Text>
            <Text style={s.subtitle}>Malzemeleri yaz, sana ev usulü tarifler hazırlayalım.</Text>
          </View>

          <Text style={s.groupTitle}>MALZEMELER</Text>
          <View style={s.surface}>
            <View style={s.search}>
              <Text style={s.searchIcon}>＋</Text>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={commitDraft}
                placeholder="Malzeme ekle (ör. yumurta, domates)"
                placeholderTextColor={colors.secondary}
                returnKeyType="done"
                submitBehavior="submit"
                style={s.input}
              />
              {draft.trim() !== '' && <Pressable onPress={commitDraft}><Text style={s.link}>Ekle</Text></Pressable>}
            </View>

            {ingredients.length > 0 && (
              <View style={s.chips}>
                {ingredients.map((i) => (
                  <Pressable key={i} onPress={() => setIngredients((c) => c.filter((x) => x !== i))} style={s.token} accessibilityLabel={`${i} malzemesini çıkar`}>
                    <Text style={s.tokenText}>{i}</Text>
                    <View style={s.tokenX}><Text style={s.tokenXText}>✕</Text></View>
                  </Pressable>
                ))}
              </View>
            )}

            {suggestions.length > 0 && (
              <View style={{ gap: 8 }}>
                <Text style={s.caption}>Öneriler</Text>
                <View style={s.chips}>
                  {suggestions.map((x) => (
                    <Pressable key={x} onPress={() => setIngredients((c) => addIngredients(c, x))} style={({ pressed }) => [s.suggest, pressed && { opacity: 0.6 }]}>
                      <Text style={s.suggestText}>{x}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>

          <Text style={s.groupTitle}>TERCİHLER</Text>
          <View style={[s.surface, s.list]}>
            <View style={[s.row, s.rowStack]}>
              <Text style={s.rowLabel}>Beslenme</Text>
              <Segmented s={s} options={DIETS.map((d) => ({ label: DIET_LABELS[d], value: d }))} value={diet} onChange={setDiet} />
            </View>
            <View style={[s.row, s.rowStack]}>
              <Text style={s.rowLabel}>Süre</Text>
              <Segmented s={s} options={TIMES} value={maxMinutes} onChange={setMaxMinutes} />
            </View>
            <View style={s.row}>
              <Text style={s.rowLabel}>Kişi sayısı</Text>
              <View style={s.stepper}>
                <Pressable onPress={() => setServings((n) => Math.max(1, n - 1))} style={s.stepBtn} accessibilityLabel="Azalt"><Text style={s.stepText}>−</Text></Pressable>
                <Text style={s.stepValue}>{servings}</Text>
                <Pressable onPress={() => setServings((n) => Math.min(12, n + 1))} style={s.stepBtn} accessibilityLabel="Artır"><Text style={s.stepText}>+</Text></Pressable>
              </View>
            </View>
            <View style={[s.row, s.rowLast]}>
              <Text style={s.rowLabel}>Sadece elimdekiler</Text>
              <Switch value={strict} onValueChange={setStrict} trackColor={{ true: colors.switchOn, false: colors.fillStrong }} />
            </View>
          </View>

          <Pressable onPress={generate} disabled={loading} style={({ pressed }) => [s.cta, (pressed || loading) && { opacity: 0.75 }]}>
            {loading ? <ActivityIndicator color={colors.onAccent} /> : <Text style={s.ctaText}>Tarif öner</Text>}
          </Pressable>
          {error && <Text style={s.error}>{error}</Text>}

          {loading && <Text style={s.loading}>Şef malzemelerine bakıyor…</Text>}
          {!loading && recipes.length > 0 && <Text style={s.sectionTitle}>Senin için {recipes.length} tarif</Text>}
          {!loading && recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} defaultOpen={idx === 0} />)}

          <Text style={s.footer}>Tarifler yapay zekâ ile üretilir; alerjilerini göz önünde bulundur.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type Styles = ReturnType<typeof makeStyles>;

const makeStyles = (c: Colors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.bg },
  container: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 40, gap: 8 },
  header: { gap: 4, marginBottom: 16, paddingHorizontal: 4 },
  eyebrow: { color: c.orange, fontWeight: '600', fontSize: 15 },
  largeTitle: { color: c.label, fontSize: 34, fontWeight: '700', letterSpacing: 0.37 },
  subtitle: { color: c.secondary, fontSize: 17, lineHeight: 22 },
  groupTitle: { color: c.secondary, fontSize: 13, marginTop: 12, marginLeft: 16, letterSpacing: 0.3 },
  surface: { backgroundColor: c.surface, borderRadius: 14, padding: 12, gap: 12 },
  caption: { color: c.secondary, fontSize: 13 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.fill, borderRadius: 10, paddingHorizontal: 10, minHeight: 40 },
  searchIcon: { color: c.secondary, fontSize: 16 },
  input: { flex: 1, color: c.label, fontSize: 17, paddingVertical: 8 },
  link: { color: c.accent, fontSize: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  token: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.accent + '1F', borderRadius: 999, paddingLeft: 12, paddingRight: 5, paddingVertical: 5 },
  tokenText: { color: c.accent, fontWeight: '500', fontSize: 15 },
  tokenX: { width: 18, height: 18, borderRadius: 9, backgroundColor: c.accent + '2E', alignItems: 'center', justifyContent: 'center' },
  tokenXText: { color: c.accent, fontSize: 9, fontWeight: '700' },
  suggest: { backgroundColor: c.fill, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  suggestText: { color: c.label, fontSize: 15 },
  list: { paddingVertical: 0, paddingRight: 0, paddingLeft: 16, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingVertical: 8, paddingRight: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator },
  rowStack: { flexDirection: 'column', alignItems: 'stretch', gap: 8, paddingVertical: 12 },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: { color: c.label, fontSize: 17 },
  segment: { flexDirection: 'row', backgroundColor: c.fill, borderRadius: 9, padding: 2 },
  segItem: { flex: 1, paddingVertical: 6, borderRadius: 7, alignItems: 'center' },
  segActive: { backgroundColor: c.segOn, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  segText: { color: c.label, fontSize: 13, fontWeight: '500' },
  segTextActive: { fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.fill, borderRadius: 9 },
  stepBtn: { width: 44, height: 32, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: c.label, fontSize: 20 },
  stepValue: { color: c.label, fontSize: 17, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  cta: { marginTop: 16, backgroundColor: c.accent, borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: c.onAccent, fontWeight: '600', fontSize: 17 },
  error: { color: '#FF3B30', textAlign: 'center', fontWeight: '500', marginTop: 4 },
  loading: { textAlign: 'center', color: c.secondary, paddingVertical: 24 },
  sectionTitle: { color: c.label, fontSize: 22, fontWeight: '700', marginTop: 20, marginBottom: 4, marginLeft: 4 },
  footer: { textAlign: 'center', color: c.secondary, fontSize: 12, marginTop: 20 },
});
