"use client"
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
    SquarePen,
    Plus,
    MessageSquare,
    User,
    Clock,
    Sparkles,
    ChevronDown,
    History,
    ArrowRight,
    Menu,
    X,
    Power,
    CircleAlert,
    ServerCrash,
    Infinity,
    BadgeQuestionMarkIcon
} from "lucide-react";
import "../../../../componentStyles/landingPage.css";
import "../../../../componentStyles/chatPages.css"
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { TimelineBox } from "../../../../componentFiles/timeLine";
import { ProfileBox } from "../../../../componentFiles/profileBox";
import { handleSignOut } from "../../../../utils/utility";
import TypingIndicator from "../../../../componentFiles/typingIndicator";
import MessageBox from "../../../../componentFiles/messageBox";

const navItems = [
    { icon: MessageSquare, label: "Chat", active: true },
    { icon: User, label: "Profile" },
    // { icon: BadgeQuestionMarkIcon, label: "Contact Support" },
    // { icon: BarChart3, label: "Insights" },
    // { icon: Settings, label: "Settings" },
];

const now = new Date();
const currYear = now.getFullYear();
const currMonth = now.getMonth() + 1;
const currDay = now.getDate();

// Main authenticated chat experience for timelines, profile, and past-self messages.
export default function ChatPage() {
    const [open, setOpen] = useState(false);
    const [username, setUsername] = useState(null);
    const [plan, setPlan] = useState("basic");
    const [profilePic, setProfilePic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timelines, setTimeLines] = useState([]);
    const [messages, setMessages] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);
    const [isCurrentSelf, setCurrentSelf] = useState(true);
    const [userID, setUserID] = useState(null);
    const [about, setAbout] = useState(null);
    const [bday, setBday] = useState(null);

    const { data: session } = useSession();
    const router = useRouter();
    const [showMoreInfo, setShowMoreInfo] = useState(false);
    const [showTimelineBox, setShowTimelineBox] = useState(false);
    const [userText, setUserText] = useState("");
    const [validInput, setValidInput] = useState(false);
    const [messageLoading, setMessageLoading] = useState(false);

    const [exclusionArray, setExclusionArray] = useState([]);
    const [selectedTimeline, setSelectedTimeLine] = useState(currYear);
    const [showProfileBox, setShowProfileBox] = useState(false);
    const [docCount, setDocCount] = useState(null);

    const [showMessage, setShowMessage] = useState(false);
    const [Message, setMessage] = useState(null);
    const bottomRef = useRef(null);
    const shouldScrollToBottom = useRef(false);
    const [firstLoad, setFirstLoad] = useState(true);

    // Scrolls to the newest message after loading or sending chat content.
    useEffect(() => {
        if (shouldScrollToBottom.current == true || firstLoad == true) {
            // references the chat component/section body
            bottomRef.current?.scrollIntoView({
                behavior: "smooth",
            });
            setFirstLoad(false);
            shouldScrollToBottom.current = false;
        }
        else { return; }
    }, [messages]);
    const messageData = {
        "limitExceeded": {
            "text": "Your have exceeded the usage limit (150 messages/ Month) for this month. Please try again on the next month or upgrade to a premium plan",
            "icon": <CircleAlert height={35} width={35} />,
            "label": "Limit Exceeded",
            "confirmLabel": "Upgrade To Premium",
            "closeLabel": "Close",
            "onConfirm": () => router.push("/pages/upgrade"),
            "onClose": () => setShowMessage(false)
        },
        "serverError": {
            "label": "Serer Error",
            "icon": <ServerCrash height={35} width={35} />,
            "text": "An error occurred. Please try again later while we try to fix it",
            "confirmLabel": "Understood",
            "closeLabel": "Close",
            "onConfirm": () => setShowMessage(false),
            "onClose": () => setShowMessage(false)
        }
    }
    const [allowed, setAllowed] = useState(true);
    useEffect(() => {
        if (typeof window != "undefined") {
            // when we user has not logged in with google
            const storedUserID = localStorage.getItem("RewinduserID");
            setUserID(storedUserID);

            // Loads profile fields, plan status, timelines, and birth data.
            async function getUserData() {
                const userID = localStorage.getItem("RewinduserID");
                if (!userID) {
                    router.push("/pages/authPage");
                    return;
                }
                else {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/retreive-user-data`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            userID: userID,
                            type: "default"
                        })
                    });
                    if (res.ok) {
                        const data = await res.json();
                        // console.log("Retreived data from rewind: ", data);
                        setProfilePic(data.profilePic || null);
                        setUsername(data.username || "");
                        setPlan(data.plan);
                        if (data.plan == "basic" && data.docCount >= data.limit) {
                            setAllowed(false);
                            setPlan("basic");
                        }
                        setTimeLines(data.timelines);
                        setAbout(data.about);
                        setDocCount(data.docCount);
                        if (data.DOB) {
                            const birthDayObj = {
                                month: data.DOB.Month,
                                year: data.DOB.Year,
                                day: data.DOB.Day
                            };
                            setBday(birthDayObj);
                        }
                        if (data.timelines?.length > 0) {
                            setSelectedTimeLine(data.timelines[0].year);
                        }
                    }
                    setLoading(false);
                }
            }
            getUserData(); // call the function
        }
    }, [session]);
    // this useEffect fetches intial chats
    useEffect(() => {
        // worker chat fetch code
        if (!userID) {
            console.log("No userID found");
            return;
        }
        const data = {
            year: selectedTimeline,
            userID: userID,
            isfirstBoot: true,
            exclusionArray: exclusionArray,
            text: ""
        }

        // Retrieves the initial page of chat pairs for the selected timeline.
        async function fetchInitialChat() {
            setChatLoading(true);
            setMessage([]);
            // console.log("Data being sent to chat endpoint: ", data);
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                const data = await res.json();
                const finalMsgArray = [];
                // console.log("Retreived data: ", data.data);
                data.data.map((obj) => {
                    const user = obj.user;
                    const system = obj.system;
                    finalMsgArray.push(user);
                    finalMsgArray.push(system);
                })
                setMessages(finalMsgArray);
                // console.log(data.data);
                setExclusionArray(data.data.map((obj) => {
                    if (obj.user.role == "user") {
                        return obj.user._id;
                    }
                    else {
                        return null;
                    }
                }))
                // console.log("Retreived data from chat endpoint: ", data);
            }
            else {
                console.log("An error occurred");
            }
            setChatLoading(false);
        }
        fetchInitialChat(); // invoke the function
    }, [selectedTimeline, userID]);
    // Sends the composed message and appends the generated response to state.
    async function handleMessageSendClick() {
        if (!userID || userText == "" || messageLoading == true) {
            return;
        }
        const data = {
            text: userText,
            isfirstBoot: false,
            userID: userID,
            year: selectedTimeline
        }
        setUserText("");
        setMessageLoading(true);
        const dataUser = {
            role: "user",
            text: userText
        }
        setMessages(prev => [...prev, dataUser]);
        shouldScrollToBottom.current = true;
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            const data = await res.json();
            const dataToStore = {
                role: "system",
                text: data.text
            }
            setMessages(prev => [...prev, dataToStore]);
            setDocCount(docCount + 1);
            // console.log(data);
        }
        else {
            if (res.status == 403) {
                setMessage(messageData["limitExceeded"]);
                setShowMessage(true);
                return;
            }
            else {
                setMessage(messageData["serverError"]);
                setShowMessage(true);
                return;
            }
        }
        setMessageLoading(false);
    }
    useEffect(() => {
        if (userText != "") {
            setValidInput(true);
        }
        else {
            setValidInput(false);
        }
    }, [userText]);

    // Signs the user out and lets NextAuth return them to the landing page.
    function handleLogoutClick() {
        setShowMoreInfo(false);
        handleSignOut(); // this reloads the page
    }
    // this useEffect will fetch more chats as user scrolls up
    const [extraChatsLoading, setExtraChatsLoading] = useState(false);
    const chatBodyRef = useRef(null);
    useEffect(() => {
        async function fetchMoreChats() {
            if (extraChatsLoading == true || selectedTimeline == null || userID == null) {
                return;
            }
            else {
                setExtraChatsLoading(true);
                const data = {
                    year: selectedTimeline,
                    userID: userID,
                    isfirstBoot: true,
                    exclusionArray: exclusionArray
                };
                // console.log("Fetching more chats with data: ", data);
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                });
                if (res.ok) {
                    const data = await res.json();
                    shouldScrollToBottom.current = false;
                    // console.log("Received older chats data: ", data);
                    const finalMsgArray = [];
                    data.data.map((obj) => {
                        const user = obj.user;
                        const system = obj.system;
                        finalMsgArray.push(user);
                        finalMsgArray.push(system);
                    })
                    setMessages((prev) => [...prev, ...finalMsgArray]);
                    setExclusionArray((prev) => [...prev, ...data.data.map((obj) => {
                        if (obj.user.role == "user") {
                            return obj.user._id;
                        }
                        else {
                            return null;
                        }
                    })]);
                }
                setExtraChatsLoading(false);
            }
        };
        const element = chatBodyRef.current;
        const handleScroll = () => {
            // console.log(element.scrollTop);
            const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 5;
            if (isAtBottom && messages.length > 0 && extraChatsLoading == false) {
                // console.log("Reached bottom, fetching more chats");
                fetchMoreChats();
            }
        };
        element?.addEventListener("scroll", handleScroll);
        return () => {
            element?.removeEventListener("scroll", handleScroll);
        };
    }, [messages]);
    if (loading == true || chatLoading == true) {
        return (
            <div
                className="button-loader-wrapper"
                style={{ backgroundColor: "transparent" }}
            >
                <div className="button-loader"></div>
            </div>
        )
    }
    else {
        return (
            <>
                <div className="chatpage">
                    <aside
                        className={`chatpage__sidebar ${open ? "chatpage__sidebar--open" : ""}`}
                    >
                        <div className="sidebar__brand">
                            <div className="sidebar__brand-left">
                                <div className="sidebar__logo">
                                    <img src="/bg_none_logo.png" alt="R" />
                                </div>
                                <div>
                                    <div className="sidebar__brand-name">Rewind</div>
                                    <div className="sidebar__brand-tag">Talk to your past.</div>
                                </div>
                            </div>
                            <button
                                className="sidebar__edit"
                                aria-label="Close menu"
                                onClick={() => setOpen(false)}
                            >
                                {open ? <X size={16} /> : <SquarePen size={15} />}
                            </button>
                        </div>

                        <button className="sidebar__newchat" onClick={() => {
                            setOpen(false);
                            setShowTimelineBox(true);
                        }}>
                            New Timeline <Plus size={16} />
                        </button>

                        <nav className="sidebar__nav">
                            {navItems.map((it) => (
                                <button
                                    key={it.label}
                                    className={`sidebar__nav-item ${it.active ? "sidebar__nav-item--active" : ""}`}
                                    onClick={(e) => {
                                        if (e.currentTarget.textContent == "Profile") {
                                            setOpen(false);
                                            setShowProfileBox(true);
                                        }
                                    }}
                                >
                                    <it.icon size={16} />
                                    {it.label}
                                </button>
                            ))}
                        </nav>

                        <div className="sidebar__section-title">Your Selves</div>
                        <div className="sidebar__selves">
                            {timelines.length > 0 && timelines.map((s, index) => (
                                <div
                                    key={index}
                                    className={`selves__item ${s.year == selectedTimeline ? "selves__item--active" : ""}`}
                                    onClick={() => {
                                        setOpen(false);
                                        setSelectedTimeLine(s.year);
                                        setCurrentSelf(currYear == s.year);
                                        setExclusionArray([]);
                                    }}
                                >
                                    <span className="selves__dot" />
                                    <span className="selves__label">
                                        <Clock size={14} />
                                        {currYear - s.year == 0 ? "Current Self" : `${currYear - s.year} y/o self`}
                                    </span>
                                    <span className="selves__date">
                                        {s.date.day}/{s.date.month}/{s.year}
                                    </span>
                                </div>
                            ))}
                            {timelines.length > 5 && (
                                <button className="sidebar__viewall">View All</button>
                            )}
                        </div>

                        {loading == false && plan == "basic" && (
                            <div className="sidebar__upgrade" onClick={() => router.push("/pages/upgrade")}>
                                <div className="upgrade__head">
                                    <Sparkles size={16} />
                                    <div>
                                        <div className="upgrade__title">Unlock Full Experience</div>
                                        <p className="upgrade__desc">
                                            Save unlimited memories, chat with past selves, and more.
                                        </p>
                                    </div>
                                </div>
                                <button className="upgrade__btn">Upgrade to Premium</button>
                            </div>
                        )}

                        <div className="sidebar__user" style={{ position: "relative" }}>
                            <div className="user__avatar">
                                {profilePic != null ? (
                                    <img src={profilePic} onError={()=> {
                                        console.log("Error loading profile pic, setting to null");
                                        setProfilePic(null);
                                    }} alt="I" />
                                ) : (
                                    <span>{username?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            {showMoreInfo && (
                                <div className="more-info-box" onClick={() => handleLogoutClick()}>
                                    <div className="msg-count">
                                        <span>{docCount}</span>
                                        <span>/</span>
                                        <samp>{plan == "basic" ? 150 : <Infinity height={20} width={20} />}</samp>
                                    </div>
                                    <div className="logout">
                                        <Power height={25} width={25} />
                                        <span>Logout</span>
                                    </div>
                                </div>
                            )}
                            <div className="user__info" onClick={() => setShowMoreInfo(!showMoreInfo)}>
                                <div className="user__name">{username}</div>
                                <div className="user__plan">{plan.charAt(0).toUpperCase() + plan.slice(1).toLowerCase()} Plan</div>
                                <div className="toggle-icon">
                                    <ChevronDown height={20} width={20} color="grey" />
                                </div>
                            </div>
                        </div>
                    </aside>

                    <div
                        className={`chatpage__backdrop ${open ? "chatpage__backdrop--show" : ""}`}
                        onClick={() => setOpen(false)}
                    />

                    <main className="chatpage__main">
                        <header className="chatmain__header">
                            <button
                                className="chatpage__menu-btn"
                                aria-label="Open menu"
                                onClick={() => setOpen(true)}
                            >
                                <Menu size={18} />
                            </button>
                            <div className="chatmain__avatar">
                                {profilePic != null ? (
                                    <img src={profilePic} alt="P" />
                                ) : (
                                    <span>{username?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <div className="chatmain__who">
                                <div className="chatmain__name">
                                    {isCurrentSelf == true ? "Your Current Self" : `Your ${currYear - selectedTimeline} y/o self`}
                                </div>
                                <div className="chatmain__status">Online</div>
                            </div>
                            <div className="chatmain__actions">
                                <button aria-label="History" onClick={() => setOpen(true)}>
                                    <History size={18} />
                                </button>
                                {/* <button aria-label="More">
                                    <MoreVertical size={18} />
                                </button> */}
                            </div>
                        </header>

                        <div className="chatmain__body" ref={chatBodyRef}>
                            {messages.length != 0 && chatLoading == false ? (
                                messages.map((m, i) => (
                                    <div key={i} className={`msg msg--${m?.role}`}>
                                        <div className="msg__bubble">{m?.text}</div>
                                        <span
                                            className="msg__time" style={m?.role == "user" ? { marginRight: "5px" } : { marginLeft: "15px" }}>
                                            {currDay}/{currMonth}/{selectedTimeline}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div style={{
                                    alignSelf: "center",
                                    justifySelf: "center",
                                    margin: "auto",
                                    fontSize: "20px",
                                    fontFamily: "cursive",
                                    color: "#80808094",
                                    textAlign: "center"
                                }}>No chats yet. Start The conversation by sending a message</div>
                            )}
                            {messageLoading && <TypingIndicator />}
                            <div ref={bottomRef} />
                        </div>

                        <div className="chatmain__inputwrap">
                            <form
                                className="chatmain__input"
                                onSubmit={(e) => e.preventDefault()}
                            >
                                <textarea
                                    type="text"
                                    placeholder="Message your past self..."
                                    value={userText}
                                    onChange={(e) => setUserText(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    className="chatmain__send"
                                    aria-label="Send"
                                    onClick={() => handleMessageSendClick()}
                                    style={validInput != true || messageLoading == true ? { backgroundColor: "grey" } : null}
                                    disabled={(validInput != true || messageLoading == true) || !allowed ? true : false}
                                >
                                    <ArrowRight size={18} />
                                </button>
                            </form>
                        </div>
                    </main>
                </div>
                {showTimelineBox == true && (
                    <>
                        <div style={{
                            backgroundColor: "#0000006e",
                            position: "fixed",
                            height: "100%",
                            width: "100%",
                            backdropFilter: "blur(2px)"
                        }}></div>
                        <TimelineBox showTimeline={setShowTimelineBox} setTimelines={setTimeLines} existingTimelines={timelines} />
                    </>
                )}
                {showProfileBox && (
                    <>
                        <div style={{
                            backgroundColor: "#0000006e",
                            position: "fixed",
                            height: "100%",
                            width: "100%",
                            backdropFilter: "blur(2px)"
                        }}></div>
                        <ProfileBox
                            showProfile={setShowProfileBox}
                            Userusername={username}
                            UserprofilePic={profilePic}
                            aboutUser={about}
                            DOB={bday}
                            userID={userID}
                        />
                    </>
                )}
                {showMessage && <MessageBox
                    title={Message["label"]}
                    description={Message["text"]}
                    confirmLabel={Message["confirmLabel"]}
                    closeLabel={Message["closeLabel"]}
                    onConfirm={Message["onConfirm"]}
                    onClose={Message["onClose"]}
                    icon={Message["icon"]}
                />}
            </>
        );
    }
}
