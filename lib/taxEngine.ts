/**
 * PropTax AI — 세법 엔진 (결정론적 계산)
 * 2024년 기준 양도소득세 계산 로직
 * 참고: 소득세법, 조세특례제한법
 *
 * 주의: 이 계산기는 참고용 추정치이며, 공식 세무 조언이 아닙니다.
 */

import type { TaxCalculatorInput, TaxCalculatorResult, PropertyType } from './types'

// ─── 기본 상수 ────────────────────────────────────────────────────────────────

/** 기본공제액: 250만원 */
const BASIC_DEDUCTION = 2_500_000

/** 1세대 1주택 비과세 한도: 12억원 */
const EXEMPT_LIMIT = 1_200_000_000

/** 누진세율 구간 (2024년 기준) */
const TAX_BRACKETS = [
  { limit: 14_000_000,    rate: 0.06, deduction: 0 },
  { limit: 50_000_000,    rate: 0.15, deduction: 1_260_000 },
  { limit: 88_000_000,    rate: 0.24, deduction: 5_760_000 },
  { limit: 150_000_000,   rate: 0.35, deduction: 15_440_000 },
  { limit: 300_000_000,   rate: 0.38, deduction: 19_940_000 },
  { limit: 500_000_000,   rate: 0.40, deduction: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
  { limit: Infinity,      rate: 0.45, deduction: 65_940_000 },
]

/** 단기보유 세율 */
const SHORT_TERM_RATES = {
  lessThan1Year: 0.70,
  lessThan2Years: 0.60,
}

/** 다주택자 중과세율 (현재 유예 중 - 2025.5.9까지) */
const SURCHARGE_RATES = {
  twoHouses: 0.20,   // 2주택자 조정지역: +20%
  threeOrMore: 0.30, // 3주택자 이상 조정지역: +30%
}

/** 1세대 1주택 장기보유특별공제율 (보유 + 거주 각 4% × 연) */
const LONG_TERM_ONE_HOUSE = [
  { years: 10, rate: 0.80 },
  { years: 9,  rate: 0.72 },
  { years: 8,  rate: 0.64 },
  { years: 7,  rate: 0.56 },
  { years: 6,  rate: 0.48 },
  { years: 5,  rate: 0.40 },
  { years: 4,  rate: 0.32 },
  { years: 3,  rate: 0.24 },
]

/** 일반 장기보유특별공제율 (3년 이상 보유) */
const LONG_TERM_GENERAL = [
  { years: 15, rate: 0.30 },
  { years: 14, rate: 0.28 },
  { years: 13, rate: 0.26 },
  { years: 12, rate: 0.24 },
  { years: 11, rate: 0.22 },
  { years: 10, rate: 0.20 },
  { years: 9,  rate: 0.18 },
  { years: 8,  rate: 0.16 },
  { years: 7,  rate: 0.14 },
  { years: 6,  rate: 0.12 },
  { years: 5,  rate: 0.10 },
  { years: 4,  rate: 0.08 },
  { years: 3,  rate: 0.06 },
]

// ─── 헬퍼 함수 ────────────────────────────────────────────────────────────────

/** 두 날짜 사이의 개월 수 계산 */
function getMonthsBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  return (
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth())
  )
}

/** 누진세율 적용 */
function applyProgressiveTax(taxableAmount: number): { tax: number; rate: number } {
  if (taxableAmount <= 0) return { tax: 0, rate: 0 }

  for (const bracket of TAX_BRACKETS) {
    if (taxableAmount <= bracket.limit) {
      const tax = Math.round(taxableAmount * bracket.rate - bracket.deduction)
      return { tax: Math.max(0, tax), rate: bracket.rate }
    }
  }

  // 최고 구간 (10억 초과)
  const last = TAX_BRACKETS[TAX_BRACKETS.length - 1]
  const tax = Math.round(taxableAmount * last.rate - last.deduction)
  return { tax: Math.max(0, tax), rate: last.rate }
}

/** 1세대 1주택 장기보유특별공제율 조회 */
function getOneHouseLongTermRate(
  holdingYears: number,
  residenceYears: number,
): number {
  // 보유 기간 3년 미만은 공제 없음
  if (holdingYears < 3) return 0

  // 조정지역 취득 시 거주 요건 2년 필요
  // 1세대 1주택: 보유 4% + 거주 4% (최대 80%)
  const holdingRate = Math.min(holdingYears, 10) * 0.04
  const residenceRate = Math.min(residenceYears, 10) * 0.04
  return Math.min(holdingRate + residenceRate, 0.80)
}

/** 일반 장기보유특별공제율 조회 */
function getGeneralLongTermRate(holdingYears: number): number {
  if (holdingYears < 3) return 0
  for (const item of LONG_TERM_GENERAL) {
    if (holdingYears >= item.years) return item.rate
  }
  return 0
}

/** 2025.5.9 이전: 다주택자 중과 유예 중 */
const isSurchargeSuspended = (): boolean => {
  const today = new Date()
  const suspensionEnd = new Date('2025-05-09')
  return today <= suspensionEnd
}

// ─── 메인 계산 함수 ───────────────────────────────────────────────────────────

export function calculateCapitalGainsTax(
  input: TaxCalculatorInput,
): TaxCalculatorResult {
  const warnings: string[] = []
  const propType: PropertyType = input.propertyType ?? 'house'

  // 1. 보유 기간 계산
  const holdingMonths = getMonthsBetween(input.acquisitionDate, input.saleDate)
  const holdingYears = Math.floor(holdingMonths / 12)
  const residenceYears = Math.floor(input.residencePeriodMonths / 12)

  // 2. 양도차익 계산
  const capitalGain = Math.max(
    0,
    input.salePrice - input.acquisitionPrice - input.necessaryExpenses,
  )

  // 양도차익이 없으면 납부세액 없음
  if (capitalGain === 0) {
    return buildZeroResult(input, holdingMonths, holdingYears)
  }

  // ── 업무용 오피스텔: 주택 규정 미적용, 일반 양도세만 ────────────────────────
  if (propType === 'officetel_comm') {
    warnings.push('업무용 오피스텔은 주택이 아니므로 1세대 1주택 비과세가 적용되지 않습니다.')
    warnings.push('일반 부동산(비주택) 양도세율 및 장기보유특별공제(최대 30%)가 적용됩니다.')

    // 단기보유 세율 (비주택도 동일 적용)
    if (holdingMonths < 12) {
      const tax = Math.round(capitalGain * SHORT_TERM_RATES.lessThan1Year)
      const localTax = Math.round(tax * 0.1)
      return {
        capitalGain, holdingPeriodMonths: holdingMonths, holdingPeriodYears: holdingYears,
        longTermDeductionRate: 0, longTermDeductionAmount: 0, basicDeduction: BASIC_DEDUCTION,
        taxableAmount: capitalGain, taxRate: SHORT_TERM_RATES.lessThan1Year, surchargeRate: 0,
        incomeTax: tax, localIncomeTax: localTax, totalTax: tax + localTax,
        isExempt: false,
        netProceeds: capitalGain - tax - localTax,
        effectiveTaxRate: (tax + localTax) / capitalGain,
        disclaimer: DISCLAIMER,
        warnings: [...warnings, '1년 미만 단기보유로 70% 세율이 적용됩니다.'],
      }
    }
    if (holdingMonths < 24) {
      const tax = Math.round(capitalGain * SHORT_TERM_RATES.lessThan2Years)
      const localTax = Math.round(tax * 0.1)
      return {
        capitalGain, holdingPeriodMonths: holdingMonths, holdingPeriodYears: holdingYears,
        longTermDeductionRate: 0, longTermDeductionAmount: 0, basicDeduction: BASIC_DEDUCTION,
        taxableAmount: capitalGain, taxRate: SHORT_TERM_RATES.lessThan2Years, surchargeRate: 0,
        incomeTax: tax, localIncomeTax: localTax, totalTax: tax + localTax,
        isExempt: false,
        netProceeds: capitalGain - tax - localTax,
        effectiveTaxRate: (tax + localTax) / capitalGain,
        disclaimer: DISCLAIMER,
        warnings: [...warnings, '2년 미만 단기보유로 60% 세율이 적용됩니다.'],
      }
    }
    // 일반세율 + 장기보유공제(최대 30%)
    const ltRate = getGeneralLongTermRate(holdingYears)
    const ltAmount = Math.round(capitalGain * ltRate)
    const taxableAmount = Math.max(0, capitalGain - ltAmount - BASIC_DEDUCTION)
    const { tax, rate } = applyProgressiveTax(taxableAmount)
    const localTax = Math.round(tax * 0.1)
    return {
      capitalGain, holdingPeriodMonths: holdingMonths, holdingPeriodYears: holdingYears,
      longTermDeductionRate: ltRate, longTermDeductionAmount: ltAmount,
      basicDeduction: BASIC_DEDUCTION, taxableAmount,
      taxRate: rate, surchargeRate: 0,
      incomeTax: tax, localIncomeTax: localTax, totalTax: tax + localTax,
      isExempt: false,
      netProceeds: capitalGain - tax - localTax,
      effectiveTaxRate: capitalGain > 0 ? (tax + localTax) / capitalGain : 0,
      disclaimer: DISCLAIMER,
      warnings,
    }
  }

  // ── 주거용 오피스텔: 주택에 준하여 처리, 단 복잡 케이스 경고 ────────────────
  if (propType === 'officetel_resi') {
    warnings.push(
      '주거용 오피스텔은 실거주 사용 여부에 따라 주택 수에 포함되고 비과세가 적용될 수 있으나, ' +
      '건축물대장상 용도·실사용 현황 등 판단이 복잡합니다. 세무사 확인을 강력히 권장합니다.',
    )
    // 이하 주택 로직과 동일하게 처리 (단 비과세 시 별도 안내 추가)
  }

  // ── 주택 / 주거용 오피스텔 공통 — 비과세 판단 ────────────────────────────────

  // 3. 비과세 판단 (1세대 1주택)
  const isOneHouseHolder =
    input.houseCount === 1 || input.isTemporaryTwoHouse

  if (isOneHouseHolder) {
    // 보유 2년 이상 조건
    const holdingCondition = holdingMonths >= 24
    // 조정지역 취득 시 거주 2년 조건
    const residenceCondition = input.isAdjustmentAreaAtAcquisition
      ? input.residencePeriodMonths >= 24
      : true

    if (holdingCondition && residenceCondition) {
      // 완전 비과세: 12억 이하
      if (input.salePrice <= EXEMPT_LIMIT) {
        const exemptReason = propType === 'officetel_resi'
          ? '주거용 오피스텔 — 주택으로 인정 시 1세대 1주택 비과세 (세무사 확인 필수)'
          : '1세대 1주택 비과세 (양도가액 12억원 이하)'
        return {
          capitalGain,
          holdingPeriodMonths: holdingMonths,
          holdingPeriodYears: holdingYears,
          longTermDeductionRate: 0,
          longTermDeductionAmount: 0,
          basicDeduction: 0,
          taxableAmount: 0,
          taxRate: 0,
          surchargeRate: 0,
          incomeTax: 0,
          localIncomeTax: 0,
          totalTax: 0,
          isExempt: true,
          exemptReason,
          netProceeds: input.salePrice - input.acquisitionPrice - input.necessaryExpenses,
          effectiveTaxRate: 0,
          disclaimer: DISCLAIMER,
          warnings,
        }
      }

      // 부분 과세: 12억 초과
      // 과세 대상 양도차익 = 양도차익 × (양도가액 - 12억) / 양도가액
      const taxableRatio = (input.salePrice - EXEMPT_LIMIT) / input.salePrice
      const taxableCapitalGain = Math.round(capitalGain * taxableRatio)

      warnings.push('양도가액이 12억원을 초과하여 초과분에 대해 과세됩니다.')

      return calculateTaxForAmount({
        input,
        capitalGain,
        taxableCapitalGain,
        holdingMonths,
        holdingYears,
        residenceYears,
        isOneHouse: true,
        isExempt: false,
        partialExemptAmount: Math.round(capitalGain * (1 - taxableRatio)),
        warnings,
      })
    } else {
      if (!holdingCondition) warnings.push('보유기간 2년 미만으로 비과세 불충족')
      if (!residenceCondition) warnings.push('조정대상지역 취득 주택은 거주기간 2년 이상 필요')
    }
  }

  // 4. 단기보유 세율 적용
  if (holdingMonths < 12) {
    const tax = Math.round(capitalGain * SHORT_TERM_RATES.lessThan1Year)
    const localTax = Math.round(tax * 0.1)
    return {
      capitalGain,
      holdingPeriodMonths: holdingMonths,
      holdingPeriodYears: holdingYears,
      longTermDeductionRate: 0,
      longTermDeductionAmount: 0,
      basicDeduction: BASIC_DEDUCTION,
      taxableAmount: capitalGain,
      taxRate: SHORT_TERM_RATES.lessThan1Year,
      surchargeRate: 0,
      incomeTax: tax,
      localIncomeTax: localTax,
      totalTax: tax + localTax,
      isExempt: false,
      netProceeds: input.salePrice - input.acquisitionPrice - input.necessaryExpenses - tax - localTax,
      effectiveTaxRate: capitalGain > 0 ? (tax + localTax) / capitalGain : 0,
      disclaimer: DISCLAIMER,
      warnings: [...warnings, '1년 미만 단기보유로 70% 세율이 적용됩니다.'],
    }
  }

  if (holdingMonths < 24) {
    const tax = Math.round(capitalGain * SHORT_TERM_RATES.lessThan2Years)
    const localTax = Math.round(tax * 0.1)
    return {
      capitalGain,
      holdingPeriodMonths: holdingMonths,
      holdingPeriodYears: holdingYears,
      longTermDeductionRate: 0,
      longTermDeductionAmount: 0,
      basicDeduction: BASIC_DEDUCTION,
      taxableAmount: capitalGain,
      taxRate: SHORT_TERM_RATES.lessThan2Years,
      surchargeRate: 0,
      incomeTax: tax,
      localIncomeTax: localTax,
      totalTax: tax + localTax,
      isExempt: false,
      netProceeds: input.salePrice - input.acquisitionPrice - input.necessaryExpenses - tax - localTax,
      effectiveTaxRate: capitalGain > 0 ? (tax + localTax) / capitalGain : 0,
      disclaimer: DISCLAIMER,
      warnings: [...warnings, '2년 미만 단기보유로 60% 세율이 적용됩니다.'],
    }
  }

  // 5. 일반 과세 (다주택자 또는 1주택 요건 미충족)
  return calculateTaxForAmount({
    input,
    capitalGain,
    taxableCapitalGain: capitalGain,
    holdingMonths,
    holdingYears,
    residenceYears,
    isOneHouse: isOneHouseHolder,
    isExempt: false,
    warnings,
  })
}

interface CalcParams {
  input: TaxCalculatorInput
  capitalGain: number
  taxableCapitalGain: number
  holdingMonths: number
  holdingYears: number
  residenceYears: number
  isOneHouse: boolean
  isExempt: boolean
  partialExemptAmount?: number
  warnings: string[]
}

function calculateTaxForAmount(params: CalcParams): TaxCalculatorResult {
  const {
    input,
    capitalGain,
    taxableCapitalGain,
    holdingMonths,
    holdingYears,
    residenceYears,
    isOneHouse,
    partialExemptAmount,
    warnings,
  } = params

  // 장기보유특별공제
  let longTermRate = 0
  if (isOneHouse && input.residencePeriodMonths >= 24) {
    longTermRate = getOneHouseLongTermRate(holdingYears, residenceYears)
  } else if (!isOneHouse) {
    longTermRate = getGeneralLongTermRate(holdingYears)
    // 다주택자 조정지역: 장기보유특별공제 배제 (중과 시)
    if (
      input.houseCount >= 2 &&
      input.isAdjustmentArea &&
      !isSurchargeSuspended()
    ) {
      longTermRate = 0
      warnings.push('조정대상지역 다주택자는 장기보유특별공제가 배제됩니다.')
    }
  }

  const longTermDeductionAmount = Math.round(taxableCapitalGain * longTermRate)
  const afterLongTerm = taxableCapitalGain - longTermDeductionAmount
  const taxableAmount = Math.max(0, afterLongTerm - BASIC_DEDUCTION)

  // 중과세율 판단 (현재 유예 중)
  let surchargeRate = 0
  const suspended = isSurchargeSuspended()

  if (!suspended && input.isAdjustmentArea && input.houseCount >= 3) {
    surchargeRate = SURCHARGE_RATES.threeOrMore
    warnings.push('3주택 이상 조정대상지역: +30% 중과세가 적용됩니다.')
  } else if (!suspended && input.isAdjustmentArea && input.houseCount === 2 && !input.isTemporaryTwoHouse) {
    surchargeRate = SURCHARGE_RATES.twoHouses
    warnings.push('2주택 조정대상지역: +20% 중과세가 적용됩니다.')
  } else if (suspended && input.houseCount >= 2 && !input.isTemporaryTwoHouse) {
    warnings.push('다주택자 중과세는 현재 유예 중입니다 (일반세율 적용).')
  }

  const { tax: baseTax, rate: baseRate } = applyProgressiveTax(taxableAmount)
  const surchargeTax = Math.round(taxableAmount * surchargeRate)
  const incomeTax = baseTax + surchargeTax
  const localIncomeTax = Math.round(incomeTax * 0.1)
  const totalTax = incomeTax + localIncomeTax

  const netGain = input.salePrice - input.acquisitionPrice - input.necessaryExpenses
  const netProceeds = netGain - totalTax

  return {
    capitalGain,
    holdingPeriodMonths: holdingMonths,
    holdingPeriodYears: holdingYears,
    longTermDeductionRate: longTermRate,
    longTermDeductionAmount,
    basicDeduction: BASIC_DEDUCTION,
    taxableAmount,
    taxRate: baseRate,
    surchargeRate,
    incomeTax,
    localIncomeTax,
    totalTax,
    isExempt: false,
    partialExemptAmount,
    netProceeds,
    effectiveTaxRate: capitalGain > 0 ? totalTax / capitalGain : 0,
    disclaimer: DISCLAIMER,
    warnings,
  }
}

function buildZeroResult(
  input: TaxCalculatorInput,
  holdingMonths: number,
  holdingYears: number,
): TaxCalculatorResult {
  return {
    capitalGain: 0,
    holdingPeriodMonths: holdingMonths,
    holdingPeriodYears: holdingYears,
    longTermDeductionRate: 0,
    longTermDeductionAmount: 0,
    basicDeduction: 0,
    taxableAmount: 0,
    taxRate: 0,
    surchargeRate: 0,
    incomeTax: 0,
    localIncomeTax: 0,
    totalTax: 0,
    isExempt: true,
    exemptReason: '양도차익이 없어 납부 세액이 없습니다.',
    netProceeds: 0,
    effectiveTaxRate: 0,
    disclaimer: DISCLAIMER,
    warnings: ['양도가액이 취득가액+필요경비보다 낮거나 같아 양도차익이 없습니다.'],
  }
}

// ─── 비과세 진단 ──────────────────────────────────────────────────────────────

export function diagnoseTaxExemption(input: {
  propertyType?: PropertyType
  houseCount: number
  isTemporaryTwoHouse: boolean
  holdingYears: number
  residenceYears: number
  isAdjustmentAreaAtAcquisition: boolean
  salePrice: number
}) {
  const propType: PropertyType = input.propertyType ?? 'house'

  // 업무용 오피스텔: 주택 비과세 진단 자체가 해당 없음
  if (propType === 'officetel_comm') {
    return {
      isExempt: false,
      status: 'need_consultation' as const,
      title: '비과세 미해당 — 업무용 오피스텔',
      description:
        '업무용 오피스텔은 세법상 주택이 아니므로 1세대 1주택 비과세 규정이 적용되지 않습니다. ' +
        '일반 양도소득세(누진세율 6~45%)와 장기보유특별공제(최대 30%)가 적용됩니다.',
      recommendation:
        '양도세 계산기에서 업무용 오피스텔을 선택하여 예상 세액을 확인하고, 세무사 상담을 받으시기 바랍니다.',
      conditions: [
        {
          label: '주택 해당 여부',
          satisfied: false,
          detail: '업무용 오피스텔은 건축물대장상 업무시설 — 주택 비과세 규정 미적용',
        },
      ],
    }
  }

  const conditions = []
  let isExempt = true
  let status: 'exempt' | 'partial_exempt' | 'taxable' | 'need_consultation' = 'exempt'

  // 주거용 오피스텔: 조건 앞에 복잡성 경고
  if (propType === 'officetel_resi') {
    conditions.push({
      label: '주거용 오피스텔 — 주택 인정 여부 확인 필요',
      satisfied: false,
      detail:
        '주거용 오피스텔은 실거주 여부·건축물대장 용도 등에 따라 주택 수 포함 여부가 달라집니다. ' +
        '아래 조건은 주택으로 인정된 경우를 가정한 참고용입니다.',
    })
  }

  // 조건 1: 1세대 1주택
  const isOneHouse = input.houseCount === 1 || input.isTemporaryTwoHouse
  conditions.push({
    label: '1세대 1주택 (또는 일시적 2주택)',
    satisfied: isOneHouse,
    detail: isOneHouse
      ? input.isTemporaryTwoHouse
        ? '일시적 2주택 특례 적용 대상'
        : '1주택 보유 확인'
      : `현재 ${input.houseCount}주택 보유 — 비과세 불충족`,
  })
  if (!isOneHouse) isExempt = false

  // 조건 2: 보유기간 2년 이상
  const holdingOk = input.holdingYears >= 2
  conditions.push({
    label: '보유기간 2년 이상',
    satisfied: holdingOk,
    detail: holdingOk
      ? `${input.holdingYears}년 보유 — 조건 충족`
      : `${input.holdingYears}년 보유 — 2년 이상 필요`,
  })
  if (!holdingOk) isExempt = false

  // 조건 3: 조정지역 취득 시 거주 2년
  const residenceRequired = input.isAdjustmentAreaAtAcquisition
  const residenceOk = !residenceRequired || input.residenceYears >= 2
  conditions.push({
    label: residenceRequired
      ? '거주기간 2년 이상 (조정지역 취득)'
      : '거주기간 조건 없음 (비조정지역 취득)',
    satisfied: residenceOk,
    detail: residenceRequired
      ? residenceOk
        ? `${input.residenceYears}년 거주 — 조건 충족`
        : `${input.residenceYears}년 거주 — 2년 이상 필요`
      : '비조정지역 취득 주택은 거주 조건 불필요',
  })
  if (!residenceOk) isExempt = false

  // 조건 4: 양도가액 12억 이하
  const priceOk = input.salePrice <= EXEMPT_LIMIT
  const priceLabel =
    input.salePrice === 0
      ? '양도가액 미입력'
      : input.salePrice <= EXEMPT_LIMIT
      ? `양도가액 ${formatAmount(input.salePrice)} — 12억 이하`
      : `양도가액 ${formatAmount(input.salePrice)} — 12억 초과 (일부 과세)`

  conditions.push({
    label: '양도가액 12억원 이하',
    satisfied: input.salePrice === 0 ? true : priceOk,
    detail: priceLabel,
  })

  // 상태 결정
  if (!isExempt) {
    status = 'taxable'
    if (input.houseCount >= 3) status = 'need_consultation'
  } else if (!priceOk && input.salePrice > 0) {
    status = 'partial_exempt'
  }

  const statusMap = {
    exempt: {
      title: '비과세 대상입니다',
      description:
        '1세대 1주택 비과세 요건을 충족하여 양도소득세가 발생하지 않습니다.',
      recommendation:
        '비과세 요건을 모두 충족하였습니다. 매도 전 세무사 최종 확인을 권장합니다.',
    },
    partial_exempt: {
      title: '일부 과세 대상입니다 (12억 초과)',
      description:
        '비과세 요건은 충족하지만 양도가액이 12억원을 초과하여 초과분에 대해 과세됩니다.',
      recommendation:
        '12억 초과분에 대해 양도소득세가 발생합니다. 정확한 세액은 계산기를 이용해 주세요.',
    },
    taxable: {
      title: '과세 대상입니다',
      description:
        '비과세 요건을 충족하지 못하여 양도소득세가 발생합니다.',
      recommendation:
        '양도 시기를 조정하거나 세무사 상담을 통해 절세 방안을 검토하세요.',
    },
    need_consultation: {
      title: '세무사 상담이 필요합니다',
      description:
        '3주택 이상 또는 복잡한 상황으로 개별 세무사 상담을 권장합니다.',
      recommendation:
        '다주택자 절세 전략은 케이스마다 다르므로 반드시 세무사와 상담하세요.',
    },
  }

  return {
    isExempt: status === 'exempt',
    status,
    ...statusMap[status],
    conditions,
  }
}

const DISCLAIMER =
  '이 계산 결과는 입력하신 정보를 기반으로 한 참고용 추정치이며, 공식 세무 조언이 아닙니다. ' +
  '실제 세액은 개인 상황에 따라 다를 수 있으므로 반드시 세무사 확인을 받으시기 바랍니다.'

function formatAmount(amount: number): string {
  if (amount >= 100_000_000) {
    const eok = Math.floor(amount / 100_000_000)
    const rest = amount % 100_000_000
    if (rest === 0) return `${eok}억원`
    return `${eok}억 ${Math.round(rest / 10_000).toLocaleString()}만원`
  }
  if (amount >= 10_000) {
    return `${Math.round(amount / 10_000).toLocaleString()}만원`
  }
  return `${amount.toLocaleString()}원`
}
