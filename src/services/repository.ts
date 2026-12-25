import type { AppSettings, Party, PartyType, Purchase, PurchaseRateMode, RewajUnit } from '../domain/models';
import { requireSupabase } from './supabase';

type PartyRow = {
  id: string; name: string; type: string; mobile: string; village: string;
  address: string; notes: string; rewaj_rate: number | string; rewaj_unit: string;
};
type PurchaseRow = {
  id: string; reference: string; date: string; party_id: string; party_name: string;
  party_type: string; party_mobile: string; variety: string; vehicle_number: string;
  driver_name: string; gross_kg: number | string; tare_kg: number | string;
  net_kg: number | string; rate_mode: string; rate_per_quintal: number | string;
  rate_per_bag: number | string; bag_weight_kg: number | string;
  rewaj_rate: number | string; rewaj_unit: string; rewaj_deduction_kg: number | string;
  other_deduction_kg: number | string; deduction_reason: string;
  moisture_percent: number | string; payable_kg: number | string; purchase_value: number | string;
};

const toParty = (row: PartyRow): Party => ({
  id: row.id, name: row.name, type: row.type as PartyType, mobile: row.mobile,
  village: row.village, address: row.address, notes: row.notes,
  rewajRate: Number(row.rewaj_rate), rewajUnit: row.rewaj_unit as RewajUnit,
});

const toPurchase = (row: PurchaseRow): Purchase => ({
  id: row.id, reference: row.reference, date: row.date, partyId: row.party_id,
  partyName: row.party_name, partyType: row.party_type as PartyType, partyMobile: row.party_mobile,
  variety: row.variety, vehicleNumber: row.vehicle_number, driverName: row.driver_name,
  grossKg: Number(row.gross_kg), tareKg: Number(row.tare_kg), netKg: Number(row.net_kg),
  rateMode: row.rate_mode as PurchaseRateMode, ratePerQuintal: Number(row.rate_per_quintal),
  ratePerBag: Number(row.rate_per_bag), bagWeightKg: Number(row.bag_weight_kg),
  rewajRate: Number(row.rewaj_rate), rewajUnit: row.rewaj_unit as RewajUnit,
  rewajDeductionKg: Number(row.rewaj_deduction_kg), otherDeductionKg: Number(row.other_deduction_kg),
  deductionReason: row.deduction_reason, moisturePercent: Number(row.moisture_percent),
  payableKg: Number(row.payable_kg), purchaseValue: Number(row.purchase_value),
});

export const purchaseRepository = {
  list: async (): Promise<Purchase[]> => {
    const { data, error } = await requireSupabase().from('purchases').select('*').order('date', { ascending: false }).order('created_at', { ascending: false });
    if (error) throw new Error(`Could not load purchases: ${error.message}`);
    return (data as PurchaseRow[]).map(toPurchase);
  },
  save: async (item: Purchase): Promise<Purchase> => {
    const client = requireSupabase();
    const row = {
      id: item.id, reference: item.reference, date: item.date, party_id: item.partyId,
      party_name: item.partyName, party_type: item.partyType, party_mobile: item.partyMobile,
      variety: item.variety, vehicle_number: item.vehicleNumber, driver_name: item.driverName,
      gross_kg: item.grossKg, tare_kg: item.tareKg, net_kg: item.netKg,
      rate_mode: item.rateMode ?? 'per_quintal', rate_per_quintal: item.ratePerQuintal,
      rate_per_bag: item.ratePerBag ?? 0, bag_weight_kg: item.bagWeightKg ?? 0,
      rewaj_rate: item.rewajRate, rewaj_unit: item.rewajUnit,
      rewaj_deduction_kg: item.rewajDeductionKg, other_deduction_kg: item.otherDeductionKg,
      deduction_reason: item.deductionReason, moisture_percent: item.moisturePercent,
      payable_kg: item.payableKg, purchase_value: item.purchaseValue,
    };
    const { data, error } = item.reference
      ? await client.from('purchases').update(row).eq('id', item.id).select('*').single()
      : await client.from('purchases').insert(row).select('*').single();
    if (error) throw new Error(`Could not save purchase: ${error.message}`);
    return toPurchase(data as PurchaseRow);
  },
  remove: async (id: string): Promise<void> => {
    const { error } = await requireSupabase().from('purchases').delete().eq('id', id);
    if (error) throw new Error(`Could not delete purchase: ${error.message}`);
  },
};

export const partyRepository = {
  list: async (): Promise<Party[]> => {
    const { data, error } = await requireSupabase().from('parties').select('*').order('name');
    if (error) throw new Error(`Could not load parties: ${error.message}`);
    return (data as PartyRow[]).map(toParty);
  },
  save: async (item: Party): Promise<Party> => {
    const { data, error } = await requireSupabase().from('parties').upsert({
      id: item.id, name: item.name, type: item.type, mobile: item.mobile, village: item.village,
      address: item.address, notes: item.notes, rewaj_rate: item.rewajRate, rewaj_unit: item.rewajUnit,
    }).select('*').single();
    if (error) throw new Error(`Could not save party: ${error.message}`);
    return toParty(data as PartyRow);
  },
};

const settingsKey = 'cmr.settings.v1';
const defaultSettings: AppSettings = { defaultRewajRate: 5, defaultRewajUnit: 'kg_per_tonne' };
export const settingsRepository = {
  load: (): AppSettings => {
    try {
      const value = localStorage.getItem(settingsKey);
      return value ? JSON.parse(value) as AppSettings : defaultSettings;
    } catch {
      return defaultSettings;
    }
  },
  save: (settings: AppSettings): void => localStorage.setItem(settingsKey, JSON.stringify(settings)),
};
