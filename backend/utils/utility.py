"""Create and initialize user personality and life-characteristics records."""

import pymongo
# initialise mongodb
mongoClient = pymongo.MongoClient("mongodb+srv://stevejonsonmyemail_db_user:5U1i30IGnIPnKsLE@notely.mlzjgrf.mongodb.net/?appName=Notely")
database = mongoClient["Notely"]
characteristics_collection = database["characteristics"]

def create_characteristics_document(userID, DOB = {}):
    """
    Create a default characteristics document for a newly registered user.

    The document provides the existing fields that memory-extraction prompts
    may update as Rewind learns more about the user's goals, personality,
    interests, relationships, and life status.
    """
    document = {
        "DOB": DOB,
        "Country": "",
        "Occupation": "",
        "Personality": {
            "ambitious": 0,
            "creative": 0,
            "introverted": 0,
            "extroverted": 0,
            "curious": 0,
            "competitive": 0,
            "disciplined": 0,
            "optimistic": 0,
            "emotional": 0,
            "analytical": 0,
            "risk_taking": 0,
            "confidence": 0,
            "determined": 0,
            "motivated": 0
        },
        "communication_style": {
            "humor_level": 0,
            "formality": 0,
            "uses_slang": False,
            "uses_emojis": False,
            "message_length": "",
            "favorite_phrases": []
        },
        "current_goals": [],
        "completed_goals": [],
        "abandoned_goals": [],
        "dreams": [],
        "life_aspirations": [],
        "bucket_list": [],
        "interests": [],
        "past_interests": [],
        "favorite_topics": [],
        "fears": [],
        "ongoing_concerns": [],
        "relationships": [],
        "major_life_events": [],
        "lifeStatus": {
            "current_mood": "",
            "energy_level": 0,
            "stress_level": 0,
            "life_satisfaction": 0
        },
        "targetUser": userID
    }

    result = characteristics_collection.insert_one(document)
    return str(result.inserted_id)