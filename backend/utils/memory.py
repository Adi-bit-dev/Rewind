import chromadb
from datetime import datetime

chromaClient = chromadb.CloudClient(
    api_key="ck-588Ke6Q4JpTkFg6vj1ito1ykDUoC1K5KEy1nujiViSLb",
    tenant="2d58c6aa-c0ae-4226-8741-b6de535b445b",
    database="Rewind"
)
chromaCollection = chromaClient.get_or_create_collection(name="memories")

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