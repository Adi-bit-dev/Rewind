"use client";
import { signIn, signOut } from 'next-auth/react';

export const handleSignIn = async (CallbackUrl = "/pages/authPage") => {
    const result = await signIn('google', {
        callbackUrl: CallbackUrl
    });
    console.log("Google auth data: ", result);
};

export const handleSignOut = async (email) => {
    await signOut();
};