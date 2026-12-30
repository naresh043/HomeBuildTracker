import { z } from "zod";

const emptySchema = z.object({});

const dateSchema = z.coerce.date();

export const REPORT_EXPORT_TYPES = [
  "ledger",
  "stages",
  "vendors",
  "contributors",
  "audit",
] as const;

export type ReportExportType = (typeof REPORT_EXPORT_TYPES)[number];

const dateRangeQuery = z
  .object({
    fromDate: dateSchema.optional(),
    toDate: dateSchema.optional(),
  })
  .refine(
    (data) => !data.fromDate || !data.toDate || data.fromDate <= data.toDate,
    {
      message: "fromDate cannot be later than toDate",
      path: ["fromDate"],
    },
  );

export const getReportSummarySchema = z.object({
  body: emptySchema,
  params: emptySchema,
  query: dateRangeQuery,
});

export const exportReportCsvSchema = z.object({
  body: emptySchema,
  params: emptySchema,
  query: z
    .object({
      type: z.enum(REPORT_EXPORT_TYPES).default("ledger"),
      fromDate: dateSchema.optional(),
      toDate: dateSchema.optional(),
    })
    .refine(
      (data) => !data.fromDate || !data.toDate || data.fromDate <= data.toDate,
      {
        message: "fromDate cannot be later than toDate",
        path: ["fromDate"],
      },
    ),
});
