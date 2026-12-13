import type { Rejection } from "../types";
import { send } from "./client";

export const getRejections = (token: string) =>
  send<Rejection[]>("GET", "/api/rejections", { token }).then((r) => r ?? []);
