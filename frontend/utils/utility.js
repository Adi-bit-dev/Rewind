"use client";
import { signIn, signOut } from 'next-auth/react';

export const handleSignIn = async () => {
    await signIn('google', {
        redirect: false
    });
    localStorage.setItem("ShowBirthDayBox", "true");
};

export const setUserIDInLocalStorage = (userID) => {
    console.log("Setting userID in localStorage: ", userID);
    localStorage.setItem("RewinduserID", userID);
};

export const handleSignOut = async () => {
    await signOut({
        callbackUrl: "/"
    });
};

export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}