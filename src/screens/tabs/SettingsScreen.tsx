import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * 탭 5: 설정
 * @design/seemso profile wireframe1.png 참조 (라이트 모드)
 * @design/탭 5 화면.png 참조 (다크 모드 — 향후 다크테마 구현 시 활용)
 */

const TTS_ACCENTS = ['US English', 'UK English', 'AUS English'];

export default function SettingsScreen() {
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [accent, setAccent] = useState('US English');
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [reminderTime] = useState('08:00');
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveTTS = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 저장 토스트 — @design/seemso profile wireframe1.png 최상단 토스트 참조 */}
      {savedToast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓  TTS 속도가 저장되었습니다</Text>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>설정</Text>

        {/* 프로필 카드 — @design/seemso profile wireframe1.png */}
        <View style={[styles.card, styles.profileCard]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>김학습</Text>
            <Text style={styles.profileStreak}>🔥 학습 14일 연속 중</Text>
          </View>
          <TouchableOpacity style={styles.editBtn} activeOpacity={0.8}>
            <Text style={styles.editBtnText}>편집</Text>
          </TouchableOpacity>
        </View>

        {/* 학습 환경 섹션 */}
        <Text style={styles.sectionLabel}>학습 환경</Text>

        <View style={styles.card}>
          {/* TTS 속도 */}
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔊</Text>
              <View>
                <Text style={styles.settingTitle}>TTS 재생 속도</Text>
                <Text style={styles.settingDesc}>슬라이더 놓으면 샘플 재생</Text>
              </View>
            </View>
            <Text style={styles.settingValue}>{ttsSpeed.toFixed(1)}×</Text>
          </View>
          {/* 슬라이더 대체 버튼 (추후 Slider 컴포넌트 교체) */}
          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>0.5×</Text>
            <View style={styles.sliderTrack}>
              {[0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.sliderDot, ttsSpeed === v && styles.sliderDotActive]}
                  onPress={() => { setTtsSpeed(v); handleSaveTTS(); }}
                />
              ))}
            </View>
            <Text style={styles.sliderLabel}>2.0×</Text>
          </View>

          <View style={styles.divider} />

          {/* 원어민 억양 */}
          <View style={[styles.settingRow, { marginBottom: Spacing.sm }]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🎙️</Text>
              <Text style={styles.settingTitle}>원어민 억양</Text>
            </View>
          </View>
          <View style={styles.accentRow}>
            {TTS_ACCENTS.map((a) => (
              <TouchableOpacity
                key={a}
                style={[styles.accentBtn, accent === a && styles.accentBtnActive]}
                onPress={() => setAccent(a)}
                activeOpacity={0.8}
              >
                <Text style={[styles.accentText, accent === a && styles.accentTextActive]}>
                  {a === 'US English' ? '🇺🇸' : a === 'UK English' ? '🇬🇧' : '🇦🇺'} {a}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 알림 섹션 */}
        <Text style={styles.sectionLabel}>알림</Text>

        {/* 경고 배너 — @design/seemso profile wireframe1.png 주황색 배너 참조 */}
        {!notifEnabled && (
          <View style={styles.warnBanner}>
            <Text style={styles.warnText}>
              🔔 알림 권한이 필요합니다.{'\n'}
              <Text style={styles.warnLink}>OS 설정 열기</Text>
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔔</Text>
              <Text style={styles.settingTitle}>학습 알림 받기</Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ false: Colors.border, true: Colors.success }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>⏰</Text>
              <Text style={styles.settingTitle}>알림 시간</Text>
            </View>
            <Text style={styles.settingValue}>{reminderTime} ›</Text>
          </View>
        </View>

        {/* 계정 관리 */}
        <Text style={styles.sectionLabel}>계정 관리</Text>
        <View style={styles.card}>
          {/* 오류 배너 — @design/seemso profile wireframe1.png 빨간 배너 참조 */}
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              ⚡ 동기화에 실패했습니다.{'\n'}
              네트워크 연결을 확인한 후 다시 시도해 주세요.{' '}
              <Text style={styles.errorLink}>다시 시도</Text>
            </Text>
          </View>
        </View>

        {/* 앱 정보 */}
        <Text style={styles.sectionLabel}>앱 정보</Text>
        <View style={styles.card}>
          {[
            { icon: 'ℹ️', label: '버전', value: 'v1.2.0' },
            { icon: '❓', label: '도움말 & FAQ', value: '›' },
            { icon: '🔒', label: '개인정보처리방침', value: '›' },
          ].map((item, i) => (
            <React.Fragment key={item.label}>
              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <Text style={styles.settingIcon}>{item.icon}</Text>
                  <Text style={styles.settingTitle}>{item.label}</Text>
                </View>
                <Text style={styles.settingValue}>{item.value}</Text>
              </View>
              {i < 2 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgSecondary },
  content: { paddingBottom: Spacing.xxxl },

  toast: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: Colors.textPrimary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  toastText: { color: '#fff', fontSize: Typography.sm, fontWeight: Typography.medium },

  pageTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    textAlign: 'center',
  },

  card: {
    backgroundColor: Colors.bgPrimary,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 26 },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  profileStreak: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  editBtn: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  editBtnText: { fontSize: Typography.sm, color: Colors.textPrimary, fontWeight: Typography.medium },

  sectionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  settingIcon: { fontSize: 20, width: 28 },
  settingTitle: { fontSize: Typography.base, color: Colors.textPrimary, fontWeight: Typography.medium },
  settingDesc: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  settingValue: { fontSize: Typography.sm, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginVertical: 2 },

  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    paddingHorizontal: 4,
  },
  sliderLabel: { fontSize: Typography.xs, color: Colors.textTertiary, width: 28 },
  sliderTrack: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.border,
  },
  sliderDotActive: { backgroundColor: Colors.primary, transform: [{ scale: 1.4 }] },

  accentRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  accentBtn: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  accentBtnActive: { backgroundColor: Colors.primaryBg, borderColor: Colors.primary },
  accentText: { fontSize: Typography.sm, color: Colors.textSecondary },
  accentTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

  warnBanner: {
    backgroundColor: Colors.warningLight,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    borderRadius: Radius.md,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  warnText: { fontSize: Typography.sm, color: Colors.xpGoldDark, lineHeight: 20 },
  warnLink: { textDecorationLine: 'underline', fontWeight: Typography.semibold },

  errorBanner: {
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.danger,
  },
  errorText: { fontSize: Typography.sm, color: Colors.danger, lineHeight: 20 },
  errorLink: { fontWeight: Typography.semibold, textDecorationLine: 'underline' },
});
