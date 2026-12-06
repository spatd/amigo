/**
 * Load Prisma only when a server data operation actually needs it. This lets
 * public and demo pages start even before the Prisma client/database is set up.
 */
type TransactionClient = {
  taskCompletion: { findUnique(args: Record<string, unknown>): Promise<{ childId: string; status: string } | null> };
  coinWallet: { upsert(args: Record<string, unknown>): Promise<{ id: string }> };
  coinTransaction: { create(args: Record<string, unknown>): Promise<unknown> };
};
type Client = {
  parentChildRelationship: { findFirst(args: Record<string, unknown>): Promise<unknown> };
  specialistProfile: { findUnique(args: Record<string, unknown>): Promise<{ id: string } | null> };
  specialistChildAccess: { findFirst(args: Record<string, unknown>): Promise<unknown> };
  $transaction<T>(callback: (tx: TransactionClient) => Promise<T>): Promise<T>;
};
const globalForPrisma = globalThis as typeof globalThis & { amigoPrisma?: Client };
let clientPromise: Promise<Client> | undefined;

export async function getPrisma(): Promise<Client> {
  if (globalForPrisma.amigoPrisma) return globalForPrisma.amigoPrisma;
  clientPromise ??= import("@prisma/client").then((module) => {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for database features.");
    const PrismaClient = (module as unknown as { PrismaClient: new () => Client }).PrismaClient;
    const client = new PrismaClient();
    if (process.env.NODE_ENV !== "production") globalForPrisma.amigoPrisma = client;
    return client;
  });
  return clientPromise;
}
