import { useState } from 'react';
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
import { colors } from './src/theme';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';
const TIMES: { label: string; value?: number }[] = [
  { label: 'Fark etmez' }, { label: '15 dk', value: 15 }, { label: '30 dk', value: 30 }, { label: '1 saat', value: 60 },
];

function Segment<T>({ options, value, onChange }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.label} onPress={() => onChange(o.value)} style={[styles.segItem, active && styles.segActive]}>
            <Text style={[styles.segText, active && styles.segTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function App() {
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

  const suggestions = SUGGESTED_INGREDIENTS.filter((s) => !ingredients.includes(s)).slice(0, 8);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.badge}>Yapay zekâ destekli</Text>
          <Text style={styles.title}>Buzdolabı Şefi</Text>
          <Text style={styles.subtitle}>Dolabında ne varsa yaz, sana ev usulü tarifler hazırlayalım.</Text>

          <View style={styles.panel}>
            <Text style={styles.label}>Buzdolabında neler var?</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={commitDraft}
                placeholder="ör. yumurta, domates, biber"
                placeholderTextColor={colors.muted}
                returnKeyType="done"
                submitBehavior="submit"
                style={styles.input}
              />
              <Pressable onPress={commitDraft} style={styles.addBtn}><Text style={styles.addText}>Ekle</Text></Pressable>
            </View>

            {ingredients.length > 0 && (
              <View style={styles.chips}>
                {ingredients.map((i) => (
                  <Pressable key={i} onPress={() => setIngredients((c) => c.filter((x) => x !== i))} style={styles.chip} accessibilityLabel={`${i} malzemesini çıkar`}>
                    <Text style={styles.chipText}>{i}  ×</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.chips}>
              {suggestions.map((s) => (
                <Pressable key={s} onPress={() => setIngredients((c) => addIngredients(c, s))} style={styles.ghost}>
                  <Text style={styles.ghostText}>+ {s}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.optLabel}>Beslenme</Text>
            <Segment options={DIETS.map((d) => ({ label: DIET_LABELS[d], value: d }))} value={diet} onChange={setDiet} />
            <Text style={styles.optLabel}>Süre</Text>
            <Segment options={TIMES.map((t) => ({ label: t.label, value: t.value }))} value={maxMinutes} onChange={setMaxMinutes} />
            <Text style={styles.optLabel}>Kişi sayısı</Text>
            <Segment options={[1, 2, 4, 6].map((n) => ({ label: String(n), value: n }))} value={servings} onChange={setServings} />
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Sadece elimdekiler</Text>
              <Switch value={strict} onValueChange={setStrict} trackColor={{ true: colors.accent }} />
            </View>

            <Pressable onPress={generate} disabled={loading} style={[styles.primary, loading && { opacity: 0.6 }]}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Tarif öner</Text>}
            </Pressable>
            {error && <Text style={styles.error}>{error}</Text>}
          </View>

          {loading && <Text style={styles.loading}>🍲 Şef malzemelerine bakıyor…</Text>}
          {!loading && recipes.map((r, idx) => <RecipeCard key={`${r.title}-${idx}`} recipe={r} defaultOpen={idx === 0} />)}

          <Text style={styles.footer}>Tarifler yapay zekâ ile üretilir; alerjilerini göz önünde bulundur.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 16, paddingTop: 32, gap: 12 },
  badge: { alignSelf: 'center', backgroundColor: colors.accentSoft, color: colors.accent, fontWeight: '600', fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  title: { textAlign: 'center', fontSize: 34, fontWeight: '700', color: colors.text, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  subtitle: { textAlign: 'center', color: colors.muted, marginBottom: 8 },
  panel: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 8 },
  label: { fontWeight: '600', color: colors.text },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.bg, color: colors.text },
  addBtn: { justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  addText: { fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { color: colors.accent, fontWeight: '500' },
  ghost: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  ghostText: { color: colors.muted, fontSize: 13 },
  optLabel: { color: colors.muted, fontSize: 13, marginTop: 6 },
  segment: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  segItem: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  segActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  segText: { color: colors.text, fontSize: 13 },
  segTextActive: { color: '#fff', fontWeight: '600' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  switchText: { color: colors.text },
  primary: { marginTop: 8, backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  error: { color: colors.accent, fontWeight: '500' },
  loading: { textAlign: 'center', color: colors.muted, paddingVertical: 24 },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 16 },
});
