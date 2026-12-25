import { lazy, Suspense, useMemo, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AppBar, Avatar, Box, Button, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import DashboardRounded from '@mui/icons-material/DashboardRounded';
import ScaleRounded from '@mui/icons-material/ScaleRounded';
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import TuneRounded from '@mui/icons-material/TuneRounded';
import AddRounded from '@mui/icons-material/AddRounded';
const PurchasePage = lazy(() => import('../features/purchase/PurchasePage').then((module) => ({ default: module.PurchasePage })));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const HistoryPage = lazy(() => import('../features/purchase-history/HistoryPage').then((module) => ({ default: module.HistoryPage })));
const PartiesPage = lazy(() => import('../features/parties/PartiesPage').then((module) => ({ default: module.PartiesPage })));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })));

const drawerWidth = 236;
const navItems = [{ label: 'Dashboard', path: '/', icon: <DashboardRounded /> }, { label: 'Paddy Purchase', path: '/purchase', icon: <ScaleRounded /> }, { label: 'Purchase History', path: '/history', icon: <ReceiptLongRounded /> }, { label: 'Farmer & Agent Master', path: '/parties', icon: <GroupsRounded /> }, { label: 'Rewaj Settings', path: '/settings', icon: <TuneRounded /> }];
const titles: Record<string, string> = { '/': 'Dashboard', '/purchase': 'Paddy Purchase', '/history': 'Purchase History', '/parties': 'Farmer & Agent Master', '/settings': 'Rewaj Settings' };

export function App() {
  const location = useLocation(); const [refresh, setRefresh] = useState(0);
  const title = useMemo(() => titles[location.pathname] ?? 'CMR MillOS', [location.pathname]);
  const changed = (): void => setRefresh((value) => value + 1);
  return <Box sx={{ minHeight: '100vh' }}>
    <AppBar position="fixed" color="inherit" elevation={0} className="topbar"><Toolbar sx={{ minHeight: '62px !important', pl: `${drawerWidth + 24}px !important`, pr: '28px !important', gap: 2 }}><Box sx={{ flex: 1 }}><Typography variant="subtitle2" color="text.secondary">CMR MillOS <span className="crumb">/</span> {title}</Typography></Box><Typography variant="body2" color="text.secondary">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date())}</Typography><Divider orientation="vertical" flexItem sx={{ my: 1.5 }} /><Typography variant="body2" fontWeight={600}>Mill Operator</Typography><Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13 }}>MO</Avatar></Toolbar></AppBar>
    <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid #e1e6eb', bgcolor: '#fff' } }}><Box className="brand"><Box className="brand-mark">CM</Box><Box><Typography sx={{ fontWeight: 750, letterSpacing: '.03em', lineHeight: 1.15 }}>CHANDRA</Typography><Typography sx={{ fontSize: 10, color: 'text.secondary', letterSpacing: '.16em' }}>MODERN RICE MILL</Typography></Box></Box><Box sx={{ px: 2, pt: 2.5, pb: 1 }}><Typography variant="overline" color="text.secondary" sx={{ fontSize: 10, letterSpacing: '.12em' }}>OPERATIONS</Typography></Box><List sx={{ px: 1.25 }}>{navItems.map((item) => <ListItemButton key={item.path} component={NavLink} to={item.path} end={item.path === '/'} className={location.pathname === item.path ? 'nav-item active' : 'nav-item'}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></ListItemButton>)}</List><Box sx={{ mt: 'auto', p: 2 }}><Divider sx={{ mb: 1.75 }} /><Button component={NavLink} to="/purchase" variant="contained" startIcon={<AddRounded />} fullWidth sx={{ py: 1.1 }}>New purchase entry</Button><Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>CMR MillOS · Purchase module</Typography></Box></Drawer>
    <Box component="main" sx={{ ml: `${drawerWidth}px`, pt: '62px', minHeight: '100vh' }}><Suspense fallback={<Box sx={{ p: 4, color: 'text.secondary' }}>Loading module…</Box>}><Routes><Route path="/" element={<DashboardPage key={refresh} />} /><Route path="/purchase" element={<PurchasePage onSaved={changed} />} /><Route path="/history" element={<HistoryPage key={refresh} onChanged={changed} />} /><Route path="/parties" element={<PartiesPage key={refresh} onChanged={changed} />} /><Route path="/settings" element={<SettingsPage key={refresh} />} /><Route path="*" element={<DashboardPage key={refresh} />} /></Routes></Suspense></Box>
  </Box>;
}
