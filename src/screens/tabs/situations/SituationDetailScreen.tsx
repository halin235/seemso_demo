import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { Scenario } from '../SituationsScreen';

/**
 * 탭 3: 상황 실행화면 (브리핑)
 * @design/탭 3 실행화면.png
 *
 * 레이아웃:
 *  - 헤더: ← 뒤로 + 시나리오 제목 + ⋮
 *  - 대형 기기 일러스트 (반투명 원 + 이모지)
 *  - 정보 카드: SITUATION + GOAL + 대화 횟수
 *  - "Start Conversation ▶" 퍼플 그라데이션 버튼
 */

const { width, height } = Dimensions.get('window');

const D = {
  bg:          '#0D0D1A',
  card:        'rgba(26,26,46,0.95)',
  cardBorder:  '#2D2D48',
  purple:      '#7C3AED',
  purpleEnd:   '#6D28D9',
  green:       '#86EFAC',
  text:        '#F9FAFB',
  textSub:     '#9CA3AF',
  textMuted:   '#6B7280',
  divider:     '#2D2D48',
};

interface Props {
  scenario: Scenario;
  onBack:   () => void;
  onStart:  () => void;
}

export default function SituationDetailScreen({ scenario, onBack, onStart }: Props) {
  return (
    <SafeAreaView style={s.safe}>
      {/* ── 헤더 ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Text style={s.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={2}>{scenario.titleEn}</Text>
        <TouchableOpacity style={s.menuBtn} activeOpacity={0.7}>
          <Text style={s.menuIcon}>⋯</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* ── 일러스트 영역 (@design/탭 3 실행화면.png 반투명 원 + 아이콘) ── */}
        <View style={s.illustWrap}>
          {/* 배경 원 */}
          <View style={s.illustCircle} />
          {/* 기기 아이콘 (시나리오 아이콘을 크게) */}
          <View style={s.illustInner}>
            <Text style={s.illustIcon}>{scenario.icon}</Text>
          </View>
        </View>

        {/* ── 정보 카드 (@design/탭 3 실행화면.png 하단 카드) ── */}
        <View style={s.infoCard}>
          {/* SITUATION */}
          <Text style={s.labelSituation}>SITUATION</Text>
          <Text style={s.infoText}>{scenario.situation}</Text>

          <View style={s.divider} />

          {/* GOAL */}
          <Text style={s.labelGoal}>GOAL</Text>
          <Text style={s.infoText}>{scenario.goal}</Text>

          {/* 대화 횟수 */}
          <View style={s.turnsRow}>
            <Text style={s.turnsIcon}>💬</Text>
            <Text style={s.turnsText}>Ends after {scenario.totalDialogues} dialogue turns</Text>
          </View>
        </View>

        {/* ── Start 버튼 ── */}
        <TouchableOpacity onPress={onStart} activeOpacity={0.88} style={s.startBtnWrap}>
          <LinearGradient
            colors={[D.purple, D.purpleEnd]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={s.startBtn}
          >
            <Text style={s.startBtnText}>Start Conversation</Text>
            <Text style={s.startBtnIcon}>▶</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: D.bg },
  content: { paddingHorizontal: 20, paddingBottom: 32 },

  // 헤더
  header:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  backBtn:     { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  backIcon:    { fontSize: 18, color: '#fff' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: '#fff', textAlign: 'center' },
  menuBtn:     { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  menuIcon:    { fontSize: 18, color: '#fff' },

  // 일러스트
  illustWrap:  { alignItems: 'center', justifyContent: 'center', height: height * 0.26, marginBottom: 8 },
  illustCircle:{ position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(124,58,237,0.12)', borderWidth: 1, borderColor: 'rgba(124,58,237,0.2)' },
  illustInner: { width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(30,20,70,0.8)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(124,58,237,0.3)' },
  illustIcon:  { fontSize: 52 },

  // 정보 카드
  infoCard:    { backgroundColor: D.card, borderRadius: 20, padding: 22, borderWidth: 1, borderColor: D.cardBorder, gap: 10, marginBottom: 20 },
  labelSituation: { fontSize: 11, fontWeight: '800', color: D.green, letterSpacing: 1.2 },
  labelGoal:      { fontSize: 11, fontWeight: '800', color: D.green, letterSpacing: 1.2 },
  infoText:    { fontSize: 15, color: '#fff', lineHeight: 23 },
  divider:     { height: 1, backgroundColor: D.divider, marginVertical: 4 },
  turnsRow:    { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  turnsIcon:   { fontSize: 14 },
  turnsText:   { fontSize: 13, color: D.textSub },

  // Start 버튼
  startBtnWrap:{ marginHorizontal: 0 },
  startBtn:    { borderRadius: 30, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startBtnText:{ fontSize: 17, fontWeight: '700', color: '#fff' },
  startBtnIcon:{ fontSize: 16, color: '#fff' },
});
