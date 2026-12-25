import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Chip, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import CurrencyRupeeRounded from '@mui/icons-material/CurrencyRupeeRounded';
import ScaleRounded from '@mui/icons-material/ScaleRounded';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import dayjs from 'dayjs';
import { purchaseRepository } from '../../services/repository';
import type { Purchase } from '../../domain/models';
import { formatCurrency, formatDate, formatNumber } from '../../utils/format';

export function DashboardPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let active = true;
    void purchaseRepository.list().then((rows) => { if (active) setPurchases(rows); }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Could not load dashboard purchases.');
    });
    return () => { active = false; };
  }, []);
  const today = dayjs().format('YYYY-MM-DD');
  const summary = useMemo(() => { const rows = purchases.filter((p) => p.date === today); return { count: rows.length, weight: rows.reduce((s, p) => s + p.payableKg, 0), value: rows.reduce((s, p) => s + p.purchaseValue, 0) }; }, [purchases, today]);
  const parties = new Map<string, { name: string; weight: number; value: number; count: number }>();
  purchases.forEach((p) => { const row = parties.get(p.partyId) ?? { name: p.partyName, weight: 0, value: 0, count: 0 }; row.weight += p.payableKg; row.value += p.purchaseValue; row.count += 1; parties.set(p.partyId, row); });
  const metrics = [{ label: "TODAY'S PURCHASES", value: String(summary.count), note: 'Transactions recorded', icon: <Inventory2Outlined />, accent: '#c51f36' }, { label: 'PURCHASE VALUE', value: formatCurrency(summary.value), note: 'Today · payable amount', icon: <CurrencyRupeeRounded />, accent: '#39785e' }, { label: 'PAYABLE WEIGHT', value: `${formatNumber(summary.weight)} kg`, note: 'After all deductions', icon: <ScaleRounded />, accent: '#a66e1e' }, { label: 'ACTIVE PARTIES', value: String(parties.size), note: 'With purchase history', icon: <GroupsOutlined />, accent: '#526c88' }];
  return <Box className="page"><Box className="page-head"><Box><Typography variant="h5">Dashboard</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: .5 }}>Purchase operations at a glance</Typography></Box><Chip size="small" variant="outlined" label={new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(new Date())} sx={{ bgcolor: '#fff' }} /></Box>{loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 1.75, mb: 2.5 }} className="metric-grid">{metrics.map((metric) => <Paper key={metric.label} className="summary-card" sx={{ p: 2.25 }}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography sx={{ fontSize: 10, letterSpacing: '.08em', fontWeight: 750, color: 'text.secondary' }}>{metric.label}</Typography><Box sx={{ color: metric.accent }}>{metric.icon}</Box></Box><Typography sx={{ fontSize: 22, fontWeight: 700, mt: 1.4, color: '#1a2b3a' }}>{metric.value}</Typography><Typography variant="caption" color="text.secondary">{metric.note}</Typography></Paper>)}</Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 1.75 }} className="dashboard-cols"><Paper className="summary-card"><Box sx={{ px: 2.25, py: 1.8, borderBottom: '1px solid #e7ebef', display: 'flex', justifyContent: 'space-between' }}><Box><Typography variant="subtitle2">Recent purchases</Typography><Typography variant="caption" color="text.secondary">Latest transactions recorded in MillOS</Typography></Box><Chip size="small" label={`${purchases.length} records`} /></Box>{purchases.length ? <Table size="small"><TableHead><TableRow><TableCell>REFERENCE</TableCell><TableCell>PARTY</TableCell><TableCell>DATE</TableCell><TableCell align="right">PAYABLE</TableCell><TableCell align="right">VALUE</TableCell></TableRow></TableHead><TableBody>{purchases.slice(0, 6).map((p) => <TableRow key={p.id} hover><TableCell sx={{ fontWeight: 650, color: 'primary.main' }}>{p.reference}</TableCell><TableCell>{p.partyName}</TableCell><TableCell>{formatDate(p.date)}</TableCell><TableCell align="right">{formatNumber(p.payableKg)} kg</TableCell><TableCell align="right" sx={{ fontWeight: 650 }}>{formatCurrency(p.purchaseValue)}</TableCell></TableRow>)}</TableBody></Table> : <Empty text="No purchase transactions yet" detail="Your recent entries will appear here once recorded." />}</Paper>
    <Paper className="summary-card"><Box sx={{ px: 2.25, py: 1.8, borderBottom: '1px solid #e7ebef' }}><Typography variant="subtitle2">Party-wise summary</Typography><Typography variant="caption" color="text.secondary">All recorded purchase activity</Typography></Box>{parties.size ? Array.from(parties.values()).sort((a, b) => b.value - a.value).slice(0, 6).map((p) => <Box key={p.name} sx={{ px: 2.25, py: 1.6, borderBottom: '1px solid #edf0f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Box><Typography variant="body2" fontWeight={600}>{p.name}</Typography><Typography variant="caption" color="text.secondary">{p.count} {p.count === 1 ? 'purchase' : 'purchases'} · {formatNumber(p.weight)} kg</Typography></Box><Typography variant="body2" fontWeight={650}>{formatCurrency(p.value)}</Typography></Box>) : <Empty text="Party activity will appear here" detail="No purchases have been recorded." />}</Paper></Box></Box>;
}
function Empty({ text, detail }: { text: string; detail: string }) { return <Box sx={{ minHeight: 175, display: 'grid', placeContent: 'center', textAlign: 'center', px: 2 }}><Typography variant="body2" fontWeight={600}>{text}</Typography><Typography variant="caption" color="text.secondary" sx={{ mt: .5 }}>{detail}</Typography></Box>; }
