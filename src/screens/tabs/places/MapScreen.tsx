import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  PanResponder,
  Animated,
  TouchableOpacity,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../../constants/theme';
import ChaserQuizModal from '../../../components/places/ChaserQuizModal';

/**
 * 탭 2: 지도 탐색 — 실시간 추격 게임 (Depth 2.0)
 * @design/seemso_tab2_depth20_wireframe.png 참조
 *
 * ─── 탭 전환 시 게임 루프 Pause/Resume 처리 ──────────────────────
 * useIsFocused() → isFocused: true  → startGameLoop()
 *               → isFocused: false → stopGameLoop() + clearInterval()
 *
 * 상태 보존 전략:
 *   chaserPos.current   : ref → 탭 전환 후에도 위치 유지
 *   currentPos.current  : ref → 아바타 위치 유지
 *   totalPlayTimeMs.ref : 누적 플레이타임 (속도 계산 기준)
 *   sessionStart.ref    : 현재 세션 시작 시각 (일시정지 시 누적에 합산)
 *
 * ─── 추격 게임 상수 ──────────────────────────────────────────────
 *   speed = BASE_SPEED + (totalActiveTime_sec × SPEED_MULTIPLIER)
 *   충돌  : dist(avatar, chaser) < COLLISION_RADIUS → 퀴즈 트리거
 *   경고  : dist < WARNING_DIST → 빨간 링 펄스 + 배경 변색
 */

const { width, height } = Dimensions.get('window');
const CELL           = 52;
const MAP_W          = width;
const MAP_H          = height * 0.72;
const AVATAR_SIZE    = 44;
const CHASER_SIZE    = 42;
const PLACE_CARD_W   = 72;
const JOYSTICK_AREA  = 90;
const THUMB_SIZE     = 40;
const ENTRY_RADIUS   = 64;

// 게임 상수
const TICK_MS           = 50;
const BASE_SPEED        = 0.8;
const SPEED_MULTIPLIER  = 0.018;
const MAX_SPEED         = 4.0;
const COLLISION_RADIUS  = 30;
const WARNING_DIST      = 110;

const INIT_AVATAR = { x: MAP_W / 2 - AVATAR_SIZE / 2, y: MAP_H / 2 - AVATAR_SIZE / 2 };
const INIT_CHASER = { x: 30, y: 40 };

interface Place {
  id: string; emoji: string; label: string;
  x: number; y: number; color: string;
  completedCount: number; totalCount: number;
}

const PLACES: Place[] = [
  { id: 'apt',      emoji: '🏠', label: '아파트', x: 60,          y: 70,          color: '#FEF3C7', completedCount: 3, totalCount: 5 },
  { id: 'mart',     emoji: '🛒', label: '마트',   x: MAP_W - 120, y: 80,          color: '#FEF3C7', completedCount: 0, totalCount: 4 },
  { id: 'hospital', emoji: '🏥', label: '병원',   x: MAP_W - 110, y: MAP_H - 160, color: '#FEF3C7', completedCount: 2, totalCount: 5 },
];

function getSpeedBadge(speed: number): { icon: string; label: string; color: string } {
  if (speed < 1.4) return { icon: '🐛', label: '보통',   color: Colors.success };
  if (speed < 2.2) return { icon: '🏃', label: '빠름',   color: Colors.xpGoldDark };
  if (speed < 3.0) return { icon: '🔥', label: '위험',   color: Colors.danger };
  return              { icon: '💥', label: '극위험', color: '#7C0000' };
}

interface Props {
  onEnterPlace?: (place: Place) => void;
  onChaserCatch?: () => void;
}

export default function MapScreen({ onEnterPlace, onChaserCatch }: Props) {
  // ─── 탭 포커스 감지 ─────────────────────────────────────────
  const isFocused = useIsFocused();

  // ─── 아바타 ─────────────────────────────────────────────────
  const avatarPos  = useRef(new Animated.ValueXY(INIT_AVATAR)).current;
  const currentPos = useRef(INIT_AVATAR);

  // ─── 추격자 (위치는 ref로 보존 → 탭 전환 후에도 유지) ────────
  const chaserAnim = useRef(new Animated.ValueXY(INIT_CHASER)).current;
  const chaserPos  = useRef(INIT_CHASER);

  // ─── 플레이타임 추적 (속도 계산 기준 — 일시정지 시간 제외) ──
  // totalPlayTimeMs: 누적된 실제 플레이 시간 (ms)
  // sessionStart:    현재 세션이 시작된 Date.now() 값 (null이면 일시정지 중)
  const totalPlayTimeMs = useRef(0);
  const sessionStart    = useRef<number | null>(null);

  // ─── 게임 상태 ───────────────────────────────────────────────
  const [chaserSpeed, setChaserSpeed]     = useState(BASE_SPEED);
  const [isWarning, setIsWarning]         = useState(false);
  const [quizVisible, setQuizVisible]     = useState(false);
  const [nearPlace, setNearPlace]         = useState<Place | null>(null);
  const [isPaused, setIsPaused]           = useState(false);
  const [elapsedDisplay, setElapsedDisplay] = useState(0); // HUD용 표시 시간(초)
  const isCaughtRef = useRef(false);

  // ─── 시각 효과 ───────────────────────────────────────────────
  const warningRingAnim = useRef(new Animated.Value(0)).current;
  const flashAnim       = useRef(new Animated.Value(0)).current;
  const chaserPulseAnim = useRef(new Animated.Value(1)).current;
  const warningLoopRef  = useRef<Animated.CompositeAnimation | null>(null);
  const chaserGlowRef   = useRef<Animated.CompositeAnimation | null>(null);

  // ─── 조이스틱 ───────────────────────────────────────────────
  const thumbPos     = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const dirRef       = useRef({ dx: 0, dy: 0 });
  const moveInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameLoopRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── 포획 처리 ───────────────────────────────────────────────
  const triggerCaught = useCallback(() => {
    if (isCaughtRef.current) return;
    isCaughtRef.current = true;
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 120, useNativeDriver: false }),
      Animated.timing(flashAnim, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start(() => setQuizVisible(true));
  }, [flashAnim]);

  // ─── 게임 루프 시작 ──────────────────────────────────────────
  const startGameLoop = useCallback(() => {
    if (gameLoopRef.current) return; // 이미 실행 중이면 무시

    // 세션 시작 시각 기록
    sessionStart.current = Date.now();

    gameLoopRef.current = setInterval(() => {
      if (isCaughtRef.current) return;

      // 누적 플레이타임 기준으로 경과 시간 계산
      const currentSessionMs = sessionStart.current
        ? Date.now() - sessionStart.current
        : 0;
      const elapsed = (totalPlayTimeMs.current + currentSessionMs) / 1000;

      // speed = BASE + elapsed_sec × MULTIPLIER  (max: MAX_SPEED)
      const speed = Math.min(BASE_SPEED + elapsed * SPEED_MULTIPLIER, MAX_SPEED);

      // 속도·경과시간 상태 업데이트 (약 1초 간격으로 제한)
      if (Math.round(elapsed * 2) % 2 === 0) {
        setChaserSpeed(speed);
        setElapsedDisplay(Math.floor(elapsed));
      }

      // 방향 벡터: 아바타 중심 → 추격자 중심
      const avatarCx = currentPos.current.x + AVATAR_SIZE / 2;
      const avatarCy = currentPos.current.y + AVATAR_SIZE / 2;
      const chaserCx = chaserPos.current.x  + CHASER_SIZE / 2;
      const chaserCy = chaserPos.current.y  + CHASER_SIZE / 2;
      const dx   = avatarCx - chaserCx;
      const dy   = avatarCy - chaserCy;
      const dist = Math.hypot(dx, dy);

      // 충돌 감지
      if (dist < COLLISION_RADIUS) {
        triggerCaught();
        return;
      }

      setIsWarning(dist < WARNING_DIST);

      // 추격자 이동
      if (dist > 1) {
        const nx = dx / dist;
        const ny = dy / dist;
        const next = {
          x: Math.max(0, Math.min(MAP_W - CHASER_SIZE, chaserPos.current.x + nx * speed)),
          y: Math.max(0, Math.min(MAP_H - CHASER_SIZE, chaserPos.current.y + ny * speed)),
        };
        chaserPos.current = next;
        chaserAnim.setValue(next);
      }
    }, TICK_MS);
  }, [triggerCaught, chaserAnim]);

  // ─── 게임 루프 중단 ──────────────────────────────────────────
  const stopGameLoop = useCallback(() => {
    // 게임 루프 clearInterval
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }

    // 플레이타임 누적 (일시정지 전까지의 시간 저장)
    if (sessionStart.current !== null) {
      totalPlayTimeMs.current += Date.now() - sessionStart.current;
      sessionStart.current = null;
    }

    // 조이스틱 상태 초기화 (탭 전환 시 방향키가 눌린 채로 남는 것 방지)
    dirRef.current = { dx: 0, dy: 0 };
    thumbPos.setValue({ x: 0, y: 0 });
    if (moveInterval.current) {
      clearInterval(moveInterval.current);
      moveInterval.current = null;
    }

    setIsWarning(false);
  }, [thumbPos]);

  // ─── 포커스 변화 → Pause / Resume ───────────────────────────
  useEffect(() => {
    if (isFocused) {
      setIsPaused(false);
      startGameLoop();
      // 추격자 glow 재시작
      chaserGlowRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(chaserPulseAnim, { toValue: 1.35, duration: 600, useNativeDriver: true }),
          Animated.timing(chaserPulseAnim, { toValue: 1.0,  duration: 600, useNativeDriver: true }),
        ])
      );
      chaserGlowRef.current.start();
    } else {
      // 탭 포커스 잃음 → 게임 중단 + 애니메이션 중지
      setIsPaused(true);
      stopGameLoop();
      chaserGlowRef.current?.stop();
      chaserPulseAnim.setValue(1);
      warningLoopRef.current?.stop();
      warningRingAnim.setValue(0);
    }

    // cleanup: 컴포넌트 언마운트 시에도 안전하게 정리
    return () => {
      stopGameLoop();
      chaserGlowRef.current?.stop();
      warningLoopRef.current?.stop();
    };
  }, [isFocused, startGameLoop, stopGameLoop]);

  // ─── 경고 링 펄스 (근접 시) ─────────────────────────────────
  useEffect(() => {
    if (!isFocused) return; // 포커스 없을 때는 애니메이션 실행 안 함
    if (isWarning) {
      warningLoopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(warningRingAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(warningRingAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
        ])
      );
      warningLoopRef.current.start();
    } else {
      warningLoopRef.current?.stop();
      warningRingAnim.setValue(0);
    }
    return () => warningLoopRef.current?.stop();
  }, [isWarning, isFocused]);

  // ─── 장소 근접 감지 ─────────────────────────────────────────
  const checkProximity = useCallback((x: number, y: number) => {
    const cx = x + AVATAR_SIZE / 2;
    const cy = y + AVATAR_SIZE / 2;
    const found = PLACES.find((p) => {
      const px = p.x + PLACE_CARD_W / 2;
      const py = p.y + PLACE_CARD_W / 2;
      return Math.hypot(cx - px, cy - py) < ENTRY_RADIUS;
    });
    setNearPlace(found ?? null);
  }, []);

  // ─── 아바타 이동 (조이스틱) ──────────────────────────────────
  const startMoving = () => {
    if (moveInterval.current) return;
    moveInterval.current = setInterval(() => {
      const next = {
        x: Math.max(0, Math.min(MAP_W - AVATAR_SIZE, currentPos.current.x + dirRef.current.dx * 3.5)),
        y: Math.max(0, Math.min(MAP_H - AVATAR_SIZE, currentPos.current.y + dirRef.current.dy * 3.5)),
      };
      currentPos.current = next;
      avatarPos.setValue(next);
      checkProximity(next.x, next.y);
    }, 30);
  };

  const stopMoving = () => {
    if (moveInterval.current) {
      clearInterval(moveInterval.current);
      moveInterval.current = null;
    }
  };

  // ─── 조이스틱 PanResponder ───────────────────────────────────
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,
      onPanResponderGrant: () => startMoving(),
      onPanResponderMove: (_: GestureResponderEvent, gs: PanResponderGestureState) => {
        const maxR = JOYSTICK_AREA / 2 - THUMB_SIZE / 2;
        const dist  = Math.hypot(gs.dx, gs.dy);
        const ratio = dist > maxR ? maxR / dist : 1;
        const tx = gs.dx * ratio;
        const ty = gs.dy * ratio;
        thumbPos.setValue({ x: tx, y: ty });
        dirRef.current = { dx: dist > 5 ? tx / maxR : 0, dy: dist > 5 ? ty / maxR : 0 };
      },
      onPanResponderRelease: () => {
        thumbPos.setValue({ x: 0, y: 0 });
        dirRef.current = { dx: 0, dy: 0 };
        stopMoving();
      },
    })
  ).current;

  // ─── 퀴즈 닫기 ───────────────────────────────────────────────
  const handleQuizClose = (escaped: boolean) => {
    setQuizVisible(false);
    isCaughtRef.current = false;
    setIsWarning(false);
    // 추격자를 반대편 코너로 리셋
    const resetPos = { x: MAP_W - 80, y: MAP_H - 80 };
    chaserPos.current = resetPos;
    chaserAnim.setValue(resetPos);
    if (!escaped) onChaserCatch?.();
  };

  // ─── 파생 UI 값 ──────────────────────────────────────────────
  const badge      = getSpeedBadge(chaserSpeed);
  const flashColor = flashAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['rgba(239,68,68,0)', 'rgba(239,68,68,0.38)'],
  });
  const warningScale = warningRingAnim.interpolate({
    inputRange: [0, 1], outputRange: [1, 1.5],
  });
  const warningOpacity = warningRingAnim.interpolate({
    inputRange: [0, 1], outputRange: [0.8, 0],
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── 헤더 ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>🗺️</Text>
          <Text style={styles.headerTitle}>아파트 구역</Text>
        </View>
        <Text style={styles.headerProgress}>③/⑤ 완료</Text>
        {/* 속도 배지 — 포커스 없을 때는 "일시정지" 표시 */}
        {isPaused ? (
          <View style={[styles.speedBadge, { backgroundColor: 'rgba(107,114,128,0.15)' }]}>
            <Text style={styles.speedBadgeIcon}>⏸️</Text>
            <Text style={[styles.speedBadgeText, { color: Colors.textSecondary }]}>일시정지</Text>
          </View>
        ) : (
          <View style={[styles.speedBadge, { backgroundColor: badge.color + '22' }]}>
            <Text style={styles.speedBadgeIcon}>{badge.icon}</Text>
            <Text style={[styles.speedBadgeText, { color: badge.color }]}>{badge.label}</Text>
          </View>
        )}
      </View>

      {/* XP 바 */}
      <View style={styles.xpBarBg}>
        <View style={[styles.xpBarFill, { width: '65%' }]} />
      </View>

      {/* ── 맵 영역 ── */}
      <View style={styles.mapContainer}>
        <MapGrid warning={isWarning && !isPaused} />

        {PLACES.map((place) => (
          <PlaceCard key={place.id} place={place} isNear={nearPlace?.id === place.id} />
        ))}

        {/* 추격자 */}
        <Animated.View style={[styles.chaserWrap, { left: chaserAnim.x, top: chaserAnim.y }]}>
          <Animated.View
            style={[styles.chaserGlow, { transform: [{ scale: chaserPulseAnim }] }]}
          />
          <View style={[styles.chaserCircle, isWarning && !isPaused && styles.chaserCircleAlert]}>
            <Text style={styles.chaserEmoji}>👾</Text>
          </View>
          <Text style={[styles.chaserWarning, isWarning && !isPaused && styles.chaserWarningAlert]}>
            {isWarning && !isPaused ? '🚨' : '⚠️'}
          </Text>
        </Animated.View>

        {/* 아바타 + 경고 링 */}
        <Animated.View style={[styles.avatar, { left: avatarPos.x, top: avatarPos.y }]}>
          {isWarning && !isPaused && (
            <Animated.View
              style={[styles.warningRing, { transform: [{ scale: warningScale }], opacity: warningOpacity }]}
            />
          )}
          <Text style={styles.avatarEmoji}>🧑</Text>
        </Animated.View>

        {/* 포획 플래시 */}
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: flashColor, zIndex: 50 }]}
          pointerEvents="none"
        />

        {/* 일시정지 오버레이 */}
        {isPaused && (
          <View style={styles.pauseOverlay}>
            <Text style={styles.pauseIcon}>⏸️</Text>
            <Text style={styles.pauseText}>다른 탭으로 이동하여</Text>
            <Text style={styles.pauseText}>게임이 일시정지되었습니다</Text>
          </View>
        )}

        {/* 장소 진입 알림 */}
        {nearPlace && !isWarning && !isPaused && (
          <View style={styles.proximityBar}>
            <Text style={styles.proximityIcon}>👆</Text>
            <Text style={styles.proximityText}>{nearPlace.label}에 진입하려면 탭하세요</Text>
            <TouchableOpacity
              style={styles.enterBtn}
              onPress={() => onEnterPlace?.(nearPlace)}
              activeOpacity={0.85}
            >
              <Text style={styles.enterBtnText}>입장 →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 경고 배너 */}
        {isWarning && !isPaused && (
          <View style={styles.alertBar}>
            <Text style={styles.alertBarText}>🚨 추격자가 가까이 있어요! 도망쳐요!</Text>
          </View>
        )}

        {/* 속도 HUD */}
        {!isPaused && (
          <View style={styles.speedHud}>
            <Text style={styles.speedHudText}>
              {chaserSpeed.toFixed(2)}px/t · {elapsedDisplay}s
            </Text>
          </View>
        )}

        {/* 조이스틱 */}
        <View style={[styles.joystickArea, isPaused && { opacity: 0.4 }]} {...(!isPaused ? panResponder.panHandlers : {})}>
          <View style={styles.joystickBase} />
          <Animated.View
            style={[
              styles.joystickThumb,
              { transform: [{ translateX: thumbPos.x }, { translateY: thumbPos.y }] },
            ]}
          />
        </View>
      </View>

      <ChaserQuizModal visible={quizVisible} onClose={handleQuizClose} />
    </SafeAreaView>
  );
}

// ─── 격자 배경 ────────────────────────────────────────────────────
function MapGrid({ warning }: { warning: boolean }) {
  const cols = Math.ceil(MAP_W / CELL);
  const rows = Math.ceil(MAP_H / CELL);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: warning ? '#FFE4E4' : Colors.mapBg }]}>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => (
          <View
            key={`${r}-${c}`}
            style={{
              position: 'absolute',
              left: c * CELL, top: r * CELL,
              width: CELL, height: CELL,
              borderRightWidth: 1, borderBottomWidth: 1,
              borderColor: warning ? '#FECACA' : Colors.mapGrid,
            }}
          />
        ))
      )}
    </View>
  );
}

// ─── 장소 카드 ───────────────────────────────────────────────────
function PlaceCard({ place, isNear }: { place: Place; isNear: boolean }) {
  return (
    <View style={[
      styles.placeCard,
      {
        left: place.x, top: place.y,
        borderStyle: isNear ? 'dashed' : 'solid',
        borderColor: isNear ? Colors.primary : Colors.border,
        borderWidth: isNear ? 2 : 1.5,
        backgroundColor: isNear ? Colors.primaryBg : '#FFFFFF',
      },
    ]}>
      <Text style={styles.placeEmoji}>{place.emoji}</Text>
      <Text style={styles.placeLabel}>{place.label}</Text>
      {place.completedCount > 0 && (
        <View style={styles.placeProgress}>
          <Text style={styles.placeProgressText}>{place.completedCount}/{place.totalCount}</Text>
        </View>
      )}
    </View>
  );
}

// ─── 스타일 ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.mapBg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.bgPrimary, gap: Spacing.sm,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  headerIcon: { fontSize: 18 },
  headerTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  headerProgress: { fontSize: Typography.sm, color: Colors.textSecondary },
  speedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3,
  },
  speedBadgeIcon: { fontSize: 13 },
  speedBadgeText: { fontSize: Typography.xs, fontWeight: Typography.bold },

  xpBarBg:   { height: 4, backgroundColor: Colors.bgTertiary },
  xpBarFill: { height: '100%', backgroundColor: Colors.success },

  mapContainer: { flex: 1, overflow: 'hidden', position: 'relative' },

  chaserWrap: {
    position: 'absolute', width: CHASER_SIZE, height: CHASER_SIZE + 20,
    alignItems: 'center', zIndex: 8,
  },
  chaserWarning: { fontSize: 14, marginBottom: -6, zIndex: 1 },
  chaserWarningAlert: { fontSize: 18 },
  chaserGlow: {
    position: 'absolute', top: 10,
    width: CHASER_SIZE + 16, height: CHASER_SIZE + 16,
    borderRadius: (CHASER_SIZE + 16) / 2,
    backgroundColor: 'rgba(252,165,165,0.55)',
  },
  chaserCircle: {
    width: CHASER_SIZE, height: CHASER_SIZE,
    borderRadius: CHASER_SIZE / 2,
    backgroundColor: '#FCA5A5',
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
  },
  chaserCircleAlert: { backgroundColor: '#F87171', borderWidth: 2, borderColor: Colors.danger },
  chaserEmoji: { fontSize: 22 },

  avatar: {
    position: 'absolute',
    width: AVATAR_SIZE, height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: '#7C3AED',
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md, zIndex: 10,
  },
  avatarEmoji: { fontSize: 24 },
  warningRing: {
    position: 'absolute',
    width: AVATAR_SIZE + 24, height: AVATAR_SIZE + 24,
    borderRadius: (AVATAR_SIZE + 24) / 2,
    borderWidth: 3, borderColor: Colors.danger,
    backgroundColor: 'transparent',
  },

  // 일시정지 오버레이
  pauseOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    zIndex: 30,
  },
  pauseIcon: { fontSize: 44 },
  pauseText: { color: '#fff', fontSize: Typography.base, fontWeight: Typography.medium },

  proximityBar: {
    position: 'absolute', bottom: 110, left: Spacing.base, right: Spacing.base,
    backgroundColor: 'rgba(17,24,39,0.88)', borderRadius: Radius.lg,
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    gap: Spacing.sm, zIndex: 20,
  },
  proximityIcon: { fontSize: 18 },
  proximityText: { flex: 1, color: '#fff', fontSize: Typography.sm, fontWeight: Typography.medium },
  enterBtn: {
    backgroundColor: Colors.success, borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md, paddingVertical: 6,
  },
  enterBtnText: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.sm },

  alertBar: {
    position: 'absolute', bottom: 110, left: Spacing.base, right: Spacing.base,
    backgroundColor: 'rgba(239,68,68,0.92)', borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base, paddingVertical: 12,
    alignItems: 'center', zIndex: 20,
  },
  alertBarText: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.sm },

  speedHud: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: Radius.sm,
    paddingHorizontal: 8, paddingVertical: 3, zIndex: 15,
  },
  speedHudText: { color: '#fff', fontSize: 10, fontWeight: Typography.semibold },

  joystickArea: {
    position: 'absolute', bottom: 20, right: 20,
    width: JOYSTICK_AREA, height: JOYSTICK_AREA,
    alignItems: 'center', justifyContent: 'center', zIndex: 20,
  },
  joystickBase: {
    position: 'absolute',
    width: JOYSTICK_AREA, height: JOYSTICK_AREA,
    borderRadius: JOYSTICK_AREA / 2,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  joystickThumb: {
    width: THUMB_SIZE, height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: 'rgba(255,255,255,0.9)',
    ...Shadow.md,
  },

  placeCard: {
    position: 'absolute', width: PLACE_CARD_W,
    borderRadius: Radius.md, padding: Spacing.sm,
    alignItems: 'center', ...Shadow.md,
  },
  placeEmoji: { fontSize: 28 },
  placeLabel: { fontSize: Typography.xs, fontWeight: Typography.medium, color: Colors.textSecondary, marginTop: 2 },
  placeProgress: {
    position: 'absolute', top: -6, right: -6,
    backgroundColor: Colors.success, borderRadius: Radius.full,
    paddingHorizontal: 5, paddingVertical: 1,
  },
  placeProgressText: { fontSize: 9, color: '#fff', fontWeight: Typography.bold },
});
