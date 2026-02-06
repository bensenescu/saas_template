import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "@/db/drizzle";
import { getRequestAuth } from "@/auth";

async function hasOwner() {
  const owner = await db.query.users.findFirst({
    where: eq(users.role as any, "owner") as any,
    columns: { id: true },
  });

  return { hasOwner: !!owner };
}

async function initializeOwner(email: string, password: string) {
  const existingOwner = await db.query.users.findFirst({
    where: eq(users.role as any, "owner") as any,
    columns: { id: true },
  });

  if (existingOwner) {
    throw new Error("Owner already exists. Registration is closed.");
  }

  const auth = getRequestAuth();

  const result = await auth.api.signUpEmail({
    body: {
      name: email.split("@")[0] || "",
      email,
      password,
    },
  });

  if (!result.user?.id) {
    throw new Error("Failed to create owner account");
  }

  await db
    .update(users)
    .set({ role: "owner" })
    .where(eq(users.id as any, result.user.id) as any);

  return { userId: result.user.id };
}

export const AdminService = {
  hasOwner,
  initializeOwner,
} as const;
