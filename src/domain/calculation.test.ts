import { describe, expect, it } from 'vitest';
import { calculatePurchase, toRatePerQuintal } from './calculation';
import { formatCurrency } from '../utils/format';
import type { PurchaseInput } from './models';

const base: PurchaseInput = { grossKg: 12000, tareKg: 7000, rewajRate: 5, rewajUnit: 'kg_per_tonne', otherDeductionKg: 0, ratePerQuintal: 2500 };

describe('calculatePurchase', () => {
  it('converts a bag rate into its equivalent quintal rate', () => {
    expect(toRatePerQuintal({ rateMode: 'per_bag', ratePerQuintal: 0, ratePerBag: 1150, bagWeightKg: 50 })).toBe(2300);
    expect(toRatePerQuintal({ rateMode: 'per_quintal', ratePerQuintal: 2300, ratePerBag: 0, bagWeightKg: 0 })).toBe(2300);
  });
  it('uses the converted bag rate to calculate the settlement amount', () => {
    const ratePerQuintal = toRatePerQuintal({ rateMode: 'per_bag', ratePerQuintal: 0, ratePerBag: 1150, bagWeightKg: 50 });
    expect(calculatePurchase({ ...base, grossKg: 8000, tareKg: 0, otherDeductionKg: 25, ratePerQuintal })).toEqual({ netKg: 8000, rewajDeductionKg: 40, payableKg: 7935, purchaseValue: 182505 });
  });
  it('displays the per-kilogram rate to two decimals without rounding the rate used for the total', () => {
    const ratePerQuintal = toRatePerQuintal({ rateMode: 'per_bag', ratePerQuintal: 0, ratePerBag: 1150, bagWeightKg: 45 });
    expect(formatCurrency(ratePerQuintal / 100)).toBe('₹25.56');
    expect(calculatePurchase({ ...base, grossKg: 1000, tareKg: 0, rewajRate: 0, ratePerQuintal }).purchaseValue).toBe(25555.56);
  });
  it('rejects a bag rate without a valid bag weight', () => {
    expect(() => toRatePerQuintal({ rateMode: 'per_bag', ratePerQuintal: 0, ratePerBag: 1150, bagWeightKg: 0 })).toThrow(/Bag weight/);
  });
  it('calculates the required 5 kg per tonne settlement', () => { expect(calculatePurchase(base)).toEqual({ netKg: 5000, rewajDeductionKg: 25, payableKg: 4975, purchaseValue: 124375 }); });
  it('supports rewaj per quintal', () => { expect(calculatePurchase({ ...base, rewajUnit: 'kg_per_quintal' })).toEqual({ netKg: 5000, rewajDeductionKg: 250, payableKg: 4750, purchaseValue: 118750 }); });
  it('supports zero rewaj and other weight deductions', () => { expect(calculatePurchase({ ...base, rewajRate: 0, otherDeductionKg: 12.5 })).toEqual({ netKg: 5000, rewajDeductionKg: 0, payableKg: 4987.5, purchaseValue: 124687.5 }); });
  it('rejects negative values', () => { expect(() => calculatePurchase({ ...base, rewajRate: -1 })).toThrow(/non-negative/); });
  it('rejects gross equal to tare', () => { expect(() => calculatePurchase({ ...base, grossKg: 7000 })).toThrow(/greater than tare/); });
  it('rejects missing or invalid rate', () => { expect(() => calculatePurchase({ ...base, ratePerQuintal: 0 })).toThrow(/greater than zero/); expect(() => calculatePurchase({ ...base, ratePerQuintal: Number.NaN })).toThrow(/non-negative/); });
  it('rounds weight to three decimals and money to two decimals', () => { expect(calculatePurchase({ ...base, grossKg: 1200.5555, tareKg: 700, rewajRate: 0, ratePerQuintal: 1234.567 })).toEqual({ netKg: 500.556, rewajDeductionKg: 0, payableKg: 500.556, purchaseValue: 6179.7 }); });
});
