import { NextRequest, NextResponse } from 'next/server'
import { calculateCapitalGainsTax } from '@/lib/taxEngine'
import type { TaxCalculatorInput } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Partial<TaxCalculatorInput>

    // 필수 필드 검증
    if (!body.acquisitionDate || !body.saleDate) {
      return NextResponse.json({ error: '취득일과 양도일을 입력해주세요.' }, { status: 400 })
    }
    if (!body.acquisitionPrice || body.acquisitionPrice <= 0) {
      return NextResponse.json({ error: '취득가액을 입력해주세요.' }, { status: 400 })
    }
    if (!body.salePrice || body.salePrice <= 0) {
      return NextResponse.json({ error: '양도가액을 입력해주세요.' }, { status: 400 })
    }

    const input: TaxCalculatorInput = {
      propertyType: body.propertyType ?? 'house',
      acquisitionPrice: body.acquisitionPrice,
      salePrice: body.salePrice,
      necessaryExpenses: body.necessaryExpenses ?? 0,
      acquisitionDate: body.acquisitionDate,
      saleDate: body.saleDate,
      residencePeriodMonths: body.residencePeriodMonths ?? 0,
      houseCount: body.houseCount ?? 1,
      isAdjustmentArea: body.isAdjustmentArea ?? false,
      isAdjustmentAreaAtAcquisition: body.isAdjustmentAreaAtAcquisition ?? false,
      isTemporaryTwoHouse: body.isTemporaryTwoHouse ?? false,
      isInheritedHouse: body.isInheritedHouse ?? false,
    }

    const result = calculateCapitalGainsTax(input)

    return NextResponse.json(result)
  } catch (err) {
    console.error('[calculate] error:', err)
    return NextResponse.json({ error: '계산 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
