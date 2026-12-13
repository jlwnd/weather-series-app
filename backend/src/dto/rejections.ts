import { z } from "zod";

export const RejectionDto = z.object({
  id: z.number().int(),
  seriesId: z.number().int(),
  sensorId: z.number().int().nullable(),
  value: z.number(),
  reason: z.string(),
  createdAt: z.string(),
});
