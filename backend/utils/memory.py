import chromadb
from datetime import datetime
from chromadb.utils import embedding_functions

chromaClient = chromadb.CloudClient(
    api_key="ck-588Ke6Q4JpTkFg6vj1ito1ykDUoC1K5KEy1nujiViSLb",
    tenant="2d58c6aa-c0ae-4226-8741-b6de535b445b",
    database="Rewind"
)
open_ai_emb = embedding_functions.OpenAIEmbeddingFunction(
    api_key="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",
    model_name="text-embedding-3-small"
)

chromaCollection = chromaClient.get_or_create_collection(name="memories", embedding_function=open_ai_emb)

currYear = datetime.now().year
# responsible for adding to vector database
def create_memory(text, userID, messageID):
    if text == None or text == "" or userID == None:
        raise ValueError("All fields must be provided")
    else:
        chromaCollection.add(
            ids=[messageID],
            documents=[text],
            metadatas=[{
                "year": currYear,
                "targetID": userID
            }]
        )
# responsible for deleting memory from database
def delete_YearMemory(userID, year):
    if userID == None or year == None:
        raise ValueError("All fields must be provided")
    else:
        chromaCollection.delete(
            where={
                "$and": [
                    {"targetID": userID},
                    {"year": year}
                ]
            }
        )
# responsible for searching through the vector database
def search_memory(text, userID):
    if text == "" or text == None or userID == None:
        raise ValueError("All fields must be provided")
    else:
        results = chromaCollection.query(
            query_texts=[text],
            n_results=12,
            where={
                "targetID": userID
            }
        )
        return results