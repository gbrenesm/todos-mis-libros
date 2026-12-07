import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    authorized({ auth: session }) {
      return !!session?.user;
    },
    signIn({ profile }) {
      return profile?.login === process.env.GITHUB_ADMIN_USERNAME;
    },
  },
});

export async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return !!session?.user;
}

export async function requireAuth(): Promise<void> {
  const session = await auth();
  if (!session?.user) {
    throw new Error("No autorizado");
  }
}
