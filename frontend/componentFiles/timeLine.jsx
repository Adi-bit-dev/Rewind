"use client";
import { useState } from "react";
import "../componentStyles/timelineStyles.css";

// Creates an age-based past timeline for the authenticated user.
export function TimelineBox({ showTimeline, setTimelines, existingTimelines }) {
    const [age, setAge] = useState("17");
    const [loading, setLoading] = useState(false);
    const [unit, setUnit] = useState("years old");
    const [showError, setShowError] = useState("");
    const [errorText, setErrorText] = useState(false);
    const currDate = new Date().getFullYear();
    const existingAgesArray = existingTimelines.map((obj)=>{
        return currDate - obj.year
    });

    // Validates the selected age and creates it as a new backend timeline.
    const handleCreate = async () => {
        const year = new Date().getFullYear() - Number(age);
        const userID = localStorage.getItem("RewinduserID");
        if (Number(age) <= 5) {
            setErrorText("Please enter an age above than 5.");
            setShowError(true);
            return;
        }
        if (existingAgesArray.includes(Number(age))){
            setErrorText("The entered age already exists");
            setShowError(true);
            return;
        }
        if (userID && year != 0 && loading == false) {
            setLoading(true);
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/new-timeline`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userID: userID,
                    year: year
                })
            });
            if (res.ok) {
                const data = await res.json();
                setTimelines(prev => [data.timeline, ...prev]);
                showTimeline(false);
                setLoading(false);
                return;
            }
            else {
                if (res.status == 400) {
                    setLoading(false);
                    setErrorText("Data not ptovided");
                    setShowError(true);
                    return;
                }
                else if (res.status == 404) {
                    setLoading(false);
                    setErrorText("user not found for the give userID");
                    setShowError(true);
                    return;
                }
                else {
                    setLoading(false);
                    setErrorText("An error occurred please try again later.");
                    setShowError(true);
                    return;
                }
            }
        }
        else {
            alert("userID not found");
            showTimeline(false);
            return;
        }
    };

    const handleCancel = () => {
        showTimeline(false);
    };

    return (
        <div className="tb-wrapper">
            <div className="tb-card">
                <button className="tb-close" aria-label="Close" onClick={handleCancel}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                <div className="tb-logo" aria-hidden>
                    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                        <rect x="10" y="6" width="4" height="44" rx="1" fill="#111" />
                        <rect x="42" y="6" width="4" height="44" rx="1" fill="#111" />
                        <rect x="26" y="14" width="4" height="28" rx="1" fill="#111" />
                        <rect x="24" y="24" width="8" height="8" transform="rotate(45 28 28)" fill="#111" />
                    </svg>
                </div>

                <h1 className="tb-title">New Timeline</h1>
                <p className="tb-subtitle">
                    Choose the age of your past self you want to communicate with.
                </p>

                <div className="tb-field">
                    <label className="tb-label" htmlFor="tb-age">Your age</label>
                    <div className="tb-input-row">
                        <input
                            id="tb-age"
                            className="tb-age-input"
                            type="number"
                            min={1}
                            max={120}
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                        />
                        <select
                            className="tb-select"
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            aria-label="Age unit"
                            disabled={true}
                        >
                            <option>years old</option>
                            <option>months old</option>
                        </select>
                    </div>
                </div>
                {showError && (
                    <div style={{
                        marginBottom: "10px",
                        textAlign: "left",
                        paddingLeft: "7.5px",
                        color: "red",
                        fontFamily: "cursive",
                        fontSize: "15px"
                    }}>{errorText}</div>
                )}
                <div className="tb-actions">
                    <button className="tb-btn tb-cancel" onClick={handleCancel}>Cancel</button>
                    <button className="tb-btn tb-create" onClick={handleCreate}>
                        {loading ? (
                            <div className="loader"></div>
                        ) : (
                            <span>Create</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
