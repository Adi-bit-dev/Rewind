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

function isLeapYear(year) {
    return (year % 400 === 0) || (year % 4 === 0 && year % 100 !== 0);
}

export function isValidDate(day, month, year) {
    const daysInMonth = [31, 28, 31, 30, 31, 30,
        31, 31, 30, 31, 30, 31];

    // Check year
    if (year <= 0) return false;

    // Check month
    if (month < 1 || month > 12) return false;

    // Handle leap year
    if (month === 2 && isLeapYear(year)) {
        daysInMonth[1] = 29;
    }

    // Check day
    return day >= 1 && day <= daysInMonth[month - 1];
}