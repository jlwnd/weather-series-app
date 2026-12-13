import { desc } from "drizzle-orm";
import { db } from "../db/client.ts";
import { rejections, type Rejection } from "../db/schema.ts";

const LIMIT = 50;

export const rejectionsRepository = {
  findLatest: (): Promise<Rejection[]> =>
    db.select().from(rejections).orderBy(desc(rejections.id)).limit(LIMIT),

  insert: (values: {
    seriesId: number;
    sensorId: number;
    value: number;
    reason: string;
  }): Promise<void> =>
    db
      .insert(rejections)
      .values(values)
      .then(() => undefined),
};
