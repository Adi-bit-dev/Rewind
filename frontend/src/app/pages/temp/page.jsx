"use client";
import { useState } from "react";
import {
    Plus,
    Clock,
    HelpCircle,
    X,
    AlertTriangle,
    Sparkles,
    Settings,
    Lock,
    Send,
    CheckCheck,
    Menu,
    Rewind,
} from "lucide-react";
import "../../../../pageStyles/tempPage.css";

// Renders a static temporary-session chat prototype.
export default function TempChatPage() {
    const [open, setOpen] = useState(false);
    const [banner, setBanner] = useState(true);

    return (
        <div className="tchat">
            <aside className={`tchat__side ${open ? "tchat__side--open" : ""}`}>
                <div className="tchat__brand">
                    <span className="tchat__brand-mark">
                        <Rewind size={22} fill="currentColor" />
                    </span>
                    <span className="tchat__brand-name">Rewind</span>
                </div>

                <button className="tchat__newchat" type="button">
                    <Plus size={18} /> New Timeline
                </button>

                <div className="tchat__daylabel">Today</div>

                <div className="tchat__threads">
                    <button className="tchat__thread tchat__thread--active" type="button">
                        <span className="tchat__avatar" aria-hidden="true">14</span>
                        <span>
                            <span className="tchat__thread-title">
                                Chat with my past self (Age 14)
                            </span>
                        </span>
                    </button>
                </div>

                <div className="tchat__note">
                    <Sparkles size={18} />
                    <div>
                        <p className="tchat__note-title">This is a temporary session</p>
                        <p className="tchat__note-text">
                            Your conversations are only stored for the duration of this
                            session. They will be deleted when you leave or close this page.
                        </p>
                    </div>
                </div>

                <button className="tchat__settings" type="button">
                    <Settings size={18} /> Settings
                </button>
            </aside>

            <div
                className={`tchat__backdrop ${open ? "tchat__backdrop--show" : ""}`}
                onClick={() => setOpen(false)}
            />

            <main className="tchat__main">
                <header className="tchat__topbar">
                    <button
                        className="tchat__menu"
                        type="button"
                        aria-label="Open menu"
                        onClick={() => setOpen(true)}
                    >
                        <Menu size={18} />
                    </button>
                    <span className="tchat__spacer" />
                    <button className="tchat__pill" type="button">
                        <Clock size={17} /> Temporary Session
                    </button>
                    <button className="tchat__icon-btn" type="button" aria-label="Help">
                        <HelpCircle size={19} />
                    </button>
                </header>

                <div className="tchat__scroll">
                    {banner && (
                        <div className="tchat__banner">
                            <AlertTriangle size={30} />
                            <div style={{ flex: 1 }}>
                                <p className="tchat__banner-title">This is a temporary session.</p>
                                <p className="tchat__banner-text">
                                    {"Your conversation is only stored for the duration of this session.\nIt will be permanently deleted when you leave or close this page."}
                                </p>
                            </div>
                            <button
                                className="tchat__banner-close"
                                type="button"
                                aria-label="Dismiss"
                                onClick={() => setBanner(false)}
                            >
                                <X size={22} />
                            </button>
                        </div>
                    )}

                    <div className="tchat__divider">Today</div>

                    <div className="tchat__msg tchat__msg--me">
                        <div className="tchat__bubble">Hey, how are you doing?</div>
                        <div className="tchat__meta">
                            10:42 AM <CheckCheck size={15} />
                        </div>
                    </div>

                    <div className="tchat__msg tchat__msg--them">
                        <div className="tchat__msg-row">
                            <span className="tchat__avatar tchat__avatar--lg" aria-hidden="true">14</span>
                            <div className="tchat__bubble">
                                <div className="tchat__bubble-name">Your past self (Age 14)</div>
                                {"Pretty good! Just finished coding\na project I've been working on.\nI can't stop thinking about how\ncool it would be to build something\nbig in the future. 😄"}
                            </div>
                        </div>
                        <div className="tchat__meta">10:43 AM</div>
                    </div>
                </div>

                <div className="tchat__composer-wrap">
                    <form
                        className="tchat__composer"
                        onSubmit={(e) => e.preventDefault()}
                    >
                        <input type="text" placeholder="Type your message..." />
                        <button className="tchat__send" type="submit" aria-label="Send">
                            <Send size={19} />
                        </button>
                    </form>
                    <div className="tchat__foot">
                        <Lock size={14} /> This session will end and be deleted when you
                        leave this page.
                    </div>
                </div>
            </main>
        </div>
    );
}
