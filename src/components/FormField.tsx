import { forwardRef } from 'react';
import type { TextFieldProps } from '@mui/material/TextField';
import TextField from '@mui/material/TextField';

export const FormField = forwardRef<HTMLInputElement, TextFieldProps>(function FormField(props, ref) {
  return <TextField inputRef={ref} autoComplete="off" {...props} />;
});
