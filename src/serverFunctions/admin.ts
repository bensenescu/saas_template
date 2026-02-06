import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { AdminService } from "@/server/services/AdminService";
import { dbMiddleware } from "@/middleware/db";

export const hasOwner = createServerFn()
  .middleware([dbMiddleware])
  .handler(async () => {
    return AdminService.hasOwner();
  });

const initializeOwnerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const initializeOwner = createServerFn()
  .middleware([dbMiddleware])
  .inputValidator((data: unknown) => initializeOwnerSchema.parse(data))
  .handler(async ({ data }) => {
    return AdminService.initializeOwner(data.email, data.password);
  });
