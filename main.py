import json
from groq import Groq
from utils.extract import extract_update_characteristic_file
from utils.prompts import generate_memory_extraction_prompt

content = """
    I've been spending most of my time working on Mangaka recently. My goal is to get it earning at least ₹5,000 per month before the end of the year. I'm trying to stay focused on launching instead of constantly starting new projects.
    I learned some Python recently because I wanted to build a Past Self AI that can remember things about me and talk like a previous version of myself. I'm using Ollama locally and experimenting with memory extraction and MongoDB.
    I still want to move to Japan someday. That's one of the biggest reasons I want Mangaka to succeed. If I can make enough money from it, I'd like to live there comfortably and continue building software.
    I've always been interested in computers, programming, cybersecurity, and game development. These days I'm mostly focused on web development. I know React, JavaScript, and backend development, although I find some frameworks annoying.
    One thing I struggle with is jumping between ideas. Sometimes I get excited about a new project and stop working on the current one. I'm trying to become more disciplined and finish what I start.
    Recently I've been feeling motivated but also stressed because school takes time away from the projects I want to build. Even so, I'm determined to keep pushing forward.
"""

groq_apiKey = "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"

with open("characteristics.json", "r", encoding="utf-8") as file:
    model_profile = generate_memory_extraction_prompt(characteristics_json=json.dumps(json.load(file), indent=2), user_message=content)
    client = Groq(api_key=groq_apiKey)
    response = client.chat.completions.create(
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": model_profile
            },
            {
                "role": "user",
                "content": content
            }
        ],
        model="llama-3.3-70b-versatile"
    )
    print(response.choices[0].message.content)
    extract_update_characteristic_file(data=response.choices[0].message.content)