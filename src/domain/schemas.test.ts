import { describe, expect, it } from 'vitest';
import { purchaseSchema } from './schemas';

const validPurchase = {
  date: '2026-12-25', partyId: 'party-1', variety: 'Sona Masuri', vehicleNumber: 'AP01AB1234',
  driverName: 'Raju', grossKg: '1000', tareKg: '0', rateMode: 'per_quintal',
  ratePerQuintal: '2500', ratePerBag: '0', bagWeightKg: '0', rewajRate: '5',
  rewajUnit: 'kg_per_tonne', otherDeductionKg: '0', deductionReason: '', moisturePercent: '0',
};

describe('purchaseSchema', () => {
  it('accepts per-quintal rates and coerces numeric form values', () => {
    const result = purchaseSchema.safeParse(validPurchase);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.ratePerQuintal).toBe(2500);
      expect(result.data.grossKg).toBe(1000);
    }
  });

  it('accepts bag rates only when both rate and bag weight are positive', () => {
    expect(purchaseSchema.safeParse({
      ...validPurchase, rateMode: 'per_bag', ratePerBag: '1150', bagWeightKg: '45',
    }).success).toBe(true);
    expect(purchaseSchema.safeParse({
      ...validPurchase, rateMode: 'per_bag', ratePerBag: '0', bagWeightKg: '45',
    }).success).toBe(false);
    expect(purchaseSchema.safeParse({
      ...validPurchase, rateMode: 'per_bag', ratePerBag: '1150', bagWeightKg: '0',
    }).success).toBe(false);
  });

  it('rejects deductions that exceed the net weight', () => {
    const result = purchaseSchema.safeParse({ ...validPurchase, otherDeductionKg: '1001' });
    expect(result.success).toBe(false);
  });
});
