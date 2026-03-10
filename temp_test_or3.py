import requests

response = requests.get("https://openrouter.ai/api/v1/models")
models = response.json().get("data", [])

with open("models.txt", "w", encoding="utf-8") as f:
    for m in models:
        if "free" in m["id"].lower():
            f.write(m["id"] + "\n")
