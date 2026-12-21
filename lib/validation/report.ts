import { z } from "zod";
import { workloadLineSchema } from "./workload";

export const publicReportSchema = z.object({
  currentMonthlyCost: z.number().finite().nonnegative(),
  optimisedMonthlyCost: z.number().finite().nonnegative(),
  monthlySavings: z.number().finite().nonnegative(),
  annualSavings: z.number().finite().nonnegative(),
  lines: z.array(z.unknown()).max(20),
  workloadLines: z.array(workloadLineSchema).min(1).max(20),
  downgradeSavings: z.number().finite().nonnegative(),
  cachingSavings: z.number().finite().nonnegative(),
  batchSavings: z.number().finite().nonnegative(),
  routingSavings: z.number().finite().nonnegative(),
  capacitySavings: z.number().finite().nonnegative(),
  assumptions: z.object({
    routingSplit: z.string().max(500),
    capacityDiscount: z.number().finite().nonnegative(),
  }),
});

export const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(160).optional().or(z.literal("")),
  role: z.string().trim().max(160).optional().or(z.literal("")),
  monthlyLlmSpendBand: z
    .enum(["under-100", "100-500", "500-1000", "1000-5000", "5000-plus"])
    .optional()
    .or(z.literal("")),
});

export const saveReportSchema = z.object({
  action: z.literal("save_report"),
  workloadLines: z.array(workloadLineSchema).min(1).max(20),
  lead: leadSchema,
}).strict();

export type PublicReport = z.infer<typeof publicReportSchema>;
export type Lead = z.infer<typeof leadSchema>;
