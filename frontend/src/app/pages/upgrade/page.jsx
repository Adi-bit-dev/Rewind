"use client";
import {
    Lock,
    Star,
    Infinity as InfinityIcon,
    MessageCircle,
    Sparkles,
    History,
    FileText,
    Rocket,
    Shield,
    ArrowRight,
    TrendingUp,
    Search,
    PartyPopper,
    ServerCrash
} from "lucide-react";
import { useRouter } from "next/navigation";
import MessageBox from "../../../../componentFiles/messageBox";
import { useState, useEffect } from "react";
import PaypalButton from "../../../../componentFiles/paypal";
import "../../../../pageStyles/upgradePageStyles.css";

const planFeatures = [
    {
        icon: <InfinityIcon />,
        title: "Unlimited timelines",
        text: "Create and manage unlimited timelines.",
    },
    {
        icon: <MessageCircle />,
        title: "350 messages per month",
        text: "Chat more with your past self. 350 messages every month.",
    },
    {
        icon: <Sparkles />,
        title: "Upcoming premium features",
        text: "Get early access to new features as they roll out.",
    },
];

const benefits = [
    {
        icon: <History />,
        title: "Unlimited Timelines",
        text: "Create as many timelines as you want for different parts of your life.",
    },
    {
        icon: <MessageCircle />,
        title: "350 Messages / Month",
        text: "More conversations, deeper insights. 350 messages every month.",
    },
    {
        icon: <Sparkles />,
        title: "Snapshots (Coming Soon)",
        text: "Save moments in time and revisit your past self.",
    },
    {
        icon: <FileText />,
        title: "Summaries (Coming Soon)",
        text: "Get AI-generated summaries of your journey, thoughts, and growth.",
    },
    {
        icon: <Rocket />,
        title: "Early Access",
        text: "Be the first to try new premium features as we release them.",
    },
    {
        icon: <Shield />,
        title: "Priority Support",
        text: "Get faster support whenever you need help.",
    },
];

// Presents premium plan details and manages the PayPal subscription checkout.
export default function UpgradePage() {
    const [userID, setUserID] = useState(null);
    const [show, setShow] = useState(false);
    const router = useRouter();
    const [type, setType] = useState(null);
    const options = {
        "PremiumSuccess": {
            "text": "Thank you for purchasing our premium subscription",
            "label": "Success",
            "icon": <PartyPopper height={35} width={35} />,
            "closeLabel": "Close",
            "confirmLabel": "Finish",
            "onAction": () => router.push("/pages/chat")
        },
        "serverError": {
            "label": "Serer Error",
            "icon": <ServerCrash height={35} width={35} />,
            "text": "An error occurred. Please try again later while we try to fix it or contact support through this email {email}",
            "confirmLabel": "Understood",
            "closeLabel": "Close",
            "onAction": () => setShow(false)
        }
    }
    useEffect(() => {
        if (typeof window != "undefined") {
            const storedUserID = localStorage.getItem("RewinduserID");
            setUserID(storedUserID);
        }
        else {
            return;
        }
    }, []);
    return (
        <>
            <div className="upgrade">
                <header className="upgrade__header">
                    <a href="/" className="upgrade__brand">
                        <span className="upgrade__logo">
                            <img src="https://res.cloudinary.com/dwqx5f9j6/image/upload/v1782652742/logo_eoconf.jpg" alt="H|" />
                        </span>
                        <span className="upgrade__wordmark">REWIND</span>
                    </a>
                    <span className="upgrade__secure">
                        <Lock /> Secure &amp; Private
                    </span>
                </header>

                <section className="upgrade__hero">
                    <span className="upgrade__pill">
                        <Star /> Premium
                    </span>
                    <h1 className="upgrade__title-page">
                        Upgrade your <em>plan</em>
                        <br />
                        Unlock your future self.
                    </h1>
                    <p className="upgrade__subtitle">
                        Go premium to get more messages, unlimited timelines, and early
                        access to powerful upcoming features.
                    </p>
                </section>

                <main className="upgrade__main">
                    <div className="upgrade__card">
                        <h2 className="upgrade__plan-name">Premium Plan</h2>
                        <p className="upgrade__just">Just</p>
                        <div className="upgrade__price">
                            $5.99 <span className="upgrade__price-per">/month</span>
                        </div>
                        <p className="upgrade__cancel">Cancel anytime. No hidden fees.</p>

                        <div className="upgrade__features">
                            {planFeatures.map((f) => (
                                <div className="upgrade__feature" key={f.title}>
                                    <div className="upgrade__feature-icon">{f.icon}</div>
                                    <div>
                                        <h4>{f.title}</h4>
                                        <p>{f.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="upgrade__including">
                            <p className="upgrade__including-label">Including features like:</p>
                            <div className="upgrade__chips">
                                <span className="upgrade__chip">
                                    <Sparkles /> Snapshots
                                </span>
                                <span className="upgrade__chip">
                                    <FileText /> Summaries
                                </span>
                                <span className="upgrade__chip">
                                    <TrendingUp /> Memory Insights
                                </span>
                                <span className="upgrade__chip">
                                    <Search /> Timeline Search
                                </span>
                            </div>
                            <p className="upgrade__andmore">And more...</p>
                        </div>

                        {userID ? (
                            <div style={{ marginTop: "18px" }}>
                                <PaypalButton showMessage={setShow} userID={userID} setOption={setType} />
                            </div>
                        ) : (
                            <button className="upgrade__cta">
                                Upgrade to Premium
                                <ArrowRight className="upgrade__cta-arrow" />
                            </button>
                        )}
                        <p className="upgrade__secure-note">
                            <Lock /> Secure payment
                        </p>
                    </div>

                    <div className="upgrade__benefits">
                        <h3>What you get with Premium</h3>
                        <div className="upgrade__benefit-list">
                            {benefits.map((b) => (
                                <div className="upgrade__benefit" key={b.title}>
                                    <div className="upgrade__benefit-icon">{b.icon}</div>
                                    <div>
                                        <h4>{b.title}</h4>
                                        <p>{b.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>

                <section className="upgrade__banner">
                    <div className="upgrade__banner-inner">
                        <div className="upgrade__banner-left">
                            <div className="upgrade__lock">
                                <Lock />
                            </div>
                            <div>
                                <h4>Your data is yours.</h4>
                                <p>
                                    We never sell your data. Everything is encrypted and stays
                                    private.
                                </p>
                            </div>
                        </div>
                        <div className="upgrade__users">
                            <div className="upgrade__avatars">
                                <span>A</span>
                                <span>B</span>
                                <span>C</span>
                                <span className="upgrade__avatars-count">10K+</span>
                            </div>
                            <div>
                                <h4 style={{ fontFamily: "var(--font-sans)", fontSize: 15 }}>
                                    Join 10,000+ users
                                </h4>
                                <p>who are reflecting, reconnecting, and growing every day.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="upgrade__footer">
                    <div className="upgrade__footer-brand">
                        <span className="upgrade__logo">
                            <img src="https://res.cloudinary.com/dwqx5f9j6/image/upload/v1782652742/logo_eoconf.jpg" alt="H|" />
                        </span>
                        <span>© 2025 Rewind. All rights reserved.</span>
                    </div>
                    <p className="upgrade__footer-note">
                        Rewind — The conversation only time could create.
                    </p>
                </footer>
            </div>
            {show &&
                <MessageBox
                    title={options[type]["label"]}
                    description={options[type]["text"]}
                    icon={options[type]["icon"]}
                    closeLabel={options[type]["closeLabel"]}
                    confirmLabel={options[type]["confirmLabel"]}
                    onConfirm={options[type]["onAction"]}
                    onClose={options[type]["onAction"]}
                />
            }
        </>
    );
}
