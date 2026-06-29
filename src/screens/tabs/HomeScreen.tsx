import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

const { width } = Dimensions.get('window');

// 오늘의 학습 데이터 (추후 API 연동)
const todayGoal = { done: 3, total: 5 };
const streakDays = 14;
const todaySentence = {
  en: 'My washing machine is broken.',
  kr: '세탁기가 고장났어요.',
  situation: '가정 · 수리 요청',
};

export default function HomeScreen() {
  const progress = todayGoal.done / todayGoal.total;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 헤더 */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>안녕하세요 👋</Text>
            <Text style={styles.name}>오늘도 함께 탐험해요!</Text>
          </View>
          {/* 스트릭 배지 — @design/seemso_depth30_search_main.png 별점 색상 참조 */}
          <View style={styles.streakBadge}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={styles.streakText}>{streakDays}일</Text>
          </View>
        </View>

        {/* 오늘의 목표 카드 */}
        {/* @design/seemso_tab2_depth20_wireframe.png — XP 바, 완료 표시 참조 */}
        <View style={[styles.card, styles.goalCard]}>
          <View style={styles.goalHeader}>
            <Text style={styles.cardTitle}>오늘의 학습 목표</Text>
            <Text style={styles.goalCount}>
              <Text style={styles.goalDone}>{todayGoal.done}</Text>
              {' / '}{todayGoal.total} 완료
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
          <View style={styles.goalSteps}>
            {Array.from({ length: todayGoal.total }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.goalDot,
                  i < todayGoal.done ? styles.goalDotDone : styles.goalDotPending,
                ]}
              >
                {i < todayGoal.done && <Text style={styles.goalDotCheck}>✓</Text>}
              </View>
            ))}
          </View>
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>오늘의 플랜 시작하기 →</Text>
          </TouchableOpacity>
        </View>

        {/* 오늘의 한 문장 */}
        {/* @design/seemso_depth31_dialogue.png — 대화 버블 컨셉 참조 */}
        <View style={[styles.card, styles.sentenceCard]}>
          <View style={styles.sentenceHeader}>
            <Text style={styles.sentenceBadge}>{todaySentence.situation}</Text>
            <Text style={styles.cardTitle}>오늘의 한 문장</Text>
          </View>
          <View style={styles.sentenceBubble}>
            <Text style={styles.sentenceEn}>"{todaySentence.en}"</Text>
          </View>
          <Text style={styles.sentenceKr}>{todaySentence.kr}</Text>
          <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.85}>
            <Text style={styles.secondaryBtnText}>이 상황 연습하기 →</Text>
          </TouchableOpacity>
        </View>

        {/* 빠른 접근 */}
        <Text style={styles.sectionTitle}>빠른 탐험</Text>
        <View style={styles.quickGrid}>
          {quickItems.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.quickCard, { backgroundColor: item.bg }]} activeOpacity={0.8}>
              <Text style={styles.quickIcon}>{item.icon}</Text>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* XP 현황 */}
        {/* @design/seemso_tab2_depth20_wireframe.png — XP 배지 참조 */}
        <View style={[styles.card, styles.xpCard]}>
          <Text style={styles.xpTitle}>🏆 내 학습 현황</Text>
          <View style={styles.xpRow}>
            <View style={styles.xpItem}>
              <Text style={styles.xpValue}>1,240</Text>
              <Text style={styles.xpLabel}>총 XP</Text>
            </View>
            <View style={styles.xpDivider} />
            <View style={styles.xpItem}>
              <Text style={styles.xpValue}>37</Text>
              <Text style={styles.xpLabel}>저장된 단어</Text>
            </View>
            <View style={styles.xpDivider} />
            <View style={styles.xpItem}>
              <Text style={styles.xpValue}>12</Text>
              <Text style={styles.xpLabel}>완료 시나리오</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const quickItems = [
  { id: 1, icon: '🗺️', label: '지도 탐험', bg: Colors.successLight },
  { id: 2, icon: '🔍', label: '상황 검색', bg: Colors.primaryBg },
  { id: 3, icon: '📖', label: '단어 복습', bg: Colors.warningLight },
  { id: 4, icon: '🎮', label: '퀴즈 도전', bg: '#FCE7F3' },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgSecondary },
  scroll: { flex: 1 },
  content: { paddingBottom: Spacing.xxxl },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  name: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: 4,
  },
  streakIcon: { fontSize: 16 },
  streakText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.xpGoldDark,
  },

  card: {
    backgroundColor: Colors.bgPrimary,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.md,
  },
  cardTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },

  goalCard: {},
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  goalCount: { fontSize: Typography.sm, color: Colors.textSecondary },
  goalDone: { color: Colors.primary, fontWeight: Typography.bold },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.bgTertiary,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  // @design/seemso_tab2_depth20_wireframe.png — XP 바 초록색 참조
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
  },
  goalSteps: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  goalDot: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalDotDone: { backgroundColor: Colors.success },
  goalDotPending: { backgroundColor: Colors.bgTertiary },
  goalDotCheck: { color: '#fff', fontWeight: Typography.bold, fontSize: 14 },

  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: Typography.semibold,
    fontSize: Typography.base,
  },

  sentenceCard: {},
  sentenceHeader: { marginBottom: Spacing.sm },
  sentenceBadge: {
    fontSize: Typography.xs,
    color: Colors.categoryHome,
    fontWeight: Typography.semibold,
    marginBottom: 4,
  },
  // @design/seemso_depth31_dialogue.png — NPC 버블 배경 참조
  sentenceBubble: {
    backgroundColor: Colors.primaryBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primaryLight,
  },
  sentenceEn: {
    fontSize: Typography.md,
    fontWeight: Typography.medium,
    color: Colors.primary,
    lineHeight: Typography.lineHeightMd,
  },
  sentenceKr: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: Colors.primary,
    fontWeight: Typography.semibold,
    fontSize: Typography.sm,
  },

  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  quickCard: {
    width: (width - Spacing.base * 2 - Spacing.sm) / 2,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  quickIcon: { fontSize: 28 },
  quickLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },

  // @design/seemso_tab2_depth20_wireframe.png — XP 표시 참조
  xpCard: { flexDirection: 'column' },
  xpTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  xpItem: { alignItems: 'center' },
  xpValue: {
    fontSize: Typography.xl,
    fontWeight: Typography.extrabold,
    color: Colors.primary,
  },
  xpLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  xpDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
});
