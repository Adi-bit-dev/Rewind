"use client";
import { signIn, signOut } from 'next-auth/react';

export const handleSignIn = async () => {
    await signIn('google', {
        redirect: false
    });
    localStorage.setItem("ShowBirthDayBox", "true");
};

export const handleSignOut = async (email) => {
    await signOut();
};

export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}