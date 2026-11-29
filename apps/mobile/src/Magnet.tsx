import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';
import { ingredientEmoji } from '@buzdolabi/shared';
import { brand, magnetStyle } from './theme';

/** Kapağa "yapışarak" giren, yükleme sırasında sallanan malzeme mıknatısı */
export function Magnet({ name, index, shaking, onRemove }: { name: string; index: number; shaking: boolean; onRemove: () => void }) {
  const { color, tilt } = magnetStyle(name);
  const enter = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 5, tension: 120, delay: index * 40, useNativeDriver: true }).start();
  }, [enter, index]);

  useEffect(() => {
    if (!shaking) { wobble.stopAnimation(); wobble.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(wobble, { toValue: 1, duration: 300, delay: index * 60, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(wobble, { toValue: -1, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [shaking, wobble, index]);

  const rotate = Animated.add(wobble.interpolate({ inputRange: [-1, 1], outputRange: [-3, 3] }), tilt)
    .interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] });

  return (
    <Animated.View style={[styles.magnet, { backgroundColor: color, opacity: enter, transform: [
      { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) },
      { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
      { rotate },
    ] }]}>
      <Text style={styles.emoji}>{ingredientEmoji(name)}</Text>
      <Text style={styles.name}>{name}</Text>
      <Pressable onPress={onRemove} hitSlop={8} style={styles.x} accessibilityLabel={`${name} malzemesini çıkar`}>
        <Text style={styles.xText}>×</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  magnet: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: 6, paddingVertical: 8, borderRadius: 13, borderBottomWidth: 3, borderBottomColor: 'rgba(0,0,0,0.14)', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 6 }, elevation: 5 },
  emoji: { fontSize: 18 },
  name: { color: brand.onTone, fontWeight: '800', fontSize: 15 },
  x: { width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(36,19,47,0.14)', alignItems: 'center', justifyContent: 'center' },
  xText: { color: brand.onTone, fontSize: 14, lineHeight: 16, fontWeight: '700' },
});
