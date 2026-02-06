import { tanstackStartCookies } from "better-auth/tanstack-start";

export const sharedAuthOptions = {
  user: {
    additionalFields: {
      role: {
        type: ["owner", "member"],
        required: false,
        defaultValue: "member",
        input: false,
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    sendResetPassword: async ({
      user,
      url,
    }: {
      user: { email: string };
      url: string;
    }) => {
      // Starter template: log reset URL (configure email in production)
      console.log(`[Password Reset] User: ${user.email}, Reset URL: ${url}`);
    },
  },
  plugins: [
    // Must be last so cookies are set correctly in TanStack Start.
    tanstackStartCookies(),
  ],
};
