/**
 * Rewind vector-memory HTTP service.
 *
 * This Express application creates, searches, and deletes text memories in
 * ChromaDB Cloud. The Python backend calls these routes after extracting
 * relevant information from chat conversations.
 */
const express = require("express");
const cors = require("cors");
const { CloudClient } = require("chromadb");

const PORT = 5000;

// Cloud client used to access Rewind's ChromaDB database and collections.
const client = new CloudClient({
    apiKey: 'ck-C9igynsRB5JYdNkNYBPi4SEBpGMtaPecmNdCA4GzTMr4',
    tenant: '2d58c6aa-c0ae-4226-8741-b6de535b445b',
    database: 'Rewind'
});

const app = express();
app.use(express.json());

// Restrict browser requests to Rewind frontend/backend origins and POST/GET.
app.use(cors({
    origin: [
        "https://rewind-backend-xi.vercel.app/",
        "http://localhost:5000",
        "https://rewind-backend-xi.vercel.app"
    ],
    methods: ["GET","POST"]
}))

// Health route used to verify that the memory service is running.
app.get("/", (req, res) => {
    return res.status(200).json({ message: "Server fully operational" })
})

app.post("/create-memory", async (req, res) => {
    // messageID provides a stable ChromaDB document ID for this memory.
    const { text, userID, messageID } = await req.body;
    if (!text || !userID || !messageID) {
        return res.status(400).json({ message: "Data not provided" })
    }
    else {
        try {
            // Reuse or create the shared collection that stores Rewind memories.
            const collection = client.getOrCreateCollection({ name: "memories" });
            (await collection).add({
                ids: [messageID],
                documents: [text],
                metadatas: [
                    {
                        userID,
                    },
                ],
            });
            return res.status(201).json({
                message: "Memory created",
            });
        }
        catch (err) {
            return res.status(500).json({ message: "Internal server error" });
        }
    }
});

app.post("/delete-year-memory", async (req, res) => {
    // Delete memories whose stored metadata matches this user and timeline year.
    const { userID, year } = await req.body;
    if (!userID || !year) {
        return res.status(400).json({ message: "Data not provided" })
    }
    else {
        try {
            // Apply the year/user metadata filter to every matching memory.
            const collection = client.getOrCreateCollection({ name: "memories" });
            (await collection).delete({
                where: {
                    $and: [
                        { targetID: userID },
                        { year: year },
                    ],
                },
            })
            return res.status(201).json({
                message: "Memory created",
            });
        }
        catch (err) {
            return res.status(500).json({ message: "Internal server error" });
        }
    }
})

app.post("/search-memory", async (req, res) => {
    // Run semantic retrieval and return only the current user's memories.
    const { text, userID } = await req.body;
    if (!userID || !text) {
        return res.status(400).json({ message: "Data not provided" })
    }
    else {
        try {
            // Embed the query text and retrieve the closest memories for this user.
            const collection = await client.getOrCreateCollection({
                name: "memories",
            });

            const results = await collection.query({
                queryTexts: [text],
                nResults: 12,
                where: {
                    targetID: userID,
                },
            });

            return res.json(results);
        }
        catch (err) {
            return res.status(500).json({ message: "Internal server error" });
        }
    }
})

// Start the standalone memory API on its default local port.
app.listen(PORT, () => {
    console.log("Server running");
})