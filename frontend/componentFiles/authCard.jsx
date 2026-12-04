"use client";
import { useState, useEffect } from "react";
import { handleSignIn, isValidEmail, setUserIDInLocalStorage } from "../utils/utility";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import BirthdayBox from "./birthdayBox";
import "../componentStyles/authCardStyles.css";


//  <---------------- IMPORTANT INFORMATION ABOUT MODES ---------------->
// GOOGLE -> UPDATE BIRTH INFO
// MANUAL -> CREATE ACCOUNT AND UPDATE BIRTH INFO

// Handles manual sign-in/sign-up and initiates Google OAuth where required.
export function AuthCard({ mode, setMode, showText }) {
    const [showPw, setShowPw] = useState(false);
    const [show, setShow] = useState(false);
    const [type, setType] = useState("google");
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, showError] = useState(false);
    const [errorText, setErrorText] = useState("");
    const router = useRouter();
    const onSubmit = (e) => {
        e.preventDefault();
    };

    // Controls which secondary text is shown when the birthday box opens.
    useEffect(() => {
        showText(!show);
    }, [show, showText]);
    // Submits manual credentials or opens birthday collection for signup.
    async function handleSubmitClick() {
        setLoading(true);
        if (loading == true) {
            return
        }
        else {
            if (mode == "signup") {
                // user wants to signup
                if (username != "" || email != "" || password != "") {
                    // check if valid email
                    if (isValidEmail(email)) {
                        setShow(true);
                        setType("manual");
                        const data = {
                            username: username,
                            password: password,
                            email: email
                        };
                        setUserData(data);
                    }
                    else {
                        setErrorText("Please enter a valid email")
                        showError(true);
                    }
                    setLoading(false);
                }
                else {
                    setErrorText("Please provide all the vields")
                    showError(true);
                }
            }
            else if (mode == "signin") {
                // user wants to sign in
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/sign-in`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                });
                if (res.ok) {
                    const data = await res.json();
                    localStorage.setItem("RewinduserID", data.userID);
                    localStorage.setItem("birthInfoProvided", "true");
                    setLoading(false);
                    router.push("/pages/chat");
                    return;
                }
                else {
                    if (res.status == 404) {
                        setErrorText("Username or password incorrect");
                        showError(true);
                        return;
                    }
                    else {
                        setLoading(false);
                        alert("An error occurred please try again later.");
                        return;
                    }
                }
            }
        }
    }
    // Checks existing Google accounts and starts sign-in or birthday setup.
    async function handleGoogleAuth() {
        if (email) {
            // when user email exists
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/retreive-user-data`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    type: "isBirthProvided"
                })
            });
            if (res.ok) {
                const data = await res.json();
                const retreivedUserID = data.userID;
                
                if (Object.keys(data.info).length == 0) {
                    // show the birthday box to update the birthInfo
                    setUserIDInLocalStorage(retreivedUserID);
                    setType("google"); // motive is to update info
                    setShow(true);
                    // save the new userID in localStorage
                }
                else {
                    // when user had already provided birth Info
                    setUserIDInLocalStorage(retreivedUserID);
                    router.push("/pages/chat");
                    return;
                }
            }
            else {
                alert("An error occurred. Please try again later");
                return;
            }
        }
        else {
            console.log("User has never logged in");
            // when user has  never logged in
            handleSignIn(); // this reloads the window
        }
    }
    const { status, data: session } = useSession();
    useEffect(() => {
        if (status === "authenticated") {
            if (typeof window !== "undefined") {
                const userID = localStorage.getItem("RewinduserID");
                setEmail(session?.user?.email);
                if (userID) {
                    return;
                }
                else {
                    setShow(true);
                }
            }
            setType("google");
        }
    }, [status]);
    if (show == true) {
        return <BirthdayBox type={type} />
    }
    return (
        <div className="auth-card">
            <div className="tabs" role="tablist">
                <button
                    role="tab"
                    className={`tab ${mode === "signin" ? "active" : ""}`}
                    onClick={() => setMode("signin")}
                >
                    Sign in
                </button>
                <button
                    role="tab"
                    className={`tab ${mode === "signup" ? "active" : ""}`}
                    onClick={() => setMode("signup")}
                >
                    Sign up
                </button>
            </div>

            <form onSubmit={onSubmit}>
                {mode === "signup" && (
                    <div className="field">
                        <div className="field-header"><label htmlFor="email">Email</label></div>
                        <div className="input-wrap">
                            <span className="icon-left">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
                                </svg>
                            </span>
                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                <div className="field">
                    <div className="field-header"><label htmlFor="username">Username</label></div>
                    <div className="input-wrap">
                        <span className="icon-left">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
                            </svg>
                        </span>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                </div>

                <div className="field">
                    <div className="field-header">
                        <label htmlFor="password">Password</label>
                    </div>
                    <div className="input-wrap">
                        <span className="icon-left">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
                            </svg>
                        </span>
                        <input
                            id="password"
                            type={showPw ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="icon-right"
                            onClick={() => setShowPw(v => !v)}
                            aria-label="Toggle password visibility"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                            </svg>
                        </button>
                    </div>
                </div>
                {error && <div className="error-text">{errorText}</div>}
                <button
                    type="submit"
                    className="primary-btn"
                    onClick={() => handleSubmitClick()}
                    style={loading == true ? { backgroundColor: "grey" } : null}
                >
                    {loading == true ? (
                        <div className="button-loader-wrapper">
                            <div className="button-loader"></div>
                        </div>
                    ) : (
                        <>
                            {mode === "signin" ? "Sign in" : "Create account"}
                            <span className="arrow">→</span>
                        </>
                    )}
                </button>
            </form>

            <div className="divider">or</div>

            <button type="button" className="google-btn" onClick={() => handleGoogleAuth()}>
                <svg width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
                    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
                    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.2C29.3 35 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C41.2 35.6 44 30.3 44 24c0-1.2-.1-2.3-.4-3.5z" />
                </svg>
                Continue with Google
            </button>

            <div className="switch-hint">
                {mode === "signin" ? (
                    <>Don't have an account?{" "}
                        <button onClick={() => setMode("signup")}>Sign up here</button>
                    </>
                ) : (
                    <>Already have an account?{" "}
                        <button onClick={() => {
                            setMode("signin");
                            window.scrollTo(0, 0);
                        }}>Sign in here</button>
                    </>
                )}
            </div>
        </div>
    );
}
