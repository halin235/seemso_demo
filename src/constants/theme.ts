/**
 * Seem_so Design System — Theme Tokens
 *
 * 출처 에셋:
 *  - 색상: @design/seemso_tab2_depth20_wireframe.png (맵 BG, 핀 컬러)
 *  - 색상: @design/seemso_depth20A_quiz_modal.png (타이머 그래디언트, 카드)
 *  - 색상: @design/seemso_depth30_search_main.png (카테고리 칩, 카드)
 *  - 색상: @design/seemso_depth40_tabA_search.png (GNB 아이콘, 탭 활성 색상)
 *  - 색상: @design/seemso_depth211_bottomsheet.png (바텀시트, 버튼)
 *  - 색상: @design/탭 5 화면.png (다크모드 세팅 화면)
 */

export const Colors = {
  // Primary — 버튼, 활성 탭, 유저 채팅버블
  // @design/seemso_depth211_bottomsheet.png (학습 시작하기 버튼 #2563EB)
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryBg: '#EFF6FF',

  // Success — 완료 핀, 토글 ON
  // @design/seemso_tab2_depth21_interior_wireframe.png (완료 핀 #10B981)
  success: '#10B981',
  successLight: '#D1FAE5',
  successBg: '#ECFDF5',

  // XP / Gamification — 미학습 핀, XP 배지, 단어 번호
  // @design/seemso_tab2_depth21_interior_wireframe.png (미학습 핀 #FCD34D)
  xpGold: '#FCD34D',
  xpGoldDark: '#F59E0B',

  // Map Background — 탭2 지도 격자
  // @design/seemso_tab2_depth20_wireframe.png
  mapBg: '#D1FAE5',
  mapGrid: '#A7F3D0',

  // Danger — 타이머 위험, 삭제
  // @design/seemso_depth20A_quiz_modal.png (타이머 끝 빨강)
  danger: '#EF4444',
  dangerLight: '#FEE2E2',

  // Warning — 힌트, 알림 배너
  warning: '#F59E0B',
  warningLight: '#FEF3C7',

  // Neutral / Background
  bgPrimary: '#FFFFFF',
  bgSecondary: '#F9FAFB',
  bgTertiary: '#F3F4F6',

  // Text
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Border
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  // Scenario category chips
  // @design/seemso_depth30_search_main.png
  categoryHome: '#10B981',     // 가정
  categoryHospital: '#F59E0B', // 병원
  categoryHotel: '#EC4899',    // 호텔
  categoryCafe: '#8B5CF6',     // 카페
  categoryMart: '#3B82F6',     // 마트
  categoryRoommate: '#6B7280', // 룸메이트

  // GNB
  gnbActive: '#2563EB',
  gnbInactive: '#9CA3AF',
  gnbBg: '#FFFFFF',
  gnbBorder: '#F3F4F6',

  // Overlay / Modal
  overlay: 'rgba(0,0,0,0.5)',
  overlayDark: 'rgba(0,0,0,0.7)',

  // Dark theme (탭5)
  // @design/탭 5 화면.png
  darkBg: '#111827',
  darkCard: '#1F2937',
  darkBorder: '#374151',
  darkText: '#F9FAFB',
  darkTextSecondary: '#9CA3AF',
};

export const Typography = {
  // Font sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 28,
  xxxl: 34,

  // Line heights
  lineHeightSm: 18,
  lineHeightBase: 22,
  lineHeightMd: 26,
  lineHeightLg: 30,

  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  section: 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
};
