import "../componentStyles/typingIndicatorStyles.css";

// Shows a three-dot animation while a past-self response is loading.
export default function TypingIndicator() {
    return (
        <div className="typing-bubble">
            <span></span>
            <span></span>
            <span></span>
        </div>
    );
}