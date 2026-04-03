/**
 * 부동산 유형
 * - house          : 아파트 / 연립 / 단독 / 원룸(다가구·다세대) → 주택, 비과세 규정 적용
 * - officetel_resi : 주거용 오피스텔 → 실거주 시 주택 수 포함, 비과세 가능하나 복잡
 * - officetel_comm : 업무용 오피스텔 → 주택 아님, 비과세 없음, 일반 장기보유공제(최대 30%)
 */
export type PropertyType = 'house' | 'officetel_resi' | 'officetel_comm'

// 세금 계산기 입력값
export interface TaxCalculatorInput {
  // 부동산 유형 (신규)
  propertyType: PropertyType

  // 기본 정보
  acquisitionPrice: number        // 취득가액 (원)
  salePrice: number               // 양도가액 (원)
  necessaryExpenses: number       // 필요경비 (원)

  // 보유/거주 기간
  acquisitionDate: string         // 취득일 (YYYY-MM-DD)
  saleDate: string                // 양도일 (YYYY-MM-DD)
  residencePeriodMonths: number   // 실거주 기간 (개월)

  // 주택 정보
  houseCount: number              // 양도 시 주택 수 (본인 + 배우자 합산)
  isAdjustmentArea: boolean       // 조정대상지역 여부
  isAdjustmentAreaAtAcquisition: boolean // 취득 당시 조정대상지역 여부

  // 비과세 관련
  isTemporaryTwoHouse: boolean    // 일시적 2주택 여부
  isInheritedHouse: boolean       // 상속주택 포함 여부
}

// 세금 계산 결과
export interface TaxCalculatorResult {
  // 기본 계산
  capitalGain: number             // 양도차익
  holdingPeriodMonths: number     // 보유기간 (개월)
  holdingPeriodYears: number      // 보유기간 (연)

  // 공제
  longTermDeductionRate: number   // 장기보유특별공제율
  longTermDeductionAmount: number // 장기보유특별공제액
  basicDeduction: number          // 기본공제 (250만원)
  taxableAmount: number           // 과세표준

  // 세금
  taxRate: number                 // 적용 세율
  surchargeRate: number           // 중과세율 (다주택자)
  incomeTax: number               // 양도소득세
  localIncomeTax: number          // 지방소득세 (양도소득세의 10%)
  totalTax: number                // 총 세금

  // 비과세
  isExempt: boolean               // 비과세 여부
  exemptReason?: string           // 비과세 사유
  partialExemptAmount?: number    // 부분 비과세 (12억 초과분 과세)

  // 실수령액
  netProceeds: number             // 세후 실수령액
  effectiveTaxRate: number        // 실효세율

  // 안내
  disclaimer: string
  warnings: string[]
}

// 비과세 진단 입력값
export interface DiagnosisInput {
  houseCount: number              // 현재 보유 주택 수
  isTemporaryTwoHouse: boolean    // 일시적 2주택 여부
  holdingYears: number            // 보유 기간 (년)
  residenceYears: number          // 거주 기간 (년)
  isAdjustmentAreaAtAcquisition: boolean // 취득 당시 조정대상지역
  salePrice: number               // 예상 매도가 (원)
}

// 비과세 진단 결과
export interface DiagnosisResult {
  isExempt: boolean
  status: 'exempt' | 'partial_exempt' | 'taxable' | 'need_consultation'
  title: string
  description: string
  conditions: DiagnosisCondition[]
  recommendation: string
  estimatedTax?: number
}

export interface DiagnosisCondition {
  label: string
  satisfied: boolean
  detail: string
}

// 채팅 메시지
export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

// 플랜 타입
export type PlanType = 'free' | 'pro' | 'business'

export interface Plan {
  id: PlanType
  name: string
  price: number
  features: string[]
  targetUser: string
  highlighted?: boolean
}
