"""FastAPI application that serves Rewind accounts, timelines, chat, and plans."""

import json
from bson import ObjectId
from groq import Groq
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from utils.extract import extract_update_characteristic_file
from utils.prompts import generate_memory_extraction_prompt, generate_main_prompt
from utils.memory import search_memory, create_memory, delete_YearMemory
from utils.utility import create_characteristics_document
import pymongo
from typing import Optional
from datetime import datetime
from fastapi.encoders import jsonable_encoder
import traceback
from typing import Dict, Any

app = FastAPI()

# add the middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3000/",
        "https://rewindfrontend.vercel.app/",
        "https://rewindfrontend.vercel.app",
        "http://localhost:3000/pages/authPage"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_apiKey = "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"
groq_secondApiKey = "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"
tempCache = []
tempUserCharacterCache = []

# initialise mongodb
mongoClient = pymongo.MongoClient("mongodb+srv://stevejonsonmyemail_db_user:5U1i30IGnIPnKsLE@notely.mlzjgrf.mongodb.net/?appName=Notely")
database = mongoClient["Notely"]
userCollection = database["users"]
chatCollections = database["chats"]
userCharacteristics = database["characteristics"]

LIMIT = 150

# the function runs in the background 
def processText(text, userID, characterData, messageID):
    """
    Run background memory extraction after a user sends a message.

    The text is compared with the user's characteristics, any newly discovered
    key point is stored in the vector-memory service, and profile updates are
    applied to the MongoDB characteristics document.
    """
    if userID == None or characterData == None:
        return
    else:
        characterData.pop("_id", None)
        prompt = generate_memory_extraction_prompt(
            characteristics_json=characterData,
            user_message=text
        )
        # get the response from the AI
        groqClient = Groq(api_key=groq_secondApiKey)
        systemResponse = groqClient.chat.completions.create(
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile"
        )
        content = systemResponse.choices[0].message.content
        if content == None:
            return
        else:
            # print("AI response: ", content)
            jsonData = json.loads(content)
            if "KEY_POINT" in jsonData:
                # create new memory
                create_memory(text=jsonData["KEY_POINT"], userID=userID, messageID=messageID)
            # extract and update the charactreistics document for that user
            extract_update_characteristic_file(data=jsonData, userID=userID)

# this function is responsible for differentiating between fee and premium
def isAllowed(userID):
    """
    Check whether a user may create another chat message.

    Premium users are always allowed. Basic users are limited to the module's
    configured monthly message count.
    """
    if userID == None:
        return False
    else:
        # when userID is provided
        user = userCollection.find_one({"_id": ObjectId(userID)})
        if user == None:
            return False
        else:
            messagesCreated = int(user.get("messageCount") or 0)
            plan = str(user.get("plan"))
            # when the plan in premium
            if plan == "premium":
                return True
            else:
                # when the user is on the basic plan
                if messagesCreated >= LIMIT:
                    return False
                else:
                    return True
# payload_structure
class SignUpData(BaseModel):
    """Account and birth-date fields used for manual and Google registration."""
    username: str
    profile_pic: Optional[str] = None
    email: str
    password: Optional[str] = None
    day: str
    year: str
    month: str
# sign up endpoint
@app.post("/sign-up")
async def signUp(data: SignUpData):
    """Create a manual account and its initial timeline and characteristics."""
    # check if necessary data exists
    if data.username is not None and data.email is not None and data.password is not None:
        try:
            userExists = userCollection.find_one({"email": data.username})
            if userExists:
                return JSONResponse(
                    status_code=409,
                    content={"message": "User Already exists"}
                )
            else:
                # when user does not exist
                currentYear = datetime.now().year
                currentMonth = datetime.now().month
                currentDay = datetime.now().day
                user = userCollection.insert_one({
                    "email": data.email,
                    "profilePicture": data.profile_pic,
                    "username": data.username,
                    "password": data.password,
                    "timelines": [{
                        "year": currentYear,
                        "date": {
                            "year": currentYear,
                            "month": currentMonth,
                            "day": currentDay
                        }
                    }],
                    "plan": "basic"
                })
                DOB =  {
                    "Month": data.month,
                    "Year": data.year,
                    "Day": data.day
                }
                # create the charcateristics collection as well
                create_characteristics_document(userID=user.inserted_id, DOB=DOB)
                return JSONResponse(
                    status_code=200,
                    content={"message": "Success", "userID": str(user.inserted_id)}
                )
        except Exception as e:
            traceback.print_exc()
            print(e)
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
class SignInData(BaseModel):
    """Credentials submitted for manual username/password sign-in."""
    username: str
    password: str
# sign in endpoint
@app.post("/sign-in")
async def signIn(data:SignInData):
    """Authenticate a manual account and return its MongoDB user ID."""
    if data.username is not None or data.password is not None:
        try:
            userExists = userCollection.find_one({"username": data.username})
            if userExists:
                # verify the credentials
                if data.password == userExists["password"]:
                    return JSONResponse(
                        status_code=200,
                        content={
                            "message": "Success",
                            "userID": str(userExists["_id"])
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
        except Exception as e:
            print(e)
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
    """Create or retrieve the MongoDB account associated with a Google login."""
    if data.email is not None or data.username is not None:
        try:
            user = userCollection.find_one({"email": data.email})
            if user:
                # when the user exists
                return JSONResponse(
                    status_code=200,
                    content={
                        "message": "Success",
                        "username": user["username"],
                        "email": user["email"],
                        "userID": str(user["_id"])
                    }
                )
            else:
                # when user does not exist create it
                currentYear = datetime.now().year
                currentMonth = datetime.now().month
                currentDay = datetime.now().day
                user = userCollection.insert_one({
                    "email": data.email,
                    "profilePicture": data.profile_pic,
                    "username": data.username,
                    "timelines": [{
                        "year": currentYear,
                        "date": {
                            "year": currentYear,
                            "month": currentMonth,
                            "day": currentDay
                        }
                    }],
                    "plan": "basic"
                })
                # create the charcateristics collection as well
                create_characteristics_document(userID=user.inserted_id)
                return JSONResponse(
                    status_code=200,
                    content={
                        "message": "Success",
                        "username": data.username,
                        "email": data.email,
                        "userID": str(user.inserted_id)
                    }
                )
        except Exception as e:
             print("Encountered error: ", e)
             return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
    else:
        return JSONResponse(
            status_code=401,
            content={"message": "Data not provided"}
        )
# chat endpoint payload structure
class chatPayload(BaseModel):
    """Payload for initial chat history retrieval or sending a new message."""
    text: str = ""
    isfirstBoot: bool = True
    exclusionArray: list = []
    userID: str
    year: int
# chat endpoint -> the core of everything
@app.post("/chat")
async def main(data: chatPayload, bgTask: BackgroundTasks):
    """
    Return timeline chat history or generate a response as the past self.

    Initial requests are paginated by excluded message IDs. New-message
    requests retrieve recent context and memories, call Groq, store the answer,
    and schedule profile/memory extraction in the background.
    """
    if data.userID is not None:
        try:
            # we are returning paginated data no message by user is sent
            if data.isfirstBoot == True and isAllowed(str(data.userID)):
                # when the it is a first sesssion boot
                documents = []; # this will hold the final message object
                # print("Exclusion array: ", data.exclusionArray)
                userRetreivedMessages = list(chatCollections.find(
                    {
                        "targetUser": ObjectId(data.userID),
                        "role": "user",
                        "year": data.year,
                        "_id": {
                            "$nin": [ObjectId(i) for i in data.exclusionArray]
                        }
                    }
                ).sort("_id", 1).limit(5))
                # print("User retreived messages: ", userRetreivedMessages)
                # for each userRetreivedMesssages get their corresponding systemMessage
                for userMessage in userRetreivedMessages:
                    retreivedCorrespondingSystemMessage = chatCollections.find_one(
                        {
                            "role": "system",
                            "year": data.year,
                            "targetUser": ObjectId(data.userID),
                            "targetMessage": ObjectId(userMessage["_id"])
                        }
                    )
                    dataToStore = {
                        "user": userMessage,
                        "system": retreivedCorrespondingSystemMessage
                    }
                    documents.append(dataToStore)
                # get the user character file and store it in the tempUserCharacterCache
                userCharacter = userCharacteristics.find_one({
                    "targetUser": ObjectId(data.userID)
                })
                if userCharacter:
                    dataToCache = {
                        "userID": ObjectId(data.userID),
                        "data": userCharacter
                    }
                    tempUserCharacterCache.append(dataToCache)
                # load the last 5 messages on tempCache
                userMessages = list(chatCollections.find({
                    "targetUser": ObjectId(data.userID),
                    "role": "user",
                    "year": data.year
                }).sort("_id", 1).limit(5))
                systemMessages = list(chatCollections.find({
                    "targetUser": ObjectId(data.userID),
                    "role": "system",
                    "year": data.year
                }).sort("_id", 1).limit(5))
                # storage structure
                finalData = {
                    "userID": ObjectId(data.userID),
                    "userMessages": userMessages,
                    "AIMessages": systemMessages,
                    "year": data.year
                }
                tempCache.append(finalData)
                return JSONResponse(
                    status_code=200,
                    content=jsonable_encoder(
                        {"data": documents},
                        custom_encoder={ObjectId: str}
                    )
                )
            # when the user is sending messages
            else:
                if isAllowed(data.userID):
                    # when the user is still in a chat session
                    chatDataFromCache = next((dictionary for dictionary in tempCache if dictionary["userID"] == ObjectId(data.userID) and dictionary["year"] == data.year), None)
                    characterDataFromCache = next((dictionary for dictionary in tempUserCharacterCache if dictionary["userID"] == ObjectId(data.userID)), None)
                    relevantMemories = search_memory(text=data.text, userID=str(ObjectId(data.userID)))
                    # add user text to mongodb
                    newDoc = chatCollections.insert_one({
                        "role": "user",
                        "targetUser": ObjectId(data.userID),
                        "text": data.text,
                        "year": data.year
                    })
                    if chatDataFromCache == None:
                        return JSONResponse(
                            status_code=404,
                            content={"message": "Cache not found"}
                        )
                    mainAIPrompt = generate_main_prompt(
                        userMessages=chatDataFromCache["userMessages"],
                        systemMessages=chatDataFromCache["AIMessages"],
                        Memories=relevantMemories,
                        currentText=data.text
                    )
                    # run the background task
                    bgTask.add_task(processText, data.text, data.userID, characterDataFromCache, newDoc.inserted_id)
                    # generate the response from the main AI
                    groqClient = Groq(api_key=groq_apiKey)
                    response = groqClient.chat.completions.create(
                        response_format={"type": "text"},
                        messages=[
                            {
                                "role": "system",
                                "content": mainAIPrompt
                            }
                        ],
                        model="llama-3.3-70b-versatile"
                    )
                    generatedText = response.choices[0].message.content
                    # add it to mongodb
                    chatCollections.insert_one({
                        "targetUser": ObjectId(data.userID),
                        "role": "system",
                        "text": generatedText,
                        "year": data.year,
                        "targetMessage": ObjectId(newDoc.inserted_id)
                    })
                    userCollection.update_one(
                        {"_id": ObjectId(data.userID)},
                        {
                            "$inc": {
                                "messageCount": 1
                            }
                        }
                    )
                    return JSONResponse(
                        status_code=200,
                        content={
                            "message": "Success",
                            "text": generatedText,
                            "role": "system"
                        }
                    )
                else:
                    return JSONResponse(
                        status_code=403,
                        content={
                            "messsage": "Limit exceeded for this month"
                        }
                    )
        except Exception as e:
            traceback.print_exc()
            return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
    else:
        return JSONResponse(
            status_code=401,
            content={"message": "Data not provided"}
        )
# root path
@app.get("/")
def Home():
    """Return a simple health/status response for the API service."""
    return JSONResponse(
        status_code=200,
        content={
            "message": "Rewind server running"
        }
    )
# delete memory for a specific year endpoint
class deleteMemoryPayload(BaseModel):
    """Identifies a user and timeline year whose memories should be deleted."""
    userID: str
    year: int
@app.post("/delete-year-memory")
def deleteMemory(data: deleteMemoryPayload):
    """Forward a user's year-memory deletion request to the memory service."""
    if data.userID == None or data.year == None:
        return JSONResponse(
            status_code=400,
            content={
                "message": "Data not provided"
            }
        )
    else:
        try:
            delete_YearMemory(userID=data.userID, year=data.year)
            return JSONResponse(
                status_code=200,
                content={
                    "message": "Success"
                }
            )
        except:
            return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
class updateUserInfo(BaseModel):
    """User field update payload for profile, usage, birth, and plan changes."""
    userID: str
    field: str
    payload: Dict[str, Any]
    userPast: str = ""
    subscriptionID: str = ""
    messageCount: int = 0
@app.post("/update-user-info")
def update(data: updateUserInfo):
    """
    Apply a named update to a user's MongoDB record or characteristics.

    Supported fields include birth-date information, profile data, monthly
    message-count resets, and premium-plan upgrades.
    """
    if data.userID == None or data.field == None:
        return JSONResponse(
            status_code=400,
            content={
                "message": "Data not provided"
            }
        )
    else:
        # proceed
        user = userCollection.find_one({"_id": ObjectId(data.userID)})
        if user:
            if data.field == "DOB":
                userCharacteristics.update_one(
                    {"targetUser": ObjectId(data.userID)},
                    {
                        "$set": {
                            "DOB": data.payload["DOB"]
                        }
                    }
                )
            elif data.field == "profile":
                # modify user collection
                userCollection.update_one(
                    {"_id": ObjectId(data.userID)},
                    {
                        "$set": {
                            "username": data.payload["username"],
                            "profilePicture": data.payload["profilePic"],
                            "about": data.payload["about"]
                        }
                    }
                )
                # update user character file
                userCharacteristics.update_one(
                    {"targetUser": ObjectId(data.userID)},
                    {
                        "$set": {
                            "DOB": {
                                "Month": data.payload["DOB"]["month"],
                                "Year": data.payload["DOB"]["year"],
                                "Day": data.payload["DOB"]["day"]
                            },
                            "userPast": data.payload["userPast"]
                        }
                    }
                )
            # resent the message limit count each month
            elif data.field == "reset-count":
                userCollection.update_one(
                    {"_id": ObjectId(data.userID)},
                    {
                        "$set": {
                            "messageCount": data.messageCount
                        }
                    }
                )
            elif data.field == "upgrade-plan":
                # upgrade the user plan
                if data.subscriptionID == None:
                    return JSONResponse(
                        status_code=200,
                        content={"message": "SubscriptionID not provided"}
                    )
                else:
                    # when subscription ID is provided
                    userCollection.update_one(
                        {"_id": ObjectId(data.userID)},
                        {
                            "$set": {
                                "plan": "premium",
                                "subscriptionID": data.subscriptionID
                            }
                        }
                    )
            return JSONResponse(
                status_code=200,
                content={
                    "message": "Success"
                }
            )
            
        else:
            return JSONResponse(
                status_code=404,
                content={
                    "message": "Data not provided"
                }
            )
class retreiveUserInfo(BaseModel):
    """Identifies a user and selects the type of profile data to retrieve."""
    userID: str = ""
    type: str
    email: str = ""
@app.post("/retreive-user-data")
def retreiveData(data: retreiveUserInfo):
    """
    Retrieve a profile, timeline, birth-date, usage, or plan data view.

    Lookup may use either a MongoDB user ID or an email address, and the
    ``type`` field selects the exact response shape.
    """
    if data.userID == None and data.email == None:
        return JSONResponse(
            status_code=400,
            content={"message": "Data not provided"}
        )
    else:
        # proceed to check if user exists
        user = None
        if data.userID == "" or data.userID == None:
            # email was provided
            user = userCollection.find_one({"email": data.email})
        else:
            # userID was provided
            user = userCollection.find_one({"_id": ObjectId(data.userID)})
        # main code
        if user == None:
            return JSONResponse(
                status_code=404,
                content={"message": "User not found"}
            )
        else:
            if data.type == "default":
                characterFile = userCharacteristics.find_one({"targetUser": ObjectId(data.userID)})
                bdayObj = None
                about = user.get("about")
                totalDocuments = int(user.get("messageCount") or 0)
                if characterFile:
                    bdayObj = characterFile.get("DOB")
                return JSONResponse(
                    status_code=200,
                    content={
                        "username": user["username"],
                        "timelines": user["timelines"],
                        "profilePic": user["profilePicture"],
                        "plan": user["plan"],
                        "DOB": bdayObj,
                        "about": about,
                        "docCount": totalDocuments,
                        "plan": user["plan"],
                        "limit": LIMIT
                    }
                )
            elif data.type == "isBirthProvided":
                userDetected = userCollection.find_one({"email": data.email})
                # print("User detected: ", userDetected)
                if userDetected == None:
                    return JSONResponse(
                        status_code=404,
                        content={
                            "message": "User not found"
                        }
                    )
                else:
                    # print("Checking if birth is provided for user: ", userDetected["_id"])
                    characterFile = userCharacteristics.find_one({"targetUser": ObjectId(user["_id"])})
                    # print("Character File: ", characterFile)
                    if characterFile:
                        birthDay = characterFile.get("DOB")
                        return JSONResponse(
                            status_code=200,
                            content={
                                "info": birthDay,
                                "userID": str(userDetected["_id"])
                            }
                        )
                    else:
                        return JSONResponse(
                            status_code=404,
                            content={
                                "message": "Character File not found"
                            }
                        )
            elif data.type == "profile":
                username = user.get("username")
                profilePic = user.get("profilePicture")
                userDesc = user.get("desc")
                user_characteristicsFile = userCharacteristics.find_one({"targetUser": ObjectId(data.userID)})
                birthday = None
                if user_characteristicsFile:
                    birthday = user_characteristicsFile.get("DOB")
                dataToSend = {
                    "username": username,
                    "profilePic": profilePic,
                    "userDesc": userDesc,
                    "birthDay": birthday
                }
                return JSONResponse(
                    status_code=200,
                    content={"data": dataToSend}
                )
            else:
                pass
class newTimelinePayload(BaseModel):
    """Identifies a user and the past year for a newly created timeline."""
    userID: str
    year: int
@app.post("/new-timeline")
async def createNewTimeline(data: newTimelinePayload):
    """Append a new timeline entry containing its creation date to a user."""
    if data.userID == None or data.year == None:
        return JSONResponse(
            status_code=400,
            content={"message": "Data not provided"}
        )
    else:
        user = userCollection.find_one({"_id": ObjectId(data.userID)})
        if user == None:
            return JSONResponse(
                status_code=404,
                content={"message": "User not found"}
            )
        else:
            currentYear = datetime.now().year
            currentMonth = datetime.now().month
            currentDay = datetime.now().day
            # continue
            userCollection.update_one(
                {"_id": ObjectId(data.userID)},
                {
                    "$push": {
                        "timelines": {
                            "year": data.year,
                            "date": {
                                "year": currentYear,
                                "month": currentMonth,
                                "day": currentDay
                            }
                        }
                    }
                }
            )
            return JSONResponse(
                status_code=200,
                content={
                    "message": "success",
                    "timeline": {
                        "year": data.year,
                        "date": {
                            "year": currentYear,
                            "month": currentMonth,
                            "day": currentDay
                        }
                    }
                }
            )
class retreiveGeneralDataPayload(BaseModel):
    """Selects a general data aggregation or scheduled-maintenance operation."""
    type: str
@app.post("/retreive-general-data")
def retreiveGeneralData(data: retreiveGeneralDataPayload):
    """Retrieve maintenance data, including all users on the basic plan."""
    if data.type == None:
        return JSONResponse(
            status_code=400,
            content={"message": "Data not provided"}
        )
    else:
        try:
            if data.type == "retreive-base-plan-users":
                users = list(userCollection.find({"plan": "basic"}))
                return JSONResponse(
                    status_code=200,
                    content={
                        "users": jsonable_encoder(users, custom_encoder={ObjectId: str})
                    }
                )
        except Exception as e:
            print("Encountered error: ", e)
            return JSONResponse(
                status_code=500,
                content={"message": "Internal server error"}
            )
class tempPayload(BaseModel):
    """Reserved payload shape for the unfinished temporary-chat route."""
    type: str = ""
    message: str = ""
    uid: str = ""
@app.post("/temp-chat")
def tempChar(data: tempPayload):
    """Provide a placeholder for future temporary-session chat behavior."""
    pass