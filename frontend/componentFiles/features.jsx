import "../componentStyles/featuresStyles.css";

// Summarizes Rewind's memory, privacy, and reflection features.
export function Features() {
    return (
        <section className="features">
            <div className="feature">
                <div className="feature-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" />
                    </svg>
                </div>
                <h3>Your Life, Remembered</h3>
                <p>We securely store your memories, thoughts, and milestones over time. Never forget what shaped you.</p>
            </div>
            <div className="feature">
                <div className="feature-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12Z" />
                    </svg>
                </div>
                <h3>Meaningful Conversations</h3>
                <p>Chat with your past self based on real memories and experiences. Get insights only you would understand.</p>
            </div>
            <div className="feature">
                <div className="feature-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                </div>
                <h3>Private by Design</h3>
                <p>Your data is encrypted and stays yours. We don't sell, share, or use your data for anything else.</p>
            </div>
        </section>
    );
}
