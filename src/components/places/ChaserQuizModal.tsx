import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * 추격자 퀴즈 모달 (Depth 2.0A)
 * @design/seemso_depth20A_quiz_modal.png 참조
 *
 * 구성:
 *  - 추격자 아이콘 (분홍 원, 카드 상단에 걸침)
 *  - 제목: "잡혔다! 퀴즈를 풀어야 탈출!"
 *  - 타이머 바: 초록→노랑→빨강 (카운트다운)
 *  - 퀴즈 문제 텍스트
 *  - 2×2 보기 그리드
 *  - 정답: 초록 점선 테두리 / 오답: 빨강 배경 플래시
 *  - 힌트 모드: 3회 오답 시 정답 강조
 *  - 백 버튼 비활성 / 외부 터치 차단
 */

const { width } = Dimensions.get('window');
const CARD_W = width * 0.88;
const TOTAL_SECONDS = 20;

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

const QUIZ_BANK: QuizQuestion[] = [
  { id: 'q1', question: '"Sofa"의 한국어 뜻은?',        options: ['소파', '의자', '침대', '책상'], correctIndex: 0 },
  { id: 'q2', question: '"Leak"의 한국어 뜻은?',         options: ['고장', '누수', '수리', '점검'], correctIndex: 1 },
  { id: 'q3', question: '"Repair"의 한국어 뜻은?',       options: ['청소', '교체', '수리', '설치'], correctIndex: 2 },
  { id: 'q4', question: '"Drain"의 한국어 뜻은?',        options: ['채우다', '막히다', '배수하다', '닦다'], correctIndex: 2 },
  { id: 'q5', question: '"Window"의 한국어 뜻은?',       options: ['창문', '문', '벽', '천장'], correctIndex: 0 },
];

type AnswerState = 'idle' | 'correct' | 'wrong' | 'timeout';

interface Props {
  visible: boolean;
  onClose: (escaped: boolean) => void;
}

export default function ChaserQuizModal({ visible, onClose }: Props) {
  const [question, setQuestion] = useState<QuizQuestion>(QUIZ_BANK[0]);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [selected, setSelected] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>('idle');
  const [wrongCount, setWrongCount] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const timerAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 랜덤 문제 선택
  useEffect(() => {
    if (visible) {
      const q = QUIZ_BANK[Math.floor(Math.random() * QUIZ_BANK.length)];
      setQuestion(q);
      setTimeLeft(TOTAL_SECONDS);
      setSelected(null);
      setAnswerState('idle');
      setWrongCount(0);
      setShowResult(false);
      timerAnim.setValue(1);

      // 타이머 카운트다운
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setAnswerState('timeout');
            setShowResult(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // 타이머 바 애니메이션 (20초에 걸쳐 0으로)
      Animated.timing(timerAnim, {
        toValue: 0,
        duration: TOTAL_SECONDS * 1000,
        useNativeDriver: false,
      }).start();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visible]);

  const handleSelect = (index: number) => {
    if (selected !== null || answerState !== 'idle') return;
    setSelected(index);

    if (index === question.correctIndex) {
      // 정답
      if (timerRef.current) clearInterval(timerRef.current);
      setAnswerState('correct');
      setShowResult(true);
      setTimeout(() => onClose(true), 1200);
    } else {
      // 오답 — 흔들기 애니메이션
      const newWrong = wrongCount + 1;
      setWrongCount(newWrong);
      setAnswerState('wrong');

      // 빨강 플래시
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 150, useNativeDriver: false }),
        Animated.timing(flashAnim, { toValue: 0, duration: 150, useNativeDriver: false }),
      ]).start();

      // 흔들기
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start(() => {
        setSelected(null);
        setAnswerState('idle');
      });
    }
  };

  // 타이머 바 색상 인터폴레이션
  // @design/seemso_depth20A_quiz_modal.png — 초록→노랑→빨강 참조
  const timerWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const getOptionStyle = (index: number) => {
    if (selected === index && answerState === 'correct') {
      // 정답: 초록 점선 — @design/seemso_depth20A_quiz_modal.png 참조
      return styles.optionCorrect;
    }
    if (selected === index && answerState === 'wrong') {
      return styles.optionWrong;
    }
    // 힌트 모드: 3회 오답 시 정답 강조
    if (wrongCount >= 3 && index === question.correctIndex) {
      return styles.optionHint;
    }
    return null;
  };

  const flashBg = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0)', 'rgba(239,68,68,0.12)'],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {}} // 백 버튼 비활성
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        {/* 외부 터치 차단 — 빈 영역 클릭 무반응 */}
        <Animated.View style={[styles.cardWrapper, { transform: [{ translateX: shakeAnim }] }]}>
          {/* 추격자 아이콘 — 카드 상단에 걸침 @design/seemso_depth20A_quiz_modal.png */}
          <View style={styles.chaserWrap}>
            <View style={styles.chaserGlow} />
            <View style={styles.chaserCircle}>
              <Text style={styles.chaserEmoji}>👾</Text>
            </View>
          </View>

          <Animated.View style={[styles.card, { backgroundColor: flashBg }]}>
            {/* 헤더 타이틀 */}
            <Text style={styles.cardTitle}>잡혔다! 퀴즈를 풀어야 탈출!</Text>

            {/* 타이머 섹션 */}
            <View style={styles.timerSection}>
              <View style={styles.timerLabelRow}>
                <Text style={styles.timerLabel}>남은 시간</Text>
                <Text style={[
                  styles.timerNumber,
                  timeLeft <= 5 && { color: Colors.danger },
                ]}>
                  {timeLeft}
                </Text>
              </View>
              {/* 타이머 바 — 3구간 색상 @design/seemso_depth20A_quiz_modal.png */}
              <View style={styles.timerBarBg}>
                {/* 초록 구간 (0%~60%) */}
                <View style={[styles.timerSegment, { backgroundColor: Colors.success, flex: 0.6 }]} />
                {/* 노랑 구간 (60%~85%) */}
                <View style={[styles.timerSegment, { backgroundColor: Colors.xpGoldDark, flex: 0.25 }]} />
                {/* 빨강 구간 (85%~100%) */}
                <View style={[styles.timerSegment, { backgroundColor: Colors.danger, flex: 0.15 }]} />
                {/* 진행 오버레이 (회색 마스크로 소비된 시간 표시) */}
                <Animated.View
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      left: timerWidth as any,
                      backgroundColor: 'rgba(243,244,246,0.88)',
                    },
                  ]}
                />
              </View>
              <View style={styles.timerHints}>
                <Text style={styles.timerHintText}>초록</Text>
                <Text style={styles.timerHintText}>노랑</Text>
                <Text style={styles.timerHintText}>빨강</Text>
              </View>
            </View>

            {/* 문제 텍스트 */}
            <Text style={styles.questionText}>{question.question}</Text>

            {/* 보기 2×2 그리드 */}
            <View style={styles.optionsGrid}>
              {question.options.map((opt, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.optionBtn, getOptionStyle(i)]}
                  onPress={() => handleSelect(i)}
                  activeOpacity={0.75}
                  disabled={answerState !== 'idle'}
                >
                  <Text style={[
                    styles.optionText,
                    getOptionStyle(i) === styles.optionCorrect && { color: Colors.success },
                    getOptionStyle(i) === styles.optionWrong && { color: Colors.danger },
                  ]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 힌트 안내 */}
            <Text style={styles.hintText}>
              힌트 모드: {wrongCount}/3회 오답 시 정답 강조
            </Text>

            {/* 결과 메시지 */}
            {showResult && (
              <View style={[
                styles.resultBanner,
                answerState === 'correct' ? styles.resultCorrect : styles.resultFail,
              ]}>
                <Text style={styles.resultText}>
                  {answerState === 'correct'
                    ? '🎉 정답! 추격자에서 탈출했어요!'
                    : answerState === 'timeout'
                    ? '⏰ 시간 초과! 다시 도전해요.'
                    : ''}
                </Text>
                {answerState !== 'correct' && (
                  <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={() => onClose(false)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.retryBtnText}>닫기</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // 반투명 어두운 배경 — @design/seemso_depth20A_quiz_modal.png 다크 오버레이
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(31,41,55,0.80)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: (width - CARD_W) / 2,
  },
  cardWrapper: {
    width: CARD_W,
    alignItems: 'center',
  },

  // 추격자 — @design/seemso_depth20A_quiz_modal.png 분홍 원, 카드 위에 걸침
  chaserWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -28,
    zIndex: 10,
  },
  chaserGlow: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FCA5A5',
    opacity: 0.5,
  },
  chaserCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#F87171',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  chaserEmoji: { fontSize: 30 },

  // 흰 카드
  card: {
    width: CARD_W,
    backgroundColor: Colors.bgPrimary,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    paddingTop: Spacing.xxxl,
    gap: Spacing.base,
    alignItems: 'center',
    ...Shadow.lg,
  },

  cardTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },

  // 타이머 섹션 — @design/seemso_depth20A_quiz_modal.png
  timerSection: { width: '100%', gap: 4 },
  timerLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerLabel: { fontSize: Typography.sm, color: Colors.textSecondary },
  timerNumber: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  timerBarBg: {
    height: 10,
    borderRadius: Radius.full,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: Colors.bgTertiary,
  },
  timerSegment: { height: '100%' },
  timerHints: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  timerHintText: { fontSize: 9, color: Colors.textTertiary },

  // 문제 텍스트
  questionText: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightLg,
    paddingVertical: Spacing.sm,
  },

  // 보기 그리드 — @design/seemso_depth20A_quiz_modal.png 2×2
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    width: '100%',
  },
  optionBtn: {
    width: (CARD_W - Spacing.lg * 2 - Spacing.sm) / 2,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: Colors.bgPrimary,
  },
  // 정답 — 초록 점선 테두리 @design/seemso_depth20A_quiz_modal.png
  optionCorrect: {
    borderStyle: 'dashed',
    borderColor: Colors.success,
    borderWidth: 2,
    backgroundColor: Colors.successBg,
  },
  // 오답
  optionWrong: {
    borderColor: Colors.danger,
    borderWidth: 2,
    backgroundColor: Colors.dangerLight,
  },
  // 힌트 (3회 오답 후 정답 강조)
  optionHint: {
    borderColor: Colors.xpGoldDark,
    borderWidth: 2,
    backgroundColor: Colors.warningLight,
  },
  optionText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },

  hintText: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    textAlign: 'left',
    alignSelf: 'flex-start',
  },

  resultBanner: {
    width: '100%',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  resultCorrect: { backgroundColor: Colors.successBg, borderWidth: 1, borderColor: Colors.success },
  resultFail: { backgroundColor: Colors.dangerLight, borderWidth: 1, borderColor: Colors.danger },
  resultText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.danger,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  retryBtnText: { color: '#fff', fontWeight: Typography.semibold, fontSize: Typography.sm },

});
