import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { stepMinutes, type ApiRecipe } from '@buzdolabi/shared';
import { brand } from './theme';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Tam ekran adım adım pişirme modu, adımda süre geçiyorsa zamanlayıcı ile */
export function CookingMode({ recipe, onClose }: { recipe: ApiRecipe | null; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => { setStep(0); setLeft(null); }, [recipe]);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => (l === null ? null : l - 1)), 1000);
    return () => clearTimeout(t);
  }, [left]);

  if (!recipe) return null;
  const last = recipe.steps.length - 1;
  const minutes = stepMinutes(recipe.steps[step] ?? '');
  const go = (d: number) => { setStep((s) => Math.min(last, Math.max(0, s + d))); setLeft(null); };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={s.wrap}>
        <View style={s.inner}>
          <View style={s.top}>
            <View style={{ flex: 1 }}>
              <Text style={s.kicker}>PİŞİRME MODU</Text>
              <Text style={s.title}>{recipe.title}</Text>
            </View>
            <Pressable onPress={onClose} style={s.close} accessibilityLabel="Pişirme modunu kapat"><Text style={s.closeText}>×</Text></Pressable>
          </View>
          <View style={s.progress}>
            {recipe.steps.map((_, i) => <View key={i} style={[s.bar, i <= step && { backgroundColor: brand.saffron }]} />)}
          </View>

          <View style={s.stage}>
            <Text style={s.num}>Adım {step + 1}<Text style={{ color: brand.fridgeMuted }}> / {recipe.steps.length}</Text></Text>
            <Text style={s.text}>{recipe.steps[step]}</Text>
            {minutes !== null && (
              left === null ? (
                <Pressable onPress={() => setLeft(minutes * 60)} style={s.timerBtn}><Text style={s.timerBtnText}>⏱ {minutes} dakikalık zamanlayıcı başlat</Text></Pressable>
              ) : left > 0 ? (
                <View style={s.timerRow}>
                  <Text style={s.time}>{fmt(left)}</Text>
                  <Pressable onPress={() => setLeft(null)} style={s.timerBtn}><Text style={s.timerBtnText}>Durdur</Text></Pressable>
                </View>
              ) : <Text style={s.time}>Süre doldu!</Text>
            )}
          </View>

          <View style={s.nav}>
            <Pressable onPress={() => go(-1)} disabled={step === 0} style={[s.prev, step === 0 && { opacity: 0.3 }]}><Text style={s.prevText}>← Önceki</Text></Pressable>
            <Pressable onPress={step < last ? () => go(1) : onClose} style={s.next}>
              <Text style={s.nextText}>{step < last ? 'Sonraki adım →' : 'Afiyet olsun!'}</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: brand.fridgeDeep },
  inner: { flex: 1, padding: 24, gap: 20 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  kicker: { color: brand.saffron, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: brand.fridgeInk, fontSize: 19, fontWeight: '700', marginTop: 2 },
  close: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: brand.fridgeInk, fontSize: 26, lineHeight: 28 },
  progress: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)' },
  stage: { flex: 1, justifyContent: 'center', gap: 18 },
  num: { color: brand.saffron, fontSize: 17, fontWeight: '800' },
  text: { color: brand.fridgeInk, fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  time: { color: brand.saffron, fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  timerBtn: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', backgroundColor: 'rgba(255,255,255,0.08)' },
  timerBtnText: { color: brand.fridgeInk, fontWeight: '600', fontSize: 15 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  prev: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  prevText: { color: brand.fridgeInk, fontWeight: '700', fontSize: 16 },
  next: { flex: 1, paddingVertical: 16, borderRadius: 999, backgroundColor: brand.saffron, alignItems: 'center' },
  nextText: { color: brand.onTone, fontWeight: '800', fontSize: 17 },
});
