import { getPrisma } from "@/lib/db/prisma";

/** The only balance-changing boundary. Call only after server-side authorization and domain validation. */
export async function recordCoinAward(input: {
  childId: string;
  completionId: string;
  amount: number;
  reason: string;
}) {
  if (!Number.isInteger(input.amount) || input.amount <= 0) throw new Error("Coin awards must be positive integers.");
  if (!input.reason.trim()) throw new Error("A transaction reason is required.");

  const prisma = await getPrisma();
  return prisma.$transaction(async (tx) => {
    const completion = await tx.taskCompletion.findUnique({
      where: { id: input.completionId },
      select: { childId: true, status: true },
    });
    if (!completion || completion.childId !== input.childId || completion.status !== "APPROVED") {
      throw new Error("Coins can only be awarded for an approved completion belonging to this child.");
    }
    const wallet = await tx.coinWallet.upsert({
      where: { childId: input.childId },
      create: { childId: input.childId },
      update: {},
    });
    return tx.coinTransaction.create({
      data: {
        walletId: wallet.id,
        kind: "EARNED",
        amount: input.amount,
        reason: input.reason.trim(),
        completionId: input.completionId,
      },
    });
  });
}
