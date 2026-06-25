"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
const triggerPaths = [
    "https://rewindfrontend.vercel.app",
    "https://rewindfrontend.vercel.app/",
    "http://localhost:3000",
    "http://localhost:3000/",
    "localhost:3000",
    "/"
]
const Boot = () => {
    const pathName = usePathname();
    const router = useRouter();
    useEffect(() => {
        if (typeof window != "undefined") {
            const userID = localStorage.getItem("userID");
            const birthInfoProvided = localStorage.getItem("birthInfoProvided");
            if (userID && birthInfoProvided) {
                // when user is fully logged in
                const Homepage = triggerPaths.includes(pathName);
                if (Homepage) {
                    router.push("/pages/chat");
                    return;
                }
                else {
                    return;
                }
            }
            else {
                localStorage.removeItem("birthInfoProvided");
            }
        }
        else {
            return;
        }
    }, []);
    return null; // return no UI
}

export default Boot
