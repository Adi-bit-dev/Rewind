"use client";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
const initialOptions = {
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
    vault: true,
    intent: "subscription",
    // Add other options as needed
};
const styles = {
    layout: "horizontal",
    color: "gold",
    shape: "rect",
    label: "pay",
    tagline: false
}

// Loads PayPal and upgrades the Rewind user after subscription approval.
const PaypalButton = ({ showMessage, userID, setOption }) => {

    return (
        <div className="App" style={{ width: "100%" }}>
            <PayPalScriptProvider options={initialOptions}>
                <PayPalButtons
                    style={styles}
                    createSubscription={(_, actions) => {
                        // if (typeof window != "undefined") {
                        //     window.clarity?.("event", "paypal button clicked");
                        // }
                        return actions.subscription.create({
                            plan_id: "P-72K846448X939415DNJBGFIA"
                        })
                    }}
                    onApprove={async (data) => {
                        console.log("Subscription ID:", data.subscriptionID);
                        // handle post-approval actions here, such as updating your database or UI
                        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/update-user-info`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                subscriptionID: data.subscriptionID,
                                userID: userID,
                                field: "upgrade-plan"
                            })
                        });
                        if (res.ok) {
                            // when user has been successfully registered as a premium user
                            showMessage(true);
                            setOption("PremiumSuccess");
                            return;
                        }
                        else {
                            showMessage(true);
                            setOption("serverError");
                            return;
                        }
                    }}
                    onError={(err) => {
                        console.error("PayPal Error:", err);
                    }}
                />
            </PayPalScriptProvider>
        </div>
    )
}
export default PaypalButton;