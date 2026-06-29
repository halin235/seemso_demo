import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';

/**
 * 스플래시 화면
 * 브랜드 색상: 초록(Success) + 파랑(Primary) 그라디언트
 * 로고 펄스 애니메이션 후 자동으로 온보딩으로 전환
 */
interface Props {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: Props) {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 400,
        delay: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(onFinish, 2200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#10B981', '#2563EB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View style={[styles.logoWrap, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🌍</Text>
        </View>
        <Text style={styles.logoText}>Seem_so</Text>
      </Animated.View>

      <Animated.Text style={[styles.tagline, { opacity: subtitleOpacity }]}>
        가상 세계를 탐험하며 영어를 마스터해요
      </Animated.Text>

      <Animated.View style={[styles.loadingDots, { opacity: subtitleOpacity }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.dot} />
        ))}
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  logoWrap: { alignItems: 'center', gap: Spacing.md },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  logoEmoji: { fontSize: 52 },
  logoText: {
    fontSize: Typography.xxxl,
    fontWeight: Typography.extrabold,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Typography.base,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: Typography.medium,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  loadingDots: {
    position: 'absolute',
    bottom: Spacing.xxxl,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});
