export type PartyType = 'Farmer' | 'Agent' | 'Supplier';
export type RewajUnit = 'kg_per_tonne' | 'kg_per_quintal';
export type PurchaseRateMode = 'per_quintal' | 'per_bag';

export interface Party {
  id: string; name: string; type: PartyType; mobile: string; village: string;
  address: string; notes: string; rewajRate: number; rewajUnit: RewajUnit; sample?: boolean;
}

export interface Purchase {
  id: string; reference: string; date: string; partyId: string; partyName: string; partyType: PartyType;
  partyMobile: string; variety: string; vehicleNumber: string; driverName: string;
  grossKg: number; tareKg: number; ratePerQuintal: number; rewajRate: number; rewajUnit: RewajUnit;
  rateMode?: PurchaseRateMode; ratePerBag?: number; bagWeightKg?: number;
  otherDeductionKg: number; deductionReason: string; moisturePercent: number;
  netKg: number; rewajDeductionKg: number; payableKg: number; purchaseValue: number;
}

export interface AppSettings { defaultRewajRate: number; defaultRewajUnit: RewajUnit }
export interface PurchaseInput {
  grossKg: number; tareKg: number; rewajRate: number; rewajUnit: RewajUnit;
  otherDeductionKg: number; ratePerQuintal: number;
}
export interface CalculationResult {
  netKg: number; rewajDeductionKg: number; payableKg: number; purchaseValue: number;
}
