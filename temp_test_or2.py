import requests
import json

api_key = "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"
url = "https://openrouter.ai/api/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}

data = {
    "model": "google/gemini-2.0-flash-lite-preview-02-05:free",
    "messages": [
        {"role": "user", "content": "Hello"}
    ]
}

response = requests.post(url, headers=headers, data=json.dumps(data))
print("Status Code:", response.status_code)
print("Response:", response.text)

data2 = {
    "model": "google/gemini-2.0-pro-exp-02-05:free",
    "messages": [
        {"role": "user", "content": "Hello"}
    ]
}

response2 = requests.post(url, headers=headers, data=json.dumps(data2))
print("Status Code 2:", response2.status_code)
print("Response 2:", response2.text)
