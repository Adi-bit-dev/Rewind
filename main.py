import json
from groq import Groq
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from utils.extract import extract_update_characteristic_file
from utils.prompts import generate_memory_extraction_prompt
import pymongo

app = FastAPI()

content = """
    I've been spending most of my time working on Mangaka recently. My goal is to get it earning at least ₹5,000 per month before the end of the year. I'm trying to stay focused on launching instead of constantly starting new projects.
    I learned some Python recently because I wanted to build a Past Self AI that can remember things about me and talk like a previous version of myself. I'm using Ollama locally and experimenting with memory extraction and MongoDB.
    I still want to move to Japan someday. That's one of the biggest reasons I want Mangaka to succeed. If I can make enough money from it, I'd like to live there comfortably and continue building software.
    I've always been interested in computers, programming, cybersecurity, and game development. These days I'm mostly focused on web development. I know React, JavaScript, and backend development, although I find some frameworks annoying.
    One thing I struggle with is jumping between ideas. Sometimes I get excited about a new project and stop working on the current one. I'm trying to become more disciplined and finish what I start.
    Recently I've been feeling motivated but also stressed because school takes time away from the projects I want to build. Even so, I'm determined to keep pushing forward.
"""

groq_apiKey = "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"

# with open("characteristics.json", "r", encoding="utf-8") as file:
#     model_profile = generate_memory_extraction_prompt(characteristics_json=json.dumps(json.load(file), indent=2), user_message=content)
#     client = Groq(api_key=groq_apiKey)
#     response = client.chat.completions.create(
#         response_format={"type": "json_object"},
#         messages=[
#             {
#                 "role": "system",
#                 "content": model_profile
#             },
#             {
#                 "role": "user",
#                 "content": content
#             }
#         ],
#         model="llama-3.3-70b-versatile"
#     )
#     print(response.choices[0].message.content)
#     extract_update_characteristic_file(data=response.choices[0].message.content)

# initialise mongodb
mongoClient = pymongo.MongoClient("mongodb+srv://stevejonsonmyemail_db_user:5U1i30IGnIPnKsLE@notely.mlzjgrf.mongodb.net/?appName=Notely")
database = mongoClient["Notely"]
userCollection = database["users"]
# payload_structure
class SignUpData(BaseModel):
    username: str
    profile_pic: str
    email: str
    password: str
# sign up endpoint
@app.post("/sign-up")
async def signUp(data: SignUpData):
    # check if necessary data exists
    if data.username != None or data.email != None or data.password != None:
        try:
            userExists = userCollection.find_one({"email": data.username})
            if userExists:
                return JSONResponse(
                    status_code=409,
                    content={"message": "User Already exists"}
                )
            else:
                # when user does not exist
                userCollection.insert_one({
                    "email": data.email,
                    "profilePicture": data.profile_pic,
                    "username": data.username,
                    "password": data.password
                })
                return JSONResponse(
                    status_code=200,
                    content={"message": "Success"}
                )
        except:
            return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
    else:
        return JSONResponse(
            status_code=400,
            content={"message": "Data not provided"}
        )
# payload_structure
class SignInData:
    email: str
    password: str
# sign in endpoint
@app.post("/sign-in")
async def signIn(data:SignInData):
    if data.email != None or data.password != None:
        try:
            userExists = userCollection.find_one({"email": data.email})
            if userExists:
                # verify the credentials
                if data.password == userExists.password:
                    return JSONResponse(
                        status_code=200,
                        content={
                            "message": "Success"
                        }
                    )
                else:
                    return JSONResponse(
                        status_code=401,
                        content={"message": "Failed"}
                    )
            else:
                return JSONResponse(
                    status_code=404,
                    content={"message": "User not found"}
                )
        except:
            return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
    else:
        return JSONResponse(
            status_code=400,
            content={"message": "Data not provided"}
        )
@app.post("/google-login")
async def google_login(data:SignUpData):
    if data.email != None or data.username != None:
        try:
            user = userCollection.find_one({"email": data.email})
            if user:
                # when the user exists
                return JSONResponse(
                    status_code=200,
                    content={
                        "message": "Success",
                        "username": user.username,
                        "email": user.email
                    }
                )
            else:
                # when user does not exist create it
                userCollection.insert_one({
                    "email": data.email,
                    "profilePicture": data.profile_pic,
                    "username": data.username
                })
                return JSONResponse(
                    status_code=200,
                    content={
                        "message": "Success",
                        "username": data.username,
                        "email": data.email
                    }
                )
        except:
             return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
    else:
        return JSONResponse(
            status_code=401,
            content={"message": "Data not provided"}
        )
# chat endpoint -> the core of everything