// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Party, Purchase } from '../domain/models';

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }));
vi.mock('./supabase', () => ({ requireSupabase: () => ({ from: mockFrom }) }));

import { partyRepository, purchaseRepository, settingsRepository } from './repository';

type QueryResult = { data: unknown; error: { message: string } | null };
type Query = {
  select: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  upsert: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
  then: (resolve: (value: QueryResult) => unknown, reject?: (reason: unknown) => unknown) => Promise<unknown>;
};

function makeQuery(result: QueryResult): Query {
  const query = {} as Query;
  query.select = vi.fn(() => query);
  query.order = vi.fn(() => query);
  query.insert = vi.fn(() => query);
  query.update = vi.fn(() => query);
  query.upsert = vi.fn(() => query);
  query.delete = vi.fn(() => query);
  query.eq = vi.fn(() => query);
  query.single = vi.fn(() => Promise.resolve(result));
  query.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
  return query;
}

const party: Party = {
  id: 'party-1', name: 'Ravi', type: 'Farmer', mobile: '9876543210', village: 'Kothapalli',
  address: '', notes: '', rewajRate: 5, rewajUnit: 'kg_per_tonne',
};
const partyRow = {
  id: party.id, name: party.name, type: party.type, mobile: party.mobile, village: party.village,
  address: party.address, notes: party.notes, rewaj_rate: '5', rewaj_unit: party.rewajUnit,
};

const purchase: Purchase = {
  id: 'purchase-1', reference: '', date: '2026-12-25', partyId: party.id, partyName: party.name,
  partyType: party.type, partyMobile: party.mobile, variety: 'Sona Masuri', vehicleNumber: 'AP01AB1234',
  driverName: 'Raju', grossKg: 8000, tareKg: 0, netKg: 8000, rateMode: 'per_bag',
  ratePerQuintal: 2300, ratePerBag: 1150, bagWeightKg: 50, rewajRate: 5,
  rewajUnit: 'kg_per_tonne', rewajDeductionKg: 40, otherDeductionKg: 25,
  deductionReason: 'Moisture', moisturePercent: 0, payableKg: 7935, purchaseValue: 182505,
};
const purchaseRow = {
  id: purchase.id, reference: 'CMR-20261225-001', date: purchase.date, party_id: purchase.partyId,
  party_name: purchase.partyName, party_type: purchase.partyType, party_mobile: purchase.partyMobile,
  variety: purchase.variety, vehicle_number: purchase.vehicleNumber, driver_name: purchase.driverName,
  gross_kg: '8000', tare_kg: '0', net_kg: '8000', rate_mode: 'per_bag', rate_per_quintal: '2300',
  rate_per_bag: '1150', bag_weight_kg: '50', rewaj_rate: '5', rewaj_unit: 'kg_per_tonne',
  rewaj_deduction_kg: '40', other_deduction_kg: '25', deduction_reason: 'Moisture',
  moisture_percent: '0', payable_kg: '7935', purchase_value: '182505',
};

describe('purchaseRepository', () => {
  beforeEach(() => mockFrom.mockReset());

  it('loads purchases in date and creation order and converts database numbers', async () => {
    const query = makeQuery({ data: [purchaseRow], error: null });
    mockFrom.mockReturnValue(query);

    await expect(purchaseRepository.list()).resolves.toEqual([{ ...purchase, reference: purchaseRow.reference }]);
    expect(mockFrom).toHaveBeenCalledWith('purchases');
    expect(query.order).toHaveBeenNthCalledWith(1, 'date', { ascending: false });
    expect(query.order).toHaveBeenNthCalledWith(2, 'created_at', { ascending: false });
    expect(query.select).toHaveBeenCalledWith('*');
  });

  it('inserts a new purchase and maps its generated reference', async () => {
    const query = makeQuery({ data: purchaseRow, error: null });
    mockFrom.mockReturnValue(query);

    await expect(purchaseRepository.save(purchase)).resolves.toEqual({ ...purchase, reference: purchaseRow.reference });
    expect(query.insert).toHaveBeenCalledWith(expect.objectContaining({
      id: purchase.id, rate_mode: 'per_bag', rate_per_bag: 1150, bag_weight_kg: 50,
    }));
    expect(query.update).not.toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it('updates an existing purchase instead of inserting it', async () => {
    const existingPurchase = { ...purchase, reference: purchaseRow.reference };
    const query = makeQuery({ data: purchaseRow, error: null });
    mockFrom.mockReturnValue(query);

    await purchaseRepository.save(existingPurchase);
    expect(query.update).toHaveBeenCalledWith(expect.objectContaining({ reference: purchaseRow.reference }));
    expect(query.insert).not.toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith('id', purchase.id);
  });

  it('deletes a purchase by id and reports database errors', async () => {
    const query = makeQuery({ data: null, error: null });
    mockFrom.mockReturnValue(query);
    await expect(purchaseRepository.remove(purchase.id)).resolves.toBeUndefined();
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith('id', purchase.id);

    mockFrom.mockReturnValue(makeQuery({ data: null, error: { message: 'permission denied' } }));
    await expect(purchaseRepository.remove(purchase.id)).rejects.toThrow('Could not delete purchase: permission denied');
  });

  it('surfaces purchase loading and saving errors', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: null, error: { message: 'offline' } }));
    await expect(purchaseRepository.list()).rejects.toThrow('Could not load purchases: offline');
    await expect(purchaseRepository.save(purchase)).rejects.toThrow('Could not save purchase: offline');
  });
});

describe('partyRepository', () => {
  beforeEach(() => mockFrom.mockReset());

  it('loads parties alphabetically and maps numeric values', async () => {
    const query = makeQuery({ data: [partyRow], error: null });
    mockFrom.mockReturnValue(query);
    await expect(partyRepository.list()).resolves.toEqual([party]);
    expect(mockFrom).toHaveBeenCalledWith('parties');
    expect(query.order).toHaveBeenCalledWith('name');
  });

  it('upserts party fields and reports persistence errors', async () => {
    const query = makeQuery({ data: partyRow, error: null });
    mockFrom.mockReturnValue(query);
    await expect(partyRepository.save(party)).resolves.toEqual(party);
    expect(query.upsert).toHaveBeenCalledWith(expect.objectContaining({
      id: party.id, name: party.name, rewaj_rate: party.rewajRate, rewaj_unit: party.rewajUnit,
    }));

    mockFrom.mockReturnValue(makeQuery({ data: null, error: { message: 'offline' } }));
    await expect(partyRepository.save(party)).rejects.toThrow('Could not save party: offline');
    await expect(partyRepository.list()).rejects.toThrow('Could not load parties: offline');
  });
});

describe('settingsRepository', () => {
  beforeEach(() => localStorage.clear());

  it('loads defaults and persists settings per browser', () => {
    expect(settingsRepository.load()).toEqual({ defaultRewajRate: 5, defaultRewajUnit: 'kg_per_tonne' });

    const settings = { defaultRewajRate: 7.5, defaultRewajUnit: 'kg_per_quintal' as const };
    settingsRepository.save(settings);
    expect(settingsRepository.load()).toEqual(settings);
  });
});
