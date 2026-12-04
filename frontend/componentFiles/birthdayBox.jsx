"use client"
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import "../componentStyles/birthdayBoxStyles.css";

const days = Array.from({ length: 31 }, (_, i) => i + 1);
const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];
const currentYear = new Date().getFullYear();
const years = Array.from({ length: 120 }, (_, i) => currentYear - i);

// Collects birth-date information and completes manual or Google account setup.
export default function BirthdayBox({type = "google"}) {
    const [day, setDay] = useState("");
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { data: session } = useSession();
    const [username, setUsername] = useState(null);
    const [profilePic, setProfilePic] = useState(null);
    const [email, setEmail] = useState(null);
    const [userID, setUserID] = useState(null);

    // Reads authenticated Google profile data or the stored manual account ID.
    useEffect(()=> {
        setProfilePic(session?.user?.image);
        setUsername(session?.user.name);
        setEmail(session?.user?.email);

        if (typeof window != "undefined"){
            const storedUserID = localStorage.getItem("RewinduserID");
            if (storedUserID) {
                setUserID(storedUserID);
            }
            else {
                router.push("/pages/authPage");
            }
        }
    }, [session]);
    // Creates or completes the account after validating the selected birth date.
    const handleNext = async () => {
        const isvalidYear = new Date().getFullYear() - parseInt(year) > 0;
        if (type == "google") {
            if (day != "" && month != "" && year != "" && isvalidYear && profilePic && email && username) {
                // when everything is valid
                setLoading(true);
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/google-login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: username,
                        profile_pic: profilePic,
                        email: email,
                        day: day,
                        year: year,
                        month: month,
                    })
                });
                if (res.ok) {
                    const data = await res.json();
                    localStorage.setItem("birthInfoProvided", "true");
                    localStorage.setItem("RewinduserID", data.userID);
                    // console.log('Received data from rewind backend: ', data);
                    setLoading(false);
                    router.push("/pages/chat");
                    return
                }
                else {
                    alert("An error occurred please try again later. ");
                    setLoading(false);
                    return;
                }
            }
            else {
                // when it is not valid
                console.log("Not valid");
                return;
            }
        }
        else {
            // when we have to simply update the info and signup
            const userData = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/retreive-user-data`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userID: userID,
                    type: "default"
                })
            });
            if (!userData.ok) {
                alert("An error occurred please try again later");
                return;
            }
            else {
                const retreivedUserData = await userData.json();
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sign-up`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: retreivedUserData.username,
                        password: retreivedUserData.password,
                        email: retreivedUserData.email,
                        day: day,
                        year: year,
                        month: month
                    })
                });
                if (res.ok) {
                    const data = await res.json();
                    console.log("Success");
                    router.push("/pages/chat");
                    localStorage.setItem("RewinduserID", data.userID);
                    return;
                }
                else {
                    alert("An error occurred please try again later");
                    return;
                }
            }
        }
    };
    useEffect(() => {
        const isvalidYear = new Date().getFullYear() - parseInt(year) > 0;
        if (day != "" && month != "" && year != "" && isvalidYear) {
            setEnabled(true);
        }
        else {
            setEnabled(false);
        }
    }, [day, month, year]);
    return (
        <div className="bb-wrapper">
            <div className="bb-card">
                <div className="bb-header">
                    <div className="bb-icon" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                    </div>
                    {/* <button className="bb-close" aria-label="Close">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button> */}
                </div>

                <h2 className="bb-title">When were you born?</h2>
                <p className="bb-subtitle">
                    Your birth date helps us create accurate timelines and meaningful memories.
                </p>

                <div className="bb-grid">
                    <div className="bb-field">
                        <label className="bb-label">Day</label>
                        <select className="bb-select" value={day} onChange={(e) => setDay(e.target.value)}>
                            <option value="">DD</option>
                            {days.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div className="bb-field">
                        <label className="bb-label">Month</label>
                        <select className="bb-select" value={month} onChange={(e) => setMonth(e.target.value)}>
                            <option value="">MM</option>
                            {months.map((m, i) => <option key={m} value={m}>{String(i + 1).padStart(2, "0")} - {m}</option>)}
                        </select>
                    </div>
                    <div className="bb-field">
                        <label className="bb-label">Year</label>
                        <select className="bb-select" value={year} onChange={(e) => setYear(e.target.value)}>
                            <option value="">YYYY</option>
                            {years.map((y) => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                </div>

                <div className="bb-secure">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <span>Your date of birth is private and secure.</span>
                </div>

                <div className="bb-divider" />

                <div className="bb-actions">
                    {loading ? (
                        <div className="loader-wrapper">
                            <div className="loader"></div>
                        </div>
                    ) : (
                        <button className="bb-next" onClick={handleNext} style={enabled == false ? { backgroundColor: "grey" } : null}>
                            Next
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
