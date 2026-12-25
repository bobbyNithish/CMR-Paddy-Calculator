import type { CalculationResult, PurchaseInput } from './models';
import type { PurchaseRateMode } from './models';

const round3 = (value: number): number => Math.round(value * 1000 + Math.sign(value) * 1e-7) / 1000;
const round2 = (value: number): number => Math.round(value * 100 + Math.sign(value) * 1e-9) / 100;

export function toRatePerQuintal(rate: { rateMode: PurchaseRateMode; ratePerQuintal: number; ratePerBag: number; bagWeightKg: number }): number {
  if (rate.rateMode === 'per_quintal') return rate.ratePerQuintal;
  if (!Number.isFinite(rate.ratePerBag) || rate.ratePerBag <= 0) throw new Error('Bag rate must be greater than zero.');
  if (!Number.isFinite(rate.bagWeightKg) || rate.bagWeightKg <= 0) throw new Error('Bag weight must be greater than zero.');
  return rate.ratePerBag * 100 / rate.bagWeightKg;
}

export function calculatePurchase(input: PurchaseInput): CalculationResult {
  const values = [input.grossKg, input.tareKg, input.rewajRate, input.otherDeductionKg, input.ratePerQuintal];
  if (values.some((value) => !Number.isFinite(value) || value < 0)) throw new Error('Weights, rates and deductions must be valid non-negative numbers.');
  if (input.grossKg <= input.tareKg) throw new Error('Gross weight must be greater than tare weight.');
  if (input.ratePerQuintal <= 0) throw new Error('Purchase rate must be greater than zero.');
  const netKg = round3(input.grossKg - input.tareKg);
  const rewajDivisor = input.rewajUnit === 'kg_per_tonne' ? 1000 : 100;
  const rewajDeductionKg = round3(netKg * input.rewajRate / rewajDivisor);
  const payableKg = round3(netKg - rewajDeductionKg - input.otherDeductionKg);
  if (payableKg < 0) throw new Error('Deductions cannot exceed net weight.');
  const purchaseValue = round2(payableKg / 100 * input.ratePerQuintal);
  return { netKg, rewajDeductionKg, payableKg, purchaseValue };
}
