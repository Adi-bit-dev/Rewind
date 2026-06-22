def generate_memory_extraction_prompt(characteristics_json, user_message):
    if characteristics_json == None or user_message == None:
        raise ValueError("Missing required parameter, All parameters must be provided!")
    else:
        prompt = f"""
            You are a user profile extraction system.
            Your task is to analyze the provided user message and determine whether any information should update the provided user characteristics JSON.
            Rules:
                1. Only update fields when there is clear evidence in the user's message.
                2. Never invent information.
                3. Never guess values.
                4. If no fields should be updated, return:
                    {{
                        "updates": []
                    }}
                5. Only return valid JSON.
                6. Do not return explanations.
                7. Do not return markdown.
                8. If a value already exists but the new information provides stronger or more recent evidence, update it.
                9. For personality traits, use a score between 0 and 10.
                10. For list fields such as interests, goals, dreams, fears, relationships, and projects:
                    - Add new items if discovered.
                    - Do not remove existing items unless explicitly stated.
                11. When updating nested fields, return the full path.
            Input:
                Characteristics File:
                {characteristics_json}

                User Message:
                {user_message}
            Output Format:
                {{
                    "updates": [
                        {{
                            "path": "current_goals",
                            "operation": "add",
                            "value": "Build Rewind"
                        }},
                        {{
                            "path": "interests",
                            "operation": "add",
                            "value": "Artificial Intelligence"
                        }},
                        {{
                            "path": "Personality.ambitious",
                            "operation": "set",
                            "value": 9
                        }},
                        {{
                            "path": "relationships",
                            "operation": "add",
                            "value": {{
                                "name": "Sounak",
                                "type": "friends",
                                "importance": 8
                            }}
                        }}
                    ]
                }}
            allowed operations: add for when adding to arrays, set for setting a value in arrays or fields, remove for for removing fields in arrays
            You can only edit with fields that already exist you cannot update and add new fields.
            RESPONSE SHOULD BE ONLY JSON NO EXTRA TEXT
            Only use paths that already exist in the Characteristics File.
            If a path does not exist, do not generate an update for it.
        """
    return prompt