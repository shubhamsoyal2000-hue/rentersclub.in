import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Query = {
  bind(...values: Array<string | number | ArrayBuffer>): Query;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{results:T[]}>;
  run(): Promise<unknown>;
};
type RentalsDB = { prepare(sql:string):Query; batch(operations:Query[]):Promise<unknown> };

export function rentersDB() {
  try {
    return (getCloudflareContext().env as { RENTALS_DB?:RentalsDB }).RENTALS_DB ?? null;
  } catch {
    return null;
  }
}
