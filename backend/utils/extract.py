"""Apply AI-generated profile changes to MongoDB characteristics documents."""

from bson import ObjectId
import pymongo
# initialise mongodb
mongoClient = pymongo.MongoClient("mongodb+srv://stevejonsonmyemail_db_user:5U1i30IGnIPnKsLE@notely.mlzjgrf.mongodb.net/?appName=Notely")
database = mongoClient["Notely"]
characterCollection = database["characteristics"]

def isDataType(data, type = list):
    """Return whether a value belongs to the requested Python data type."""
    if isinstance(data, type):
        return True
    else:
        return False
# characteristics file is a json
def extract_update_characteristic_file(data, userID):
    """
    Apply the model's list or direct-field updates to a user's characteristics.

    Nested paths use dot notation, such as ``Personality.ambitious``. List
    values are added with MongoDB $addToSet to avoid duplicate entries.
    """
    # input is a string json document
    retreivedData = data # it is already converted when it is passed to this function
    if len(retreivedData["updates"]) == 0:
        print("Parameter is empty")
        return
    else:
        if userID == None:
            raise ValueError("UserID not provided")
        else:
            document = characterCollection.find_one({"targetUser": ObjectId(userID)})
            print("Retreived document: ", document)
            if document == None:
                print("Character file does not exist for userID: ", userID)
                return
            else:
                for object in retreivedData["updates"]:
                    if "." in object["path"]:
                        # when the AI wants to update dictionaries
                        separatedText = object["path"].split(".")
                        label = separatedText[0]
                        if label in document:
                            propertyName = separatedText[1]
                            # check which operations to perform
                            # possible operations -> add, set remove
                            if object["operation"] == "set" or object["operation"] == "add":
                                characterCollection.update_one(
                                    {"targetUser": userID},
                                    {
                                        "$set": {
                                            f"{label}.{propertyName}": object["value"]
                                        }
                                    }
                                )
                            else:
                                print("Unknown operation detected: ", object["operation"])
                        else:
                            print("Label does not exist.")
                            return
                    else:
                        # when the field is an array or a direct field
                        if object["path"] in document:
                            isList = isDataType(document[object["path"]], list)
                            if isList == True:
                                # when the field is a list
                                if object["operation"] == "add" or object["operation"] == "set":
                                    # add the item to the list
                                    characterCollection.update_one(
                                        {"targetUser": ObjectId(userID)},
                                        {
                                            "$addToSet": {
                                                object["path"]: object["value"]
                                            }
                                        }
                                    )
                                else:
                                    print("Unknown operation detected: ", object["operation"])
                            else:
                                # when the path is a direct field
                                characterCollection.update_one(
                                    {"targetUser": ObjectId(userID)},
                                    {
                                        "$set": {
                                            object["path"]: object["value"]
                                        }
                                    }
                                )
                                # print("Updation Result: ", result)
                        else:
                            print("Unknown field access detected")
 