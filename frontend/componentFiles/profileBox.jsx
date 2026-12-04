"use client";
import { useState, useRef } from "react";
import "../componentStyles/profileBoxStyles.css";

const EXPORT_PROMPT =
    "Please provide a comprehensive summary of our conversations, including key topics, personal details about me, my goals, habits, preferences, and any other relevant information you've learned about me.";

// Displays editable profile, birthday, and account-context fields.
export function ProfileBox({ showProfile, userID, UserprofilePic, Userusername, aboutUser, DOB }) {
    const monthNumber = new Date(`${DOB.month} 1, 2000`).getMonth() + 1;
    const formattedDOB = `${DOB.year}-${String(monthNumber).padStart(2, "0")}-${String(DOB.day).padStart(2, "0")}`;

    const [username, setUsername] = useState(Userusername);
    const [about, setAbout] = useState(aboutUser);
    const [birthday, setBirthday] = useState(formattedDOB);
    const [profilePic, setProfilePic] = useState(UserprofilePic);
    const [pasted, setPasted] = useState("");
    const inputRef = useRef(null);

    // Copies a prompt that helps users export context from another AI service.
    const handleCopy = () => {
        navigator.clipboard?.writeText(EXPORT_PROMPT);
    };

    // Sends edited profile and birth-date fields to the backend.
    const handleUpdateClick = async () => {
        const separatedArray = birthday.split("-")
        const year = separatedArray[0];
        const month = separatedArray[1];
        const day = separatedArray[2];

        if (userID != null || userID != undefined || userID != ""){
            const payload = {
                "username": username,
                "about": about,
                "DOB": {
                    "month": month,
                    "year": year,
                    "day": day
                },
                "userPast": pasted,
                "profilePic": profilePic
            }
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/update-user-info`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userID: userID,
                    field: "profile",
                    payload: payload
                })
            });
            if (res.ok){
                showProfile(false);
                console.log("Success");
            }
            else{
                alert("An error occurred. Please try again later");
                showProfile(false);
                return;
            }
        }
        else{
            console.log("userID not found");
            return;
        }
    };

    const handleClose = () => {
        showProfile(false);
    };

    // Creates a local preview URL for a newly selected profile image.
    const handleImageChange = (e) => {
        const file = e.target.files[0]; // for cloudinary upload
        if (!file) return;

        const url = URL.createObjectURL(file);
        // console.log(url); // Blob URL for previewing the image
        setProfilePic(url);
        // If you want the actual File object:
        // console.log(file);
    };

    return (
        <div className="pb-wrapper">
            <div className="pb-card">
                <button className="pb-close" onClick={handleClose} aria-label="Close">
                    ✕
                </button>

                <div className="pb-header">
                    <svg className="pb-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
                    </svg>
                    <div>
                        <h2 className="pb-title">Your Profile</h2>
                        <p className="pb-subtitle">Manage your personal information and preferences.</p>
                    </div>
                </div>

                <div className="pb-top">
                    <div className="pb-avatar-wrap">
                        <div className="pb-avatar-placeholder" style={{ position: "relative", cursor: "pointer" }}>
                            <input
                                type="file"
                                ref={inputRef}
                                accept="image/*"
                                onChange={handleImageChange}
                                style={{
                                    inset: 0,
                                    opacity: 0,
                                    cursor: "pointer",
                                    position: "absolute"
                                }}
                            />
                            <img
                                src={profilePic}
                                alt="P"
                                style={{
                                    height: "inherit",
                                    width: "inherit",
                                    borderRadius: "inherit"
                                }}
                            />
                        </div>
                        <button className="pb-avatar-edit" aria-label="Change avatar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                        </button>
                    </div>

                    <div className="pb-fields">
                        <div>
                            <label className="pb-label">Username</label>
                            <input
                                className="pb-input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="pb-label">About You</label>
                            <div className="pb-textarea-wrap">
                                <textarea
                                    className="pb-textarea"
                                    maxLength={160}
                                    value={about}
                                    onChange={(e) => setAbout(e.target.value)}
                                />
                                <span className="pb-count">{about?.length || 0} / 160</span>
                            </div>
                        </div>

                        <div>
                            <label className="pb-label">Birthday</label>
                            <div className="pb-date-wrap">
                                <svg className="pb-date-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <input
                                    type="date"
                                    className="pb-date"
                                    value={birthday}
                                    onChange={(e) => setBirthday(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <hr className="pb-divider" />

                <div className="pb-import-header">
                    <svg className="pb-import-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 16.58A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-13.66 7.32" />
                        <polyline points="16 16 12 12 8 16" />
                        <line x1="12" y1="12" x2="12" y2="21" />
                    </svg>
                    <div>
                        <h3 className="pb-title" style={{ fontSize: 18 }}>
                            Import Your Data from Other AI Chat Apps
                        </h3>
                        <p className="pb-subtitle">
                            Bring in your past conversations to make your past self even more accurate.
                        </p>
                    </div>
                </div>

                <div className="pb-step">1. Copy the prompt below and use it in your other AI chat app</div>
                <div className="pb-prompt-box">
                    <div className="pb-prompt-text">{EXPORT_PROMPT}</div>
                    <button className="pb-copy" onClick={handleCopy}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        Copy
                    </button>
                </div>

                <div className="pb-step">2. Paste the exported data below</div>
                <div className="pb-paste-wrap">
                    <textarea
                        className="pb-paste"
                        placeholder="Paste the exported data here..."
                        maxLength={10000}
                        value={pasted}
                        onChange={(e) => setPasted(e.target.value)}
                    />
                    <span className="pb-count" style={{ bottom: 10 }}>
                        {pasted.length} / 10000
                    </span>
                </div>

                <div className="pb-footer">
                    <div className="pb-secure">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Your data is private and secure. It will only be used to enhance your experience.
                    </div>
                    <button className="pb-import-btn" onClick={() => handleUpdateClick()}>
                        Update Data
                    </button>
                </div>
            </div>
        </div>
    );
}
