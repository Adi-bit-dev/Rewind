import "../componentStyles/messageBoxStyles.css";

// Renders a reusable confirmation, error, or success dialog.
export default function MessageBox({
    title = "Timeline Created",
    description = "Your timeline has been created successfully. You can start chatting with your past self now.",
    closeLabel = "Close",
    confirmLabel = "OK",
    onClose,
    onConfirm,
    icon
}) {
    return (
        <div
            className="msgbox__overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="msgbox-title"
            onClick={onClose}
        >
            <div className="msgbox" onClick={(e) => e.stopPropagation()}>
                <div className="msgbox__icon" aria-hidden="true">{icon}</div>
                <h2 id="msgbox-title" className="msgbox__title">{title}</h2>
                <p className="msgbox__desc">{description}</p>
                <div className="msgbox__actions">
                    <button
                        type="button"
                        className="msgbox__btn msgbox__btn--secondary"
                        onClick={onClose}
                    >
                        {closeLabel}
                    </button>
                    <button
                        type="button"
                        className="msgbox__btn msgbox__btn--primary"
                        onClick={onConfirm ?? onClose}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
