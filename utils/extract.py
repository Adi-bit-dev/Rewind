import json
def isList(data, type = list):
    if isinstance(data, type):
        return True
    else:
        return False
# characteristics file is a json
def extract_update_characteristic_file(data):
    retreivedData = json.loads(data)
    if len(retreivedData["updates"]) == 0:
        print("Parameter is empty")
        return
    else:
        with open("characteristics.json", "r", encoding="utf-8") as file:
            characteristicsFile = json.load(file)
            # proceed to update
            for obj in retreivedData["updates"]:
                # when the path indicates a dici=tionary
                if "." in obj["path"]:
                    fieldName = obj["path"].split(".")
                    # check if the requested path exists and based on that modify it
                    if fieldName[0] in characteristicsFile:
                        # update it based on conditions
                        if obj["operation"] == "add" or obj["operation"] == "set":
                            characteristicsFile[fieldName[0]][fieldName[1]] = obj["value"]
                        elif obj["operation"] == "remove":
                            del characteristicsFile[fieldName[0]][fieldName[1]]
                        else:
                            print("Unknow fields access attempt detected")
                elif obj["path"] in characteristicsFile and isList(characteristicsFile[obj["path"]]):
                    # when the field is an array and it exists
                    if obj["operation"] == "add":
                        characteristicsFile[obj["path"]].append(obj["value"])
                    elif obj["operation"] == "remove":
                        characteristicsFile[obj["path"]].remove(obj["value"])
                    else:
                        print("Unknow operation detected")
                else:
                    # when the field is an field
                    if obj["path"] in characteristicsFile and isList(characteristicsFile[obj["path"]]) == False:
                        if obj["operation"] == "set":
                            characteristicsFile[obj["path"]] = obj["value"]
                        else:
                            print("Attempt to modify critical fields detected")
                    else:
                        print("Unknown Field: ", obj["path"])
            with open("characteristics.json", "w", encoding="utf-8") as updatedFile:
                json.dump(characteristicsFile, updatedFile, indent=4)
 