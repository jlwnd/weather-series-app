import type { z } from "zod";
import { rejectionsRepository } from "../repositories/rejections.repository.ts";
import type { RejectionDto } from "../dto/rejections.ts";

type RejectionPublic = z.infer<typeof RejectionDto>;

export const rejectionsService = {
  list: (): Promise<RejectionPublic[]> =>
    rejectionsRepository.findLatest().then((rows) =>
      rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
    ),
};
