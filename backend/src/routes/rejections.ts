import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { requireAdmin } from "../lib/auth.ts";
import { rejectionsService } from "../services/rejections.service.ts";
import { RejectionDto } from "../dto/rejections.ts";
import { ProblemDto } from "../dto/common.ts";

export default async function rejectionsRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.get(
    "/api/rejections",
    {
      onRequest: requireAdmin,
      schema: { response: { 200: z.array(RejectionDto), 401: ProblemDto } },
    },
    async () => rejectionsService.list(),
  );
}
