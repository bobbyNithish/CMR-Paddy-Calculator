import type { AppSettings, Party, Purchase } from '../domain/models';

export interface Repository<T> { list(): T[]; save(item: T): void; remove(id: string): void }
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
};
const write = <T,>(key: string, value: T): void => localStorage.setItem(key, JSON.stringify(value));

class LocalRepository<T extends { id: string }> implements Repository<T> {
  constructor(private readonly key: string) {}
  list(): T[] { return read<T[]>(this.key, []); }
  save(item: T): void { const records = this.list(); const index = records.findIndex((record) => record.id === item.id); if (index < 0) records.unshift(item); else records[index] = item; write(this.key, records); }
  remove(id: string): void { write(this.key, this.list().filter((record) => record.id !== id)); }
}
export const purchaseRepository: Repository<Purchase> = new LocalRepository<Purchase>('cmr.purchases.v1');
const localParties = new LocalRepository<Party>('cmr.parties.v1');
const sampleParties: Party[] = [
  { id: 'sample-farmer-1', name: 'Ramesh Kumar Sahu', type: 'Farmer', mobile: '9876543210', village: 'Kharora', address: 'Main Road, Kharora', notes: 'Sample demonstration record', rewajRate: 5, rewajUnit: 'kg_per_tonne', sample: true },
  { id: 'sample-agent-1', name: 'Mahadev Paddy Traders', type: 'Agent', mobile: '9876501234', village: 'Arang', address: 'Market yard, Arang', notes: 'Sample demonstration record', rewajRate: 6, rewajUnit: 'kg_per_tonne', sample: true },
  { id: 'sample-supplier-1', name: 'Sita Devi Verma', type: 'Supplier', mobile: '9123456780', village: 'Dharsiwa', address: 'Dharsiwa, Raipur', notes: 'Sample demonstration record', rewajRate: 5, rewajUnit: 'kg_per_quintal', sample: true },
];
export const partyRepository: Repository<Party> = {
  list: () => { const rows = localParties.list(); if (rows.length) return rows; sampleParties.forEach((party) => localParties.save(party)); return localParties.list(); },
  save: (item) => localParties.save(item), remove: (id) => localParties.remove(id),
};
const defaultSettings: AppSettings = { defaultRewajRate: 5, defaultRewajUnit: 'kg_per_tonne' };
export const settingsRepository = {
  load: (): AppSettings => read<AppSettings>('cmr.settings.v1', defaultSettings),
  save: (settings: AppSettings): void => write('cmr.settings.v1', settings),
};
