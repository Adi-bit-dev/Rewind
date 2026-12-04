import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

// Shared NextAuth configuration for Google OAuth and session signing.
export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
            clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECERET,
        }),
    ],
    secret: process.env.NEXT_PUBLIC_NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };