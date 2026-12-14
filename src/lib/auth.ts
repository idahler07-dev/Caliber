import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { verifyEmailOtp } from "@/server/otp";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role?: string;
    } & DefaultSession["user"];
  }
}

class OtpAuthError extends CredentialsSignin {
  constructor(code: "invalid" | "expired" | "rate_limited") {
    super();
    this.code = code;
  }
}

export const isGoogleAuthEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

export const isDemoAuthEnabled =
  process.env.DEMO_MODE === "true" && process.env.VERCEL_ENV !== "production";

const providers: Provider[] = [
  Credentials({
    id: "email",
    name: "Email code",
    credentials: {
      email: { label: "Email", type: "email" },
      code: { label: "6-digit code", type: "text" },
    },
    async authorize(credentials) {
      const email = typeof credentials?.email === "string" ? credentials.email : "";
      const code = typeof credentials?.code === "string" ? credentials.code : "";
      const result = await verifyEmailOtp({ email, code });
      if (!result.ok) {
        throw new OtpAuthError(result.reason);
      }
      return result.user;
    },
  }),
];

if (isGoogleAuthEnabled) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

if (isDemoAuthEnabled) {
  providers.push(
    Credentials({
      id: "demo",
      name: "Demo student",
      credentials: {
        email: { label: "Demo email", type: "email" },
      },
      async authorize(credentials) {
        const rawEmail =
          typeof credentials?.email === "string" && credentials.email.trim()
            ? credentials.email.trim().toLowerCase()
            : "demo@caliber.example";

        const user = await prisma.user.upsert({
          where: { email: rawEmail },
          update: { emailVerified: new Date() },
          create: {
            email: rawEmail,
            name: "Alex Morgan",
            emailVerified: new Date(),
            timeZone: "UTC",
          },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
          },
        });

        return user;
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma as unknown as Parameters<typeof PrismaAdapter>[0]),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  trustHost: true,
  pages: {
    signIn: "/sign-in",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        const role = (user as { role?: string }).role;
        if (role) token.role = role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role =
          typeof token.role === "string" ? token.role : "STUDENT";
      }
      return session;
    },
  },
});
