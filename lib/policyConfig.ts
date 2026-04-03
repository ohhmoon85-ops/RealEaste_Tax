/**
 * 부동산 세법 정책 상수
 * ─────────────────────────────────────────────────────────────────
 * 정책 변경 시 두 가지 방법으로 업데이트:
 *
 *   1) Vercel 대시보드에서 POLICY_* 환경변수 업데이트
 *      → 재배포 없이 서버 API에 즉시 반영
 *
 *   2) 이 파일을 직접 수정 후 배포
 *      → 클라이언트 컴포넌트 포함 전체 반영
 *
 * 주의: process.env는 서버 환경에서만 동작합니다.
 *       클라이언트 컴포넌트(진단기 등)는 아래 기본값을 사용합니다.
 */

const e = (key: string, fallback: string): string => {
  if (typeof process !== 'undefined' && process.env[key]) {
    return process.env[key]!
  }
  return fallback
}

// ── 기본 공제 ────────────────────────────────────────────────────

/** 기본공제액: 250만원 */
export const BASIC_DEDUCTION = Number(e('POLICY_BASIC_DEDUCTION', '2500000'))

/** 1세대 1주택 비과세 한도: 12억원 */
export const EXEMPT_LIMIT = Number(e('POLICY_EXEMPT_LIMIT', '1200000000'))

// ── 다주택자 중과세 ───────────────────────────────────────────────

/**
 * 다주택자 중과세 유예 종료일
 *
 * ''  또는 미설정 → 유예 없음 (중과세 정상 적용)
 * '9999-12-31'   → 무기한 유예
 * 'YYYY-MM-DD'   → 해당 날짜까지 유예
 *
 * ※ 기존 하드코딩 '2025-05-09'는 이미 만료되었습니다.
 *    실제 정책을 확인 후 POLICY_SURCHARGE_SUSPENSION_END를 설정하세요.
 */
export const SURCHARGE_SUSPENSION_END = e('POLICY_SURCHARGE_SUSPENSION_END', '')

/** 다주택자 중과세율 */
export const SURCHARGE_RATES = {
  twoHouses:  Number(e('POLICY_SURCHARGE_TWO_HOUSES', '0.20')),
  threeOrMore: Number(e('POLICY_SURCHARGE_THREE_PLUS', '0.30')),
}

// ── 단기보유 세율 ─────────────────────────────────────────────────

export const SHORT_TERM_RATES = {
  lessThan1Year:  Number(e('POLICY_SHORT_TERM_1Y', '0.70')),
  lessThan2Years: Number(e('POLICY_SHORT_TERM_2Y', '0.60')),
}

// ── 헬퍼 ─────────────────────────────────────────────────────────

/** 현재 다주택자 중과세 유예 여부 */
export function isSurchargeSuspended(): boolean {
  if (!SURCHARGE_SUSPENSION_END) return false
  if (SURCHARGE_SUSPENSION_END === '9999-12-31') return true
  return new Date() <= new Date(SURCHARGE_SUSPENSION_END)
}

/** 관리자 화면용 현재 정책 스냅샷 */
export function getPolicySnapshot() {
  const suspended = isSurchargeSuspended()
  return {
    basicDeduction: BASIC_DEDUCTION,
    exemptLimit: EXEMPT_LIMIT,
    surchargeSuspensionEnd: SURCHARGE_SUSPENSION_END || '만료/미설정',
    isSurchargeSuspended: suspended,
    surchargeRates: SURCHARGE_RATES,
    shortTermRates: SHORT_TERM_RATES,
    lastUpdated: e('POLICY_LAST_UPDATED', '미설정'),
    note: e('POLICY_NOTE', ''),
  }
}
