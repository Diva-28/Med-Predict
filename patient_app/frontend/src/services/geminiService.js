import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "YOUR_API_KEY_HERE"; // Ideally use import.meta.env.VITE_GEMINI_API_KEY
// For this demo, if no key, we return mock data after a delay.

const genAI = new GoogleGenerativeAI(API_KEY);

export const geminiService = {
    // Exact implementation needed:
    analyzeReport: async (reportText, patientId) => {
        try {
            // If API key is placeholder, use mock
            if (API_KEY === 'YOUR_API_KEY_HERE') {
                await new Promise(r => setTimeout(r, 2000));
                return {
                    summary: "Patient shows signs of early-stage hypertension and elevated cholesterol. Immediate lifestyle intervention recommended.",
                    keyFindings: [
                        { finding: "Blood Pressure 145/90 (Stage 2 Hypertension)", confidence: 98 },
                        { finding: "LDL Cholesterol 160 mg/dL (High)", confidence: 95 },
                        { finding: "Normal Liver Function", confidence: 99 }
                    ],
                    suggestedActions: [
                        "Initiate Lisinopril 10mg daily",
                        "Refer to nutritionist for DASH diet",
                        "Schedule follow-up lipid panel in 3 months"
                    ]
                };
            }

            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const prompt = `
          Analyze the following medical report for a patient (ID: ${patientId}).
          Return a JSON object with this exact structure:
          {
            "summary": "Brief clinical summary",
            "keyFindings": [{"finding": "Finding text", "confidence": 0-100}],
            "suggestedActions": ["Action 1", "Action 2"]
          }
          
          Report:
          ${reportText}
        `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Clean up markdown code blocks if present
            const jsonStr = text.replace(/```json|```/g, '').trim();
            return JSON.parse(jsonStr);

        } catch (error) {
            console.error("Gemini Analysis Error:", error);
            // Fallback mock
            return {
                summary: "Analysis failed or service unavailable. Returning fallback data.",
                keyFindings: [{ finding: "Error processing report", confidence: 0 }],
                suggestedActions: ["Retry analysis", "Manual review required"]
            };
        }
    },

    getWellnessTip: async (vitals) => {
        // ... existing implementation or simplified ...
        if (API_KEY === 'YOUR_API_KEY_HERE') {
            await new Promise(r => setTimeout(r, 1000));
            return "Based on your recent higher heart rate, try incorporating 10 minutes of deep breathing exercises daily.";
        }
        // ... (Real call logic similar to above)
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const prompt = `Based on these vitals: ${JSON.stringify(vitals)}, provide a short, single-sentence wellness tip for the patient.`;
        const result = await model.generateContent(prompt);
        return result.response.text();
    },

    getChatResponse: async (message, history, context) => {
        if (API_KEY === 'YOUR_API_KEY_HERE') {
            await new Promise(r => setTimeout(r, 1000));
            return "I understand your concern. Could you tell me more about how you're feeling?";
        }
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        // Construct chat ...
        const chat = model.startChat({
            history: history,
            generationConfig: {
                maxOutputTokens: 100,
            },
        });

        // Add context to the message
        const msgWithContext = `[Context: ${context.role} for ${context.patientName}] ${message}`;
        const result = await chat.sendMessage(msgWithContext);
        return result.response.text();
    }
};
