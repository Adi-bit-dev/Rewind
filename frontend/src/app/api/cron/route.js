// Monthly cron route that resets message usage for basic-plan users.
export async function GET() {
    const users = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/retreive-general-data`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            type: "retreive-base-plan-users"
        })
    });
    if (!users.ok) {
        console.log("Failed to fetch users from backend: ", users.statusText);
        return new Response("Failed to fetch users", { status: 500 });
    }
    else {
        const data = await users.json();
        // console.log("Fetched users from backend: ", data);
        await Promise.all(data.users.map(async (user) => {
            // reset the message count for each user
            await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/update-user-info`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userID: user._id,
                    messageCount: 0,
                    field: "reset-count"
                })
            });
        }));
        return new Response({ status: 200 });
    }
}