import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "../../../../lib/prisma"; 
import bcrypt from "bcryptjs"; 

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "alex@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) return null; 

        const passwordsMatch = await bcrypt.compare(credentials.password, user.password);
        if (!passwordsMatch) return null;

        // SUCCESS: Include user.xp here so NextAuth has it at initial login!
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          xp: user.xp || 0, 
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: '/login', 
  },
  callbacks: {
    // 1. The JWT Callback: Intercepts login & client-side update() calls
    async jwt({ token, user, trigger, session }) {
      // Handle the initial login allocation
      if (user) {
        token.id = user.id;
        token.xp = user.xp;
      }

      // Handle the runtime frontend update() broadcast
      if (trigger === "update" && session?.user) {
        token.xp = session.user.xp;
      }

      return token;
    },

    // 2. The Session Callback: Maps data from the token down to your components
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.xp = token.xp; // Now the Sidebar and Cards can read it!
      }
      return session;
    }
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };