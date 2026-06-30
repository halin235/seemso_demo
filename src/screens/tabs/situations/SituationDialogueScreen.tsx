import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { Scenario } from '../SituationsScreen';

/**
 * 탭 3: 상황 대화화면 (Main)
 * @design/탭 3 Main.png
 *
 * 레이아웃:
 *  ┌─────────────────────────────┐
 *  │ ← 제목                  ⋮  │  헤더
 *  │  ● ● ● ● ●  3/7 DIALOGUE  │  진행 도트 + "Hint N left"
 *  │  ┌──────────────────────┐  │
 *  │  │  NPC 아치형 아바타    │  │  NPC 캐릭터 (반원 아치)
 *  │  └──────────────────────┘  │
 *  │  [NPC 말풍선]               │  다크 블루 버블
 *  │  — Select a response —     │  힌트 텍스트
 *  │  [ 응답 선택지 1 ]          │
 *  │  [ 응답 선택지 2 ]          │
 *  │  [ 응답 선택지 3 ]          │
 *  │  [🎤 Speak] [💡] [🔊]     │  하단 컨트롤
 *  └─────────────────────────────┘
 */

const { width, height } = Dimensions.get('window');

const D = {
  bg:         '#0D0D1A',
  npcBg:      '#1A1440',   // NPC 아치 배경
  bubble:     '#1E3A5F',   // NPC 말풍선 다크 블루
  optionCard: '#1A1A2E',
  optionBorder:'#2D2D48',
  speakGradL: '#F97316',   // Speak 버튼 왼쪽 (오렌지)
  speakGradR: '#EF4444',   // Speak 버튼 오른쪽 (레드)
  purple:     '#7C3AED',
  gold:       '#FBBF24',
  green:      '#22C55E',
  text:       '#F9FAFB',
  textSub:    '#9CA3AF',
  textMuted:  '#6B7280',
  iconBtn:    '#1F2937',
};

// ─── 시나리오별 대화 스크립트 ────────────────────────────────────
interface DialogueTurn {
  npcText:    string;
  options:    { text: string; isCorrect: boolean }[];
}

const DIALOGUE_MAP: Record<number, DialogueTurn[]> = {
  1: [
    { npcText: 'Hello! What seems to be the problem today?', options: [{ text: 'My washing machine is broken.', isCorrect: true }, { text: 'I need help with my TV.', isCorrect: false }, { text: 'The lights are flickering.', isCorrect: false }] },
    { npcText: 'Can you describe the issue in more detail?', options: [{ text: 'It makes a loud noise and stops mid-cycle.', isCorrect: true }, { text: 'The water won\'t drain properly.', isCorrect: false }, { text: 'It doesn\'t start at all.', isCorrect: false }] },
    { npcText: 'When did this problem start?', options: [{ text: 'It started this morning.', isCorrect: true }, { text: 'It has been broken for weeks.', isCorrect: false }, { text: 'It just started now.', isCorrect: false }] },
    { npcText: 'Have you tried restarting the machine?', options: [{ text: 'Yes, but it didn\'t help.', isCorrect: true }, { text: 'No, I haven\'t tried that.', isCorrect: false }, { text: 'I don\'t know how to restart it.', isCorrect: false }] },
    { npcText: 'I\'ll need to check the drain filter first.', options: [{ text: 'Okay, please go ahead.', isCorrect: true }, { text: 'What is a drain filter?', isCorrect: false }, { text: 'I already checked that.', isCorrect: false }] },
    { npcText: 'The repair should take about an hour. Is that okay?', options: [{ text: 'That\'s fine, I\'ll wait.', isCorrect: true }, { text: 'Can it be done faster?', isCorrect: false }, { text: 'I\'ll come back later.', isCorrect: false }] },
    { npcText: 'All done! The machine should work fine now.', options: [{ text: 'Thank you so much!', isCorrect: true }, { text: 'Are you sure it\'s fixed?', isCorrect: false }, { text: 'How much does it cost?', isCorrect: false }] },
  ],
  2: [
    { npcText: 'Hello, what brings you to the ER today?', options: [{ text: 'I have severe chest pain.', isCorrect: true }, { text: 'I need a checkup.', isCorrect: false }, { text: 'I\'m here to visit someone.', isCorrect: false }] },
    { npcText: 'On a scale of 1 to 10, how bad is the pain?', options: [{ text: 'About a 7 out of 10.', isCorrect: true }, { text: 'Very mild, around 2.', isCorrect: false }, { text: 'It\'s unbearable.', isCorrect: false }] },
  ],
};

const DEFAULT_DIALOGUE: DialogueTurn[] = [
  { npcText: 'Hello! How can I help you today?', options: [{ text: 'I need some assistance.', isCorrect: true }, { text: 'Just browsing, thanks.', isCorrect: false }, { text: 'I\'m not sure.', isCorrect: false }] },
  { npcText: 'Could you describe the situation further?', options: [{ text: 'Sure, let me explain.', isCorrect: true }, { text: 'I don\'t know how to explain.', isCorrect: false }, { text: 'It\'s complicated.', isCorrect: false }] },
];

interface Props {
  scenario:   Scenario;
  onBack:     () => void;
  onComplete: () => void;
}

export default function SituationDialogueScreen({ scenario, onBack, onComplete }: Props) {
  const dialogue  = DIALOGUE_MAP[scenario.id] ?? DEFAULT_DIALOGUE;
  const total     = dialogue.length;

  const [turnIdx,   setTurnIdx]   = useState(0);
  const [selected,  setSelected]  = useState<number | null>(null);
  const [hintsLeft, setHintsLeft] = useState(2);
  const [hintUsed,  setHintUsed]  = useState(false);
  const [isSpeaking,setIsSpeaking]= useState(false);

  const current = dialogue[Math.min(turnIdx, total - 1)];

  // 타이핑 애니메이션
  const [displayed, setDisplayed] = useState('');
  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setDisplayed('');
    setSelected(null);
    setHintUsed(false);
    let idx = 0;
    typingRef.current = setInterval(() => {
      idx++;
      setDisplayed(current.npcText.slice(0, idx));
      if (idx >= current.npcText.length) {
        if (typingRef.current) clearInterval(typingRef.current);
      }
    }, 28);
    return () => { if (typingRef.current) clearInterval(typingRef.current); };
  }, [turnIdx]);

  // 말하기 버튼 펄스 애니메이션
  const speakPulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (isSpeaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(speakPulse, { toValue: 1.06, duration: 400, useNativeDriver: true }),
          Animated.timing(speakPulse, { toValue: 1.0,  duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      speakPulse.setValue(1);
    }
  }, [isSpeaking]);

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = current.options[idx].isCorrect;
    setTimeout(() => {
      if (turnIdx + 1 >= total) {
        onComplete();
      } else {
        setTurnIdx((prev) => prev + 1);
      }
    }, correct ? 1000 : 1400);
  };

  const handleHint = () => {
    if (hintsLeft > 0 && !hintUsed) {
      setHintsLeft((prev) => prev - 1);
      setHintUsed(true);
    }
  };

  const getOptionStyle = (idx: number) => {
    if (selected === null) {
      if (hintUsed && current.options[idx].isCorrect) return os.optionHint;
      return os.option;
    }
    if (idx === selected) {
      return current.options[idx].isCorrect ? os.optionCorrect : os.optionWrong;
    }
    return os.option;
  };

  const getOptionTextColor = (idx: number) => {
    if (selected !== null && idx === selected) {
      return current.options[idx].isCorrect ? '#22C55E' : '#EF4444';
    }
    if (hintUsed && current.options[idx].isCorrect) return D.gold;
    return D.text;
  };

  return (
    <SafeAreaView style={s.safe}>
      {/* ── 헤더 ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.iconRound} onPress={onBack} activeOpacity={0.7}>
          <Text style={s.iconText}>←</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={2}>{scenario.titleEn}</Text>
        <TouchableOpacity style={s.iconRound} activeOpacity={0.7}>
          <Text style={s.iconText}>⋯</Text>
        </TouchableOpacity>
      </View>

      {/* ── 진행 도트 + 힌트 배지 ── */}
      <View style={s.progressRow}>
        <View style={s.dotsWrap}>
          <View style={s.dotsRow}>
            {Array.from({ length: total }).map((_, i) => (
              <View
                key={i}
                style={[s.dot, i === turnIdx && s.dotActive, i < turnIdx && s.dotDone]}
              />
            ))}
          </View>
          <Text style={s.dialogueCount}>{turnIdx + 1}/{total} DIALOGUE</Text>
        </View>
        <TouchableOpacity style={s.hintBadge} onPress={handleHint} activeOpacity={0.8}>
          <Text style={s.hintIcon}>💡</Text>
          <Text style={s.hintText}>Hint {hintsLeft} left</Text>
        </TouchableOpacity>
      </View>

      {/* ── NPC 아바타 (아치형) ── */}
      <View style={s.npcWrap}>
        <View style={s.archOuter}>
          <View style={s.archInner}>
            <Text style={s.npcEmoji}>🤖</Text>
          </View>
        </View>
      </View>

      {/* ── NPC 말풍선 ── */}
      <View style={s.bubbleWrap}>
        <View style={s.bubble}>
          <Text style={s.bubbleText}>{displayed}</Text>
        </View>
      </View>

      {/* ── 응답 선택 ── */}
      <ScrollView style={s.optionsScroll} contentContainerStyle={s.optionsContent} showsVerticalScrollIndicator={false}>
        <Text style={s.selectHint}>— Select a response or speak —</Text>
        {current.options.map((opt, idx) => (
          <TouchableOpacity
            key={idx}
            style={[os.option, getOptionStyle(idx)]}
            onPress={() => handleSelect(idx)}
            activeOpacity={0.82}
            disabled={selected !== null}
          >
            <Text style={[os.optionText, { color: getOptionTextColor(idx) }]}>
              {opt.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── 하단 컨트롤 바 ── */}
      <View style={s.controlBar}>
        {/* 🎤 Speak 버튼 */}
        <Animated.View style={[s.speakWrap, { transform: [{ scale: speakPulse }] }]}>
          <TouchableOpacity
            onPress={() => setIsSpeaking((prev) => !prev)}
            activeOpacity={0.88}
            style={s.speakTouch}
          >
            <LinearGradient
              colors={[D.speakGradL, D.speakGradR]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={s.speakBtn}
            >
              <Text style={s.speakBtnText}>🎤  {isSpeaking ? 'Listening...' : 'Speak'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* 💡 힌트 버튼 */}
        <TouchableOpacity style={s.roundIconBtn} onPress={handleHint} activeOpacity={0.8}>
          <Text style={s.roundIconText}>💡</Text>
        </TouchableOpacity>

        {/* 🔊 TTS 버튼 */}
        <TouchableOpacity style={s.roundIconBtn} activeOpacity={0.8}>
          <Text style={s.roundIconText}>🔊</Text>
        </TouchableOpacity>
      </View>

      {/* SWIPE DOWN hint */}
      <Text style={s.swipeHint}>SWIPE DOWN TO EXIT</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: D.bg },

  header:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8, paddingBottom: 6, gap: 10 },
  iconRound:   { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  iconText:    { fontSize: 16, color: '#fff' },
  headerTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#fff', textAlign: 'center' },

  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 6 },
  dotsWrap:    { alignItems: 'center', gap: 4 },
  dotsRow:     { flexDirection: 'row', gap: 5 },
  dot:         { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#2D2D48' },
  dotActive:   { backgroundColor: D.purple, width: 18 },
  dotDone:     { backgroundColor: '#6D28D9' },
  dialogueCount:{ fontSize: 10, fontWeight: '700', color: D.textMuted, letterSpacing: 1.2, marginTop: 2 },
  hintBadge:   { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(251,191,36,0.15)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 4, borderWidth: 1, borderColor: 'rgba(251,191,36,0.3)' },
  hintIcon:    { fontSize: 13 },
  hintText:    { fontSize: 12, fontWeight: '600', color: D.gold },

  // NPC 아치형 아바타
  npcWrap:    { alignItems: 'center', marginBottom: 10, height: height * 0.22 },
  archOuter:  { width: width * 0.58, height: height * 0.22, borderTopLeftRadius: width * 0.29, borderTopRightRadius: width * 0.29, backgroundColor: D.npcBg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  archInner:  { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(124,58,237,0.15)', alignItems: 'center', justifyContent: 'center' },
  npcEmoji:   { fontSize: 58 },

  // NPC 말풍선
  bubbleWrap:  { paddingHorizontal: 20, marginBottom: 10 },
  bubble:      { backgroundColor: D.bubble, borderRadius: 16, borderTopLeftRadius: 4, padding: 16 },
  bubbleText:  { fontSize: 16, color: '#fff', lineHeight: 24, fontWeight: '500' },

  // 응답 선택
  optionsScroll:  { flex: 1 },
  optionsContent: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  selectHint:     { fontSize: 12, color: D.textMuted, textAlign: 'center', marginBottom: 4 },

  // 하단 컨트롤
  controlBar:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  speakWrap:   { flex: 1 },
  speakTouch:  { borderRadius: 28, overflow: 'hidden' },
  speakBtn:    { borderRadius: 28, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  speakBtnText:{ fontSize: 16, fontWeight: '700', color: '#fff' },
  roundIconBtn:{ width: 52, height: 52, borderRadius: 26, backgroundColor: D.iconBtn, alignItems: 'center', justifyContent: 'center' },
  roundIconText:{ fontSize: 22 },

  swipeHint: { textAlign: 'center', fontSize: 10, color: D.textMuted, paddingBottom: 6, letterSpacing: 1.5 },
});

const os = StyleSheet.create({
  option: {
    backgroundColor: D.optionCard,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: D.optionBorder,
  },
  optionHint:    { backgroundColor: 'rgba(251,191,36,0.08)', borderColor: 'rgba(251,191,36,0.5)' },
  optionCorrect: { backgroundColor: 'rgba(34,197,94,0.1)',   borderColor: '#22C55E' },
  optionWrong:   { backgroundColor: 'rgba(239,68,68,0.1)',   borderColor: '#EF4444' },
  optionText:    { fontSize: 15, fontWeight: '500', color: D.text },
});
