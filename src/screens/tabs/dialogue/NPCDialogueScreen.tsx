import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../../constants/theme';

/**
 * NPC 영상통화 UI (Zoom/FaceTime 컨셉)
 * @design/seemso_depth31_dialogue.png — 기존 채팅 UI → 영상통화로 리디자인
 *
 * 레이아웃:
 *  ┌──────────────────────────────────────┐
 *  │ [반투명 오버레이 헤더]                 │
 *  │  ┌────────────────────────────────┐  │
 *  │  │   AI 캐릭터 영상 영역           │  │
 *  │  │   (placeholder)                │  │
 *  │  │        🤖                      │  │
 *  │  │   ─ NPC 자막 ─                 │  │
 *  │  └────────────────────────────────┘  │
 *  │                         [🧑 셀프뷰] │
 *  │  — 응답 선택 —                       │
 *  │  [ 선택지 카드 ]                      │
 *  │  [ 🎤 ] [ 💡 ] [ 📵 ]  (컨트롤 바) │
 *  └──────────────────────────────────────┘
 */

const { width, height } = Dimensions.get('window');

// ─── 대화 스크립트 ────────────────────────────────────────────────
interface ResponseOption { text: string; isCorrect: boolean; }
interface DialogueTurn {
  npcText: string;
  npcName: string;
  options: ResponseOption[];
  newWord?: { word: string; meaning: string };
}

const DIALOGUE_SCRIPT: DialogueTurn[] = [
  {
    npcText: 'Hello! What seems to be the problem today?',
    npcName: '수리기사 NPC',
    options: [
      { text: 'My washing machine is broken.', isCorrect: true },
      { text: 'I need help with my TV.', isCorrect: false },
    ],
    newWord: { word: 'washing machine', meaning: '세탁기' },
  },
  {
    npcText: 'Can you describe the issue in more detail?',
    npcName: '수리기사 NPC',
    options: [
      { text: 'It makes a loud noise and stops mid-cycle.', isCorrect: true },
      { text: "The water won't drain properly.", isCorrect: false },
    ],
    newWord: { word: 'mid-cycle', meaning: '작동 중간에' },
  },
  {
    npcText: 'I see. When did this start happening?',
    npcName: '수리기사 NPC',
    options: [
      { text: 'It started this morning.', isCorrect: true },
      { text: 'About a week ago.', isCorrect: false },
    ],
  },
  {
    npcText: 'Have you tried restarting the machine?',
    npcName: '수리기사 NPC',
    options: [
      { text: "Yes, but it didn't help.", isCorrect: true },
      { text: "No, I haven't tried that yet.", isCorrect: false },
    ],
    newWord: { word: 'restart', meaning: '재시작하다' },
  },
  {
    npcText: "I'll need to take a look inside. Is that okay?",
    npcName: '수리기사 NPC',
    options: [
      { text: 'Yes, please go ahead.', isCorrect: true },
      { text: 'How long will it take?', isCorrect: false },
    ],
  },
  {
    npcText: 'I found the problem. The drain pump is clogged.',
    npcName: '수리기사 NPC',
    options: [
      { text: 'How much will the repair cost?', isCorrect: true },
      { text: 'Can you fix it today?', isCorrect: false },
    ],
    newWord: { word: 'drain pump', meaning: '배수 펌프' },
  },
  {
    npcText: 'It will be around 50,000 won. Shall I proceed?',
    npcName: '수리기사 NPC',
    options: [
      { text: 'Yes, please fix it.', isCorrect: true },
      { text: 'Let me think about it.', isCorrect: false },
    ],
  },
];

const TOTAL_TURNS = DIALOGUE_SCRIPT.length;
const INITIAL_HINTS = 3;

interface Props {
  scenarioTitle?: string;
  categoryLabel?: string;
  categoryColor?: string;
  onBack?: () => void;
  onComplete?: (savedWords: { word: string; meaning: string }[]) => void;
}

export default function NPCDialogueScreen({
  scenarioTitle = '세탁기 고장 설명하기',
  categoryLabel = '가정',
  categoryColor = Colors.categoryHome,
  onBack,
  onComplete,
}: Props) {
  const [currentTurn, setCurrentTurn]   = useState(0);
  const [phase, setPhase]               = useState<'npc-speaking' | 'user-selecting' | 'complete'>('npc-speaking');
  const [displayedText, setDisplayedText] = useState('');  // 타이핑 효과용
  const [hintsLeft, setHintsLeft]       = useState(INITIAL_HINTS);
  const [showHint, setShowHint]         = useState(false);
  const [savedWords, setSavedWords]     = useState<{ word: string; meaning: string }[]>([]);
  const [wrongSelected, setWrongSelected] = useState<number | null>(null);
  const [isMicOn, setIsMicOn]           = useState(false);
  const [lastUserText, setLastUserText] = useState('');   // 셀프뷰 자막

  // ─── 애니메이션 값들 ─────────────────────────────────────────
  const avatarPulse  = useRef(new Animated.Value(1)).current;   // AI 영상 영역 pulse
  const subtitleOpacity = useRef(new Animated.Value(0)).current; // 자막 페이드
  const micScale     = useRef(new Animated.Value(1)).current;   // 마이크 버튼 pulse
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const [toastWord, setToastWord] = useState<string | null>(null);
  const wrongFlash   = useRef(new Animated.Value(0)).current;

  // 타이핑 인터벌 ref
  const typeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── NPC 말하기 타이핑 효과 ─────────────────────────────────
  useEffect(() => {
    if (phase !== 'npc-speaking' || currentTurn >= TOTAL_TURNS) return;
    const fullText = DIALOGUE_SCRIPT[currentTurn].npcText;
    setDisplayedText('');
    subtitleOpacity.setValue(1);

    // 아바타 pulse (말하는 중)
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(avatarPulse, { toValue: 1.04, duration: 400, useNativeDriver: true }),
        Animated.timing(avatarPulse, { toValue: 1.0,  duration: 400, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    // 타이핑 효과
    let i = 0;
    typeRef.current = setInterval(() => {
      i++;
      setDisplayedText(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(typeRef.current!);
        pulseLoop.stop();
        avatarPulse.setValue(1);
        setTimeout(() => setPhase('user-selecting'), 400);
      }
    }, 38);

    return () => {
      if (typeRef.current) clearInterval(typeRef.current);
      pulseLoop.stop();
    };
  }, [phase, currentTurn]);

  // ─── 단어 저장 토스트 ────────────────────────────────────────
  const showWordToast = (word: string) => {
    setToastWord(word);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setToastWord(null));
  };

  // ─── 응답 선택 ───────────────────────────────────────────────
  const handleSelectOption = (idx: number) => {
    if (phase !== 'user-selecting') return;
    const turn = DIALOGUE_SCRIPT[currentTurn];
    const opt  = turn.options[idx];

    if (!opt.isCorrect) {
      setWrongSelected(idx);
      Animated.sequence([
        Animated.timing(wrongFlash, { toValue: 1, duration: 100, useNativeDriver: false }),
        Animated.timing(wrongFlash, { toValue: 0, duration: 200, useNativeDriver: false }),
      ]).start(() => setWrongSelected(null));
      return;
    }

    setLastUserText(opt.text);
    if (turn.newWord) {
      setSavedWords((p) => [...p, turn.newWord!]);
      showWordToast(turn.newWord.word);
    }

    const next = currentTurn + 1;
    if (next >= TOTAL_TURNS) {
      setPhase('complete');
    } else {
      setCurrentTurn(next);
      setPhase('npc-speaking');
      setShowHint(false);
    }
  };

  // ─── 마이크 애니메이션 ───────────────────────────────────────
  useEffect(() => {
    if (!isMicOn) { micScale.setValue(1); return; }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(micScale, { toValue: 1.15, duration: 500, useNativeDriver: true }),
        Animated.timing(micScale, { toValue: 1.0,  duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isMicOn]);

  const currentScript = DIALOGUE_SCRIPT[currentTurn];
  const wrongBg = wrongFlash.interpolate({
    inputRange: [0, 1], outputRange: ['rgba(239,68,68,0)', 'rgba(239,68,68,0.15)'],
  });

  if (phase === 'complete') {
    return <CompletionScreen savedWords={savedWords} onFinish={() => onComplete?.(savedWords)} />;
  }

  return (
    <View style={styles.root}>
      {/* ── 다크 배경 ── */}
      <LinearGradient colors={['#0F172A', '#1E293B', '#0F172A']} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* ── 단어 저장 토스트 ── */}
        {toastWord && (
          <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
            <Text style={styles.toastText}>📖 "{toastWord}" 단어장 저장!</Text>
          </Animated.View>
        )}

        {/* ── 오버레이 헤더 (반투명) ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
            <Text style={styles.backText}>← 나가기</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={[styles.catBadge, { backgroundColor: categoryColor + '44' }]}>
              <Text style={[styles.catBadgeText, { color: categoryColor }]}>{categoryLabel}</Text>
            </View>
            <Text style={styles.headerTitle} numberOfLines={1}>{scenarioTitle}</Text>
          </View>
          {/* 대화 진행 도트 */}
          <View style={styles.headerRight}>
            <Text style={styles.progressCount}>{Math.min(currentTurn + 1, TOTAL_TURNS)}/{TOTAL_TURNS}</Text>
            <View style={styles.dotRow}>
              {Array.from({ length: TOTAL_TURNS }).map((_, i) => (
                <View key={i} style={[
                  styles.dot,
                  i < currentTurn  ? styles.dotDone
                  : i === currentTurn ? styles.dotCurrent
                  : styles.dotPending,
                ]} />
              ))}
            </View>
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════
            AI 영상 통화 영역 (메인 콘텐츠)
        ═══════════════════════════════════════════════════ */}
        <View style={styles.videoArea}>
          {/* AI 영상 플레이스홀더 */}
          <Animated.View style={[styles.aiVideoWrap, { transform: [{ scale: avatarPulse }] }]}>
            {/* 카메라 프레임 테두리 */}
            <View style={styles.aiVideoFrame}>
              {/* 추후 실제 AI 영상이 들어갈 자리 */}
              <View style={styles.aiVideoPlaceholder}>
                {/* 코너 브래킷 장식 */}
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />

                {/* NPC 아바타 (추후 AI 영상으로 교체) */}
                <View style={styles.aiAvatarCircle}>
                  <Text style={styles.aiAvatarEmoji}>🤖</Text>
                </View>
                <Text style={styles.aiVideoLabel}>AI 캐릭터 영상 영역</Text>
                <Text style={styles.aiVideoSublabel}>placeholder — 추후 AI 영상 연동</Text>

                {/* 녹화 인디케이터 */}
                <View style={styles.liveIndicator}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>

                {/* NPC 이름 배지 */}
                <View style={styles.npcNameBadge}>
                  <Text style={styles.npcNameText}>{currentScript?.npcName}</Text>
                </View>

                {/* 말하는 중 파형 표시 */}
                {phase === 'npc-speaking' && (
                  <View style={styles.speakingWave}>
                    {[4,7,10,7,4,9,6,11,5,8].map((h, i) => (
                      <View key={i} style={[styles.waveBar, { height: h * 2.2 }]} />
                    ))}
                  </View>
                )}
              </View>
            </View>
          </Animated.View>

          {/* NPC 자막 — 현재 말하고 있는 텍스트 */}
          <View style={styles.subtitleWrap}>
            <Text style={styles.subtitleText}>
              {displayedText}
              {phase === 'npc-speaking' && <Text style={styles.cursor}>|</Text>}
            </Text>
          </View>

          {/* 셀프뷰 (내 화면) — 우하단 소화면 */}
          <View style={styles.selfView}>
            <View style={styles.selfViewInner}>
              <Text style={styles.selfViewEmoji}>🧑</Text>
            </View>
            <Text style={styles.selfViewLabel}>나</Text>
            {/* 마지막으로 선택한 응답 자막 */}
            {lastUserText !== '' && (
              <View style={styles.selfSubtitle}>
                <Text style={styles.selfSubtitleText} numberOfLines={2}>{lastUserText}</Text>
              </View>
            )}
          </View>

          {/* 난이도 / 힌트 오버레이 (좌하단) */}
          <View style={styles.metaOverlay}>
            <Text style={styles.metaStars}>{'★'.repeat(2)}{'☆'.repeat(1)}</Text>
            <Text style={styles.metaText}>보통</Text>
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════
            하단 인터랙션 영역
        ═══════════════════════════════════════════════════ */}
        <View style={styles.bottomPanel}>
          {/* 응답 선택 섹션 */}
          {phase === 'user-selecting' && (
            <View style={styles.responseSection}>
              <Text style={styles.responseLabel}>— 응답 선택 —</Text>

              {showHint && (
                <View style={styles.hintBanner}>
                  <Text style={styles.hintBannerText}>
                    💡 정답: "{currentScript?.options.find(o => o.isCorrect)?.text}"
                  </Text>
                </View>
              )}

              <Animated.View style={{ backgroundColor: wrongBg, borderRadius: Radius.md }}>
                {currentScript?.options.map((opt, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.responseBtn,
                      wrongSelected === i  && styles.responseBtnWrong,
                      showHint && opt.isCorrect && styles.responseBtnHint,
                    ]}
                    onPress={() => handleSelectOption(i)}
                    activeOpacity={0.8}
                  >
                    <Text style={[
                      styles.responseBtnText,
                      wrongSelected === i && { color: Colors.danger },
                    ]}>
                      {opt.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </Animated.View>
            </View>
          )}

          {/* NPC 말하는 중 안내 */}
          {phase === 'npc-speaking' && (
            <View style={styles.npcSpeakingBanner}>
              <View style={styles.speakingDots}>
                {[0,1,2].map(i => <View key={i} style={styles.speakingDot} />)}
              </View>
              <Text style={styles.npcSpeakingText}>수리기사 NPC가 말하는 중...</Text>
            </View>
          )}

          {/* ── 통화 컨트롤 바 (FaceTime/Zoom 스타일) ── */}
          <View style={styles.callControlBar}>
            {/* 마이크 ON/OFF */}
            <Animated.View style={{ transform: [{ scale: micScale }] }}>
              <TouchableOpacity
                style={[styles.callBtn, isMicOn && styles.callBtnActive]}
                onPress={() => setIsMicOn(v => !v)}
                activeOpacity={0.8}
              >
                <Text style={styles.callBtnIcon}>{isMicOn ? '🎤' : '🔇'}</Text>
              </TouchableOpacity>
            </Animated.View>
            <Text style={styles.callBtnLabel}>{isMicOn ? '마이크 ON' : '마이크 OFF'}</Text>

            {/* 힌트 버튼 */}
            <View style={styles.callBtnGroup}>
              <TouchableOpacity
                style={[styles.callBtn, styles.callBtnHint, hintsLeft === 0 && styles.callBtnDisabled]}
                onPress={() => {
                  if (hintsLeft > 0 && phase === 'user-selecting') {
                    setHintsLeft(h => h - 1);
                    setShowHint(true);
                  }
                }}
                activeOpacity={0.8}
                disabled={hintsLeft === 0}
              >
                <Text style={styles.callBtnIcon}>💡</Text>
                {hintsLeft > 0 && (
                  <View style={styles.callBtnBadge}>
                    <Text style={styles.callBtnBadgeText}>{hintsLeft}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.callBtnLabel}>힌트</Text>
            </View>

            {/* STT 음성 입력 (중앙 강조) */}
            <View style={styles.callBtnGroup}>
              <TouchableOpacity style={[styles.callBtn, styles.callBtnSTT]} activeOpacity={0.8}>
                <Text style={[styles.callBtnIcon, { fontSize: 26 }]}>🎙️</Text>
              </TouchableOpacity>
              <Text style={styles.callBtnLabel}>음성 답변</Text>
            </View>

            {/* 단어장 확인 */}
            <View style={styles.callBtnGroup}>
              <TouchableOpacity style={[styles.callBtn, styles.callBtnVocab]} activeOpacity={0.8}>
                <Text style={styles.callBtnIcon}>📖</Text>
                {savedWords.length > 0 && (
                  <View style={styles.callBtnBadge}>
                    <Text style={styles.callBtnBadgeText}>{savedWords.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.callBtnLabel}>저장 단어</Text>
            </View>

            {/* 통화 종료 */}
            <View style={styles.callBtnGroup}>
              <TouchableOpacity style={[styles.callBtn, styles.callBtnEnd]} onPress={onBack} activeOpacity={0.8}>
                <Text style={styles.callBtnIcon}>📵</Text>
              </TouchableOpacity>
              <Text style={[styles.callBtnLabel, { color: Colors.danger }]}>종료</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ─── 완료 화면 ───────────────────────────────────────────────────
function CompletionScreen({
  savedWords,
  onFinish,
}: {
  savedWords: { word: string; meaning: string }[];
  onFinish: () => void;
}) {
  return (
    <View style={completion.root}>
      <LinearGradient colors={['#0F172A', '#1E293B']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={completion.safe}>
        <Text style={completion.emoji}>🎉</Text>
        <Text style={completion.title}>대화 완료!</Text>
        <Text style={completion.subtitle}>모든 대화를 성공적으로 마쳤어요.</Text>

        {savedWords.length > 0 && (
          <ScrollView style={completion.wordListWrap} showsVerticalScrollIndicator={false}>
            <Text style={completion.wordListTitle}>📖 오늘 저장된 단어 ({savedWords.length}개)</Text>
            {savedWords.map((w, i) => (
              <View key={i} style={completion.wordRow}>
                <Text style={completion.wordEn}>{w.word}</Text>
                <Text style={completion.wordKr}>{w.meaning}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        <View style={completion.xpBadge}>
          <Text style={completion.xpText}>+120 XP 획득!</Text>
        </View>

        <TouchableOpacity style={completion.finishBtn} onPress={onFinish} activeOpacity={0.85}>
          <Text style={completion.finishBtnText}>완료하고 나가기 →</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

// ─── 스타일 ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: '#0F172A' },
  safe:  { flex: 1 },

  // ── 단어 저장 토스트 ──
  toast: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
    backgroundColor: 'rgba(16,185,129,0.92)',
    paddingVertical: 10, paddingHorizontal: Spacing.base,
    alignItems: 'center',
  },
  toastText: { color: '#fff', fontWeight: Typography.semibold, fontSize: Typography.sm },

  // ── 오버레이 헤더 ──
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.45)',
    gap: Spacing.sm,
  },
  backBtn:  { paddingRight: 4 },
  backText: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.sm, fontWeight: Typography.medium },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, overflow: 'hidden' },
  catBadge: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  catBadgeText: { fontSize: Typography.xs, fontWeight: Typography.bold },
  headerTitle: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: '#fff', flexShrink: 1 },
  headerRight: { alignItems: 'flex-end', gap: 4 },
  progressCount: { fontSize: Typography.xs, color: 'rgba(255,255,255,0.7)', fontWeight: Typography.medium },
  dotRow: { flexDirection: 'row', gap: 3 },
  dot:        { width: 7, height: 7, borderRadius: 3.5 },
  dotDone:    { backgroundColor: Colors.primary },
  dotCurrent: { backgroundColor: '#60A5FA' },
  dotPending: { backgroundColor: 'rgba(255,255,255,0.25)' },

  // ═══ AI 영상 영역 ═══
  videoArea: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },

  aiVideoWrap: {
    width: width * 0.88,
    height: height * 0.36,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },

  // 카메라 프레임 — Zoom/FaceTime 컨셉의 어두운 테두리
  aiVideoFrame: {
    flex: 1,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.lg,
  },

  // AI 영상 플레이스홀더 내부
  aiVideoPlaceholder: {
    flex: 1,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    position: 'relative',
  },

  // 코너 브래킷 장식
  corner: {
    position: 'absolute',
    width: 20, height: 20,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  cornerTL: { top: 10, left: 10, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 4 },
  cornerTR: { top: 10, right: 10, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 4 },
  cornerBL: { bottom: 10, left: 10, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 10, right: 10, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 4 },

  // AI 아바타
  aiAvatarCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
  },
  aiAvatarEmoji: { fontSize: 38 },
  aiVideoLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: Typography.sm, fontWeight: Typography.semibold,
  },
  aiVideoSublabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: Typography.xs,
  },

  // LIVE 인디케이터
  liveIndicator: {
    position: 'absolute', top: 10, left: 10,
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(239,68,68,0.85)',
    borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { color: '#fff', fontSize: 10, fontWeight: Typography.bold, letterSpacing: 0.5 },

  // NPC 이름 배지
  npcNameBadge: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3,
  },
  npcNameText: { color: '#fff', fontSize: Typography.xs, fontWeight: Typography.medium },

  // 말하는 중 파형
  speakingWave: {
    position: 'absolute', bottom: 36, right: 12,
    flexDirection: 'row', alignItems: 'flex-end', gap: 2,
  },
  waveBar: { width: 3, backgroundColor: Colors.success, borderRadius: 2 },

  // NPC 자막 영역
  subtitleWrap: {
    marginTop: Spacing.base,
    paddingHorizontal: Spacing.xl,
    minHeight: 52,
    alignItems: 'center',
  },
  subtitleText: {
    color: '#fff',
    fontSize: Typography.md,
    fontWeight: Typography.medium,
    textAlign: 'center',
    lineHeight: Typography.lineHeightMd,
    letterSpacing: 0.2,
  },
  cursor: { color: Colors.primaryLight, fontWeight: Typography.bold },

  // 셀프뷰 — FaceTime 소화면
  selfView: {
    position: 'absolute',
    bottom: Spacing.base,
    right: Spacing.base,
    alignItems: 'center',
    gap: 3,
  },
  selfViewInner: {
    width: 64, height: 80,
    borderRadius: Radius.md,
    backgroundColor: '#334155',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
    ...Shadow.md,
  },
  selfViewEmoji: { fontSize: 32 },
  selfViewLabel: { color: 'rgba(255,255,255,0.6)', fontSize: Typography.xs },
  selfSubtitle: {
    position: 'absolute', top: -30, left: -width * 0.35,
    width: width * 0.4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: Radius.sm, padding: 4,
  },
  selfSubtitleText: { color: '#fff', fontSize: 9, textAlign: 'right' },

  // 메타 오버레이 (좌하단)
  metaOverlay: {
    position: 'absolute', bottom: Spacing.base, left: Spacing.base,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4,
  },
  metaStars: { color: Colors.xpGold, fontSize: 11 },
  metaText:  { color: 'rgba(255,255,255,0.7)', fontSize: 11 },

  // ═══ 하단 패널 ═══
  bottomPanel: {
    backgroundColor: 'rgba(15,23,42,0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.base,
  },

  // 응답 선택 영역
  responseSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  responseLabel: {
    color: 'rgba(255,255,255,0.45)', fontSize: Typography.xs,
    textAlign: 'center', marginBottom: 2,
  },
  hintBanner: {
    backgroundColor: 'rgba(245,158,11,0.2)',
    borderRadius: Radius.sm, padding: Spacing.sm,
    borderLeftWidth: 2, borderLeftColor: Colors.warning,
  },
  hintBannerText: { fontSize: Typography.xs, color: Colors.xpGold, fontWeight: Typography.medium },
  responseBtn: {
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.md,
    paddingVertical: 13, paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  responseBtnWrong: { borderColor: Colors.danger, backgroundColor: 'rgba(239,68,68,0.15)' },
  responseBtnHint:  { borderColor: Colors.success, backgroundColor: 'rgba(16,185,129,0.15)' },
  responseBtnText:  { fontSize: Typography.base, color: '#fff', lineHeight: Typography.lineHeightBase },

  // NPC 말하는 중 배너
  npcSpeakingBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingBottom: Spacing.md,
  },
  speakingDots: { flexDirection: 'row', gap: 4 },
  speakingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primaryLight },
  npcSpeakingText: { color: 'rgba(255,255,255,0.55)', fontSize: Typography.sm },

  // ── 통화 컨트롤 바 (FaceTime/Zoom 스타일) ──
  callControlBar: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
  },
  callBtnGroup: { alignItems: 'center', gap: 5 },
  callBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  callBtnActive:   { backgroundColor: Colors.primaryLight },
  callBtnHint:     { backgroundColor: 'rgba(245,158,11,0.25)' },
  callBtnSTT:      { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.primary, ...Shadow.md },
  callBtnVocab:    { backgroundColor: 'rgba(16,185,129,0.25)' },
  callBtnEnd:      { backgroundColor: 'rgba(239,68,68,0.85)' },
  callBtnDisabled: { opacity: 0.35 },
  callBtnIcon:     { fontSize: 22 },
  callBtnLabel:    { fontSize: 10, color: 'rgba(255,255,255,0.6)', fontWeight: Typography.medium },
  callBtnBadge: {
    position: 'absolute', top: -2, right: -2,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: Colors.danger,
    alignItems: 'center', justifyContent: 'center',
  },
  callBtnBadgeText: { color: '#fff', fontSize: 9, fontWeight: Typography.bold },
});

// ─── 완료 화면 스타일 ────────────────────────────────────────────
const completion = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.md },
  emoji:    { fontSize: 56 },
  title:    { fontSize: Typography.xxl, fontWeight: Typography.extrabold, color: '#fff' },
  subtitle: { fontSize: Typography.sm, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  wordListWrap: { width: '100%', maxHeight: 180 },
  wordListTitle: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.success, marginBottom: Spacing.sm },
  wordRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  wordEn: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.primaryLight },
  wordKr: { fontSize: Typography.sm, color: 'rgba(255,255,255,0.6)' },
  xpBadge: {
    backgroundColor: 'rgba(252,211,77,0.2)', borderRadius: Radius.full,
    paddingHorizontal: Spacing.xl, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.xpGold,
  },
  xpText: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.xpGold },
  finishBtn: {
    width: '100%', backgroundColor: Colors.primary,
    borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center',
  },
  finishBtnText: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.base },
});
