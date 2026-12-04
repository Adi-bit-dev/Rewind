import { History, MoreVertical, ArrowRight } from "lucide-react";
import "../componentStyles/chatPreview.css";

// Displays a decorative conversation preview on the landing page.
export default function ChatPreview() {
  return (
    <div className="chat" role="img" aria-label="Chat preview with past self">
      <div className="chat__header">
        <div className="chat__avatar">
          <img src="/bg_none_logo.png" alt="|R"/>
        </div>
        <div className="chat__who">
          <div className="chat__name">Your Past Self</div>
          <div className="chat__status">Online</div>
        </div>
        <div className="chat__actions">
          <button type="button" aria-label="History">
            <History size={18} />
          </button>
          <button type="button" aria-label="More">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      <div className="chat__body">
        <div className="chat__row chat__row--user">
          <div className="chat__bubble chat__bubble--user">
            I'm overwhelmed right now.
          </div>
          <span className="chat__time">10:30 AM</span>
        </div>

        <div className="chat__row chat__row--bot">
          <div className="chat__bubble chat__bubble--bot">
            I remember that feeling.{"\n"}You were worrying about exams, your goals
            and the future all at once. You handled it back then.
          </div>
          <span className="chat__time">10:31 AM</span>
        </div>

        <div className="chat__row chat__row--user">
          <div className="chat__bubble chat__bubble--user">
            Did you really think{"\n"}I could pull it off?
          </div>
          <span className="chat__time">10:32 AM</span>
        </div>

        <div className="chat__row chat__row--bot">
          <div className="chat__bubble chat__bubble--bot">
            You always doubted yourself.{"\n"}But every time, you proved
            yourself wrong.
          </div>
          <span className="chat__time">10:31 AM</span>
        </div>
      </div>

      <form
        className="chat__input"
        aria-label="Message your past self"
      >
        <input type="text" placeholder="Message your past self..."  disabled={true}/>
        <button type="submit" className="chat__send" aria-label="Send">
          <ArrowRight size={16} />
        </button>
      </form>
    </div>
  );
}
