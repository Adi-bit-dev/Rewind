"""HTTP helpers for communicating with Rewind's ChromaDB memory service."""

from datetime import datetime
import requests

backend_url = "https://rewind-4p70.onrender.com"

currYear = datetime.now().year
# responsible for adding to vector database
def create_memory(text, userID, messageID):
    """Store an extracted conversation memory in the vector-memory service."""
    if text == None or text == "" or userID == None:
        raise ValueError("All fields must be provided")
    else:
        data = {
            "text": text,
            "userID": userID,
            "messageID": messageID
        }
        requests.post(url=f"{backend_url}/create-memory", json=data)
# responsible for deleting memory from database
def delete_YearMemory(userID, year):
    """Request deletion of memories associated with a user and timeline year."""
    if userID == None or year == None:
        raise ValueError("All fields must be provided")
    else:
        data = {
            "userID": userID,
            "year": year
        }
        requests.post(url=f"{backend_url}/delete-year-memory", json=data)
# responsible for searching through the vector database
def search_memory(text, userID):
    """Search the user's stored memories for text relevant to a chat message."""
    if text == "" or text == None or userID == None:
        raise ValueError("All fields must be provided")
    else:
        data = {
            "text": text,
            "userID": userID
        }
        requests.post(url=f"{backend_url}/search-memory", json=data)