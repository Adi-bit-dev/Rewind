"use client";
import { signIn, signOut } from 'next-auth/react';

// Starts Google sign-in and marks that birthday setup should follow authentication.
export const handleSignIn = async () => {
    await signIn('google', {
        redirect: false
    });
    localStorage.setItem("ShowBirthDayBox", "true");
};

// Stores Rewind's MongoDB user ID for browser-side route and API usage.
export const setUserIDInLocalStorage = (userID) => {
    console.log("Setting userID in localStorage: ", userID);
    localStorage.setItem("RewinduserID", userID);
};

// Ends the NextAuth session and redirects the browser to the landing page.
export const handleSignOut = async () => {
    await signOut({
        callbackUrl: "/"
    });
};

// Performs basic email-format validation before account submission.
export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}