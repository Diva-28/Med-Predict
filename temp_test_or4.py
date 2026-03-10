import requests
import json

api_key = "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"
url = "https://openrouter.ai/api/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:5173",
    "X-Title": "MedAssist"
}

data = {
    "model": "google/gemma-3-27b-it:free",
    "messages": [
        {"role": "user", "content": "Hello"}
    ]
}

response = requests.post(url, headers=headers, data=json.dumps(data))
print("Status Code:", response.status_code)
print("Response:", response.text)
