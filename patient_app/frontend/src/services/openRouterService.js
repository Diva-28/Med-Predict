export const openRouterService = {
    getChatResponse: async (message, history, apiKey) => {
        try {
            if (!apiKey || apiKey === 'YOUR_OPENROUTER_API_KEY_HERE') {
                // Mock return if no key provided yet
                await new Promise(r => setTimeout(r, 1000));
                return "Hello! I am your AI Provider powered by OpenRouter. Please configure your API key to get real responses.";
            }

            let mappedHistory = history.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: msg.text
            }));

            // Many AI models (like Gemma/Gemini) throw an error (400) if the history starts with an 'assistant' message.
            while (mappedHistory.length > 0 && mappedHistory[0].role === 'assistant') {
                mappedHistory.shift();
            }

            const messages = [
                { role: "system", content: "You are an experienced, empathetic, and professional doctor. You are speaking directly to your patient. Answer their medical questions thoroughly and concisely, keeping a reassuring tone." },
                ...mappedHistory,
                { role: "user", content: message }
            ];

            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": window.location.origin,
                    "X-Title": "MedAssist"
                },
                body: JSON.stringify({
                    "model": "google/gemma-3-27b-it:free",
                    "messages": messages,
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("OpenRouter API Error:", errorText);
                return "Sorry, I am having trouble connecting to my knowledge base right now.";
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error("OpenRouter Error:", error);
            return "Sorry, an error occurred while trying to process your request.";
        }
    }
};
