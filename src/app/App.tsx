import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Alert, AppBar, Avatar, Box, Button, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Paper, TextField, Toolbar, Typography } from '@mui/material';
import type { Session } from '@supabase/supabase-js';
import DashboardRounded from '@mui/icons-material/DashboardRounded';
import ScaleRounded from '@mui/icons-material/ScaleRounded';
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import TuneRounded from '@mui/icons-material/TuneRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { supabase } from '../services/supabase';
const PurchasePage = lazy(() => import('../features/purchase/PurchasePage').then((module) => ({ default: module.PurchasePage })));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const HistoryPage = lazy(() => import('../features/purchase-history/HistoryPage').then((module) => ({ default: module.HistoryPage })));
const PartiesPage = lazy(() => import('../features/parties/PartiesPage').then((module) => ({ default: module.PartiesPage })));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })));

const drawerWidth = 236;
const navItems = [{ label: 'Dashboard', path: '/', icon: <DashboardRounded /> }, { label: 'Paddy Purchase', path: '/purchase', icon: <ScaleRounded /> }, { label: 'Purchase History', path: '/history', icon: <ReceiptLongRounded /> }, { label: 'Farmer & Agent Master', path: '/parties', icon: <GroupsRounded /> }, { label: 'Rewaj Settings', path: '/settings', icon: <TuneRounded /> }];
const titles: Record<string, string> = { '/': 'Dashboard', '/purchase': 'Paddy Purchase', '/history': 'Purchase History', '/parties': 'Farmer & Agent Master', '/settings': 'Rewaj Settings' };

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setError(sessionError.message);
      else setSession(data.session);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<void> => {
    if (!supabase) return;
    setError('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Unable to sign in.');
    }
  };
  const signOut = async (): Promise<void> => {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
  };

  if (!supabase) return <Box sx={{ maxWidth: 560, mx: 'auto', mt: 8, p: 3 }}><Alert severity="error">Supabase is not configured. Check the local environment file and restart the app.</Alert></Box>;
  if (loading) return <Box sx={{ p: 4 }}><Typography color="text.secondary">Checking sign-in…</Typography></Box>;
  if (!session) return <SignInScreen onSignIn={signIn} error={error} />;
  return <AppShell email={session.user.email ?? 'Staff'} onSignOut={signOut} authError={error} />;
}

function SignInScreen({ onSignIn, error }: { onSignIn: (email: string, password: string) => Promise<void>; error: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitting(true);
    try { await onSignIn(email, password); } finally { setSubmitting(false); }
  };
  return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
    <Paper component="form" onSubmit={submit} sx={{ width: '100%', maxWidth: 420, p: 3.5, border: '1px solid', borderColor: 'divider', borderTop: '4px solid', borderTopColor: 'primary.main', boxShadow: '0 12px 40px #3b20200f' }}>
      <Box sx={{ textAlign: 'center', mb: 2.5 }}>
        <Box component="img" src="/cmr-rice-mill-logo.jpg" alt="CMR Rice Mill logo" sx={{ display: 'block', width: '100%', maxWidth: 280, height: 168, objectFit: 'contain', mx: 'auto', mb: 1 }} />
        <Typography variant="overline" color="primary.dark" sx={{ fontWeight: 750, letterSpacing: '.14em' }}>CMR RICE MILL · STAFF PORTAL</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: .5 }}>Sign in with the account provided by your administrator.</Typography>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} fullWidth required sx={{ mb: 2 }} />
      <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} fullWidth required sx={{ mb: 2.5 }} />
      <Button type="submit" variant="contained" fullWidth disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>Access is managed by the CMR Rice Mill administrator. Public sign-up is not available.</Typography>
    </Paper>
  </Box>;
}

function AppShell({ email, onSignOut, authError }: { email: string; onSignOut: () => void; authError: string }) {
  const location = useLocation(); const [refresh, setRefresh] = useState(0);
  const title = useMemo(() => titles[location.pathname] ?? 'CMR Rice Mill', [location.pathname]);
  const changed = (): void => setRefresh((value) => value + 1);
  return <Box sx={{ minHeight: '100vh' }}>
    <AppBar position="fixed" color="inherit" elevation={0} className="topbar"><Toolbar sx={{ minHeight: '62px !important', pl: `${drawerWidth + 24}px !important`, pr: '28px !important', gap: 2 }}><Box sx={{ flex: 1 }}><Typography variant="subtitle2" color="text.secondary">CMR Rice Mill <span className="crumb">/</span> {title}</Typography></Box><Typography variant="body2" color="text.secondary">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date())}</Typography><Divider orientation="vertical" flexItem sx={{ my: 1.5 }} /><Typography variant="body2" fontWeight={600} sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={email}>{email}</Typography><Button size="small" onClick={() => void onSignOut()} startIcon={<LogoutRounded />}>Sign out</Button><Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13 }}>{email.slice(0, 1).toUpperCase()}</Avatar></Toolbar></AppBar>
    <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid #e1e6eb', bgcolor: '#fff' } }}><Box className="brand"><img className="brand-logo" src="/cmr-rice-mill-logo.jpg" alt="CMR Rice Mill logo" /><Typography className="brand-caption">RICE MILL · PADDY PROCUREMENT</Typography></Box><Box sx={{ px: 2, pt: 2.5, pb: 1 }}><Typography variant="overline" color="text.secondary" sx={{ fontSize: 10, letterSpacing: '.12em' }}>OPERATIONS</Typography></Box><List sx={{ px: 1.25 }}>{navItems.map((item) => <ListItemButton key={item.path} component={NavLink} to={item.path} end={item.path === '/'} className={location.pathname === item.path ? 'nav-item active' : 'nav-item'}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></ListItemButton>)}</List><Box sx={{ mt: 'auto', p: 2 }}><Divider sx={{ mb: 1.75 }} /><Button component={NavLink} to="/purchase" variant="contained" startIcon={<AddRounded />} fullWidth sx={{ py: 1.1 }}>New purchase entry</Button><Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>CMR Rice Mill · Purchase module</Typography></Box></Drawer>
    <Box component="main" sx={{ ml: `${drawerWidth}px`, pt: '62px', minHeight: '100vh' }}>{authError && <Alert severity="error" sx={{ m: 2 }}>{authError}</Alert>}<Suspense fallback={<Box sx={{ p: 4, color: 'text.secondary' }}>Loading module…</Box>}><Routes><Route path="/" element={<DashboardPage key={refresh} />} /><Route path="/purchase" element={<PurchasePage onSaved={changed} />} /><Route path="/history" element={<HistoryPage key={refresh} onChanged={changed} />} /><Route path="/parties" element={<PartiesPage key={refresh} onChanged={changed} />} /><Route path="/settings" element={<SettingsPage key={refresh} />} /><Route path="*" element={<DashboardPage key={refresh} />} /></Routes></Suspense></Box>
  </Box>;
}
