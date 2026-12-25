import { z } from 'zod';

export const purchaseSchema = z.object({
  date: z.string().min(1, 'Purchase date is required'), partyId: z.string().min(1, 'Select a party'),
  variety: z.string().min(1, 'Paddy variety is required'), vehicleNumber: z.string().min(1, 'Vehicle number is required'),
  driverName: z.string(), grossKg: z.coerce.number().positive('Gross weight must be greater than zero'),
  tareKg: z.coerce.number().min(0), rateMode: z.enum(['per_quintal', 'per_bag']),
  ratePerQuintal: z.coerce.number().min(0), ratePerBag: z.coerce.number().min(0), bagWeightKg: z.coerce.number().min(0),
  rewajRate: z.coerce.number().min(0), rewajUnit: z.enum(['kg_per_tonne', 'kg_per_quintal']),
  otherDeductionKg: z.coerce.number().min(0), deductionReason: z.string(), moisturePercent: z.coerce.number().min(0).max(100),
}).refine((v) => v.grossKg > v.tareKg, { path: ['grossKg'], message: 'Gross weight must be greater than tare weight' })
  .superRefine((v, ctx) => {
    if (v.rateMode === 'per_bag' && v.ratePerBag <= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ratePerBag'], message: 'Bag rate must be greater than zero' });
    if (v.rateMode === 'per_quintal' && v.ratePerQuintal <= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ratePerQuintal'], message: 'Rate must be greater than zero' });
    if (v.rateMode === 'per_bag' && v.bagWeightKg <= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['bagWeightKg'], message: 'Bag weight must be greater than zero' });
  })
  .refine((v) => { const net = v.grossKg - v.tareKg; const divisor = v.rewajUnit === 'kg_per_tonne' ? 1000 : 100; return v.otherDeductionKg + net * v.rewajRate / divisor <= net; }, { path: ['otherDeductionKg'], message: 'Total deductions cannot exceed net weight' });

export const partySchema = z.object({ name: z.string().trim().min(2, 'Enter a party name'), type: z.enum(['Farmer', 'Agent', 'Supplier']), mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10 digit mobile number'), village: z.string().min(1, 'Village is required'), address: z.string(), notes: z.string(), rewajRate: z.coerce.number().min(0), rewajUnit: z.enum(['kg_per_tonne', 'kg_per_quintal']) });
export type PurchaseFormValues = z.infer<typeof purchaseSchema>;
export type PartyFormValues = z.infer<typeof partySchema>;
