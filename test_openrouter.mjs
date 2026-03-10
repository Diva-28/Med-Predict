import fetch from 'node-fetch'; // if available, else we use axios or just native node 18 fetch

async function run() {
    const apiKey = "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";
    const history = [
        { sender: "bot", text: "Hello, this is your assigned healthcare provider." }
    ];
    let mappedHistory = history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
    }));
    while (mappedHistory.length > 0 && mappedHistory[0].role === 'assistant') {
        mappedHistory.shift();
    }
    const messages = [
        { role: "system", content: "You are an experienced, empathetic, and professional doctor." },
        ...mappedHistory,
        { role: "user", content: "I have a fever" }
    ];
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173/",
            "X-Title": "MedAssist"
        },
        body: JSON.stringify({
            "model": "google/gemma-3-27b-it:free",
            "messages": messages,
        })
    });

    if (!response.ok) {
        console.log("ERROR:", await response.text());
    } else {
        const data = await response.json();
        console.log("SUCCESS:", data.choices[0].message.content);
    }
}
run();
