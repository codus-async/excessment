import { eq } from "drizzle-orm";
import { db } from "../../db";
import { passwordResetTokens, users, type NewUser } from "../../db/schema";

export const authRepository = {
  findByEmail(email: string) {
    return db.query.users.findFirst({
      where: eq(users.email, email),
    });
  },

  findById(id: string) {
    return db.query.users.findFirst({
      where: eq(users.id, id),
    });
  },

  async create(data: NewUser) {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  },

  async createPasswordResetToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await db.transaction(async (tx) => {
      // Only the most recent reset link stays active for an account.
      await tx
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.userId, data.userId));
      await tx.insert(passwordResetTokens).values(data);
    });
  },

  findPasswordResetToken(tokenHash: string) {
    return db.query.passwordResetTokens.findFirst({
      where: eq(passwordResetTokens.tokenHash, tokenHash),
    });
  },

  async deletePasswordResetToken(id: string) {
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.id, id));
  },

  async deletePasswordResetTokenByHash(tokenHash: string) {
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash));
  },

  async consumePasswordResetToken(input: {
    tokenId: string;
    userId: string;
    passwordHash: string;
    changedAt: Date;
  }): Promise<boolean> {
    return db.transaction(async (tx) => {
      const consumed = await tx
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.id, input.tokenId))
        .returning({ id: passwordResetTokens.id });

      if (consumed.length === 0) {
        return false;
      }

      await tx
        .update(users)
        .set({
          passwordHash: input.passwordHash,
          passwordChangedAt: input.changedAt,
          updatedAt: new Date(),
        })
        .where(eq(users.id, input.userId));

      await tx
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.userId, input.userId));

      return true;
    });
  },
};
