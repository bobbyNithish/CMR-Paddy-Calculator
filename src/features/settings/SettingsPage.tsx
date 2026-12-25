import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Snackbar, Typography } from '@mui/material';
import SaveRounded from '@mui/icons-material/SaveRounded';
import type { AppSettings } from '../../domain/models';
import { partyRepository, settingsRepository } from '../../services/repository';
import { FormField } from '../../components/FormField';

export function SettingsPage() {
  const [toast, setToast] = useState(false); const [parties, setParties] = useState<Awaited<ReturnType<typeof partyRepository.list>>>([]); const [loadError, setLoadError] = useState(''); const current = settingsRepository.load();
  useEffect(() => {
    let active = true;
    void partyRepository.list().then((items) => { if (active) setParties(items); }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Could not load parties.');
    });
    return () => { active = false; };
  }, []);
  const { register, control, handleSubmit, formState: { errors } } = useForm<AppSettings>({ defaultValues: current });
  const save = (settings: AppSettings): void => { settingsRepository.save({ ...settings, defaultRewajRate: Number(settings.defaultRewajRate) }); setToast(true); };
  return <Box className="page"><Box className="page-head"><Box><Typography variant="h5">Rewaj settings</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: .5 }}>Set defaults used when starting a new purchase</Typography></Box></Box>{loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}<Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 650px) minmax(250px, 1fr)', gap: 2 }} className="settings-layout"><Paper component="form" onSubmit={handleSubmit(save)} className="summary-card" sx={{ p: 2.5 }} noValidate><Typography variant="subtitle2" sx={{ mb: .5 }}>Purchase defaults</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>The default values can be overridden for each purchase. Saved purchases retain their original rewaj settings.</Typography><Box className="form-grid"><FormField size="small" label="Default rewaj rate" type="number" inputProps={{ min: 0, step: '.001' }} {...register('defaultRewajRate', { valueAsNumber: true, min: { value: 0, message: 'Rate cannot be negative' } })} error={!!errors.defaultRewajRate} helperText={errors.defaultRewajRate?.message} /><FormControl size="small"><InputLabel>Default rewaj unit</InputLabel><Controller name="defaultRewajUnit" control={control} render={({ field }) => <Select {...field} label="Default rewaj unit"><MenuItem value="kg_per_tonne">kg per tonne</MenuItem><MenuItem value="kg_per_quintal">kg per quintal</MenuItem></Select>} /></FormControl></Box><Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2.5 }}><Button type="submit" variant="contained" startIcon={<SaveRounded />}>Save settings</Button></Box></Paper>
    <Paper className="summary-card" sx={{ p: 2.5, alignSelf: 'start' }}><Typography variant="subtitle2" sx={{ mb: 1 }}>Party level defaults</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Configure an individual party’s rewaj rate from their profile in Farmer & Agent Master. Selecting that party loads its saved default into a new entry. You can still override the rate on the purchase form.</Typography><Alert severity="info">{parties.length} party defaults currently available.</Alert></Paper></Box><Snackbar open={toast} autoHideDuration={3200} onClose={() => setToast(false)}><Alert severity="success" variant="filled">Rewaj defaults saved.</Alert></Snackbar></Box>;
}
