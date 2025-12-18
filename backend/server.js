const express = require('express');
const whoiser = require('whoiser');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/analyze', async (req, res) => {
    let { url } = req.body;
    console.log(`🔍 Received request for: ${url}`);

    try {
        // 1. URL Formatting (The Builder's Fix)
        if (!url.startsWith('http')) {
            url = 'https://' + url;
        }
        const domain = new URL(url).hostname;
        
        // 2. Fetch WHOIS (Stable v1 Syntax)
        const domainInfo = await whoiser(domain);
        let createdDate = "Unknown";
        for (const server in domainInfo) {
            const data = domainInfo[server];
            createdDate = data["Created Date"] || data["Creation Date"] || createdDate;
            if (createdDate !== "Unknown") break;
        }

        console.log(`📅 Domain Date: ${createdDate}`);

        // 3. Prompt Ollama
        const prompt = `Analyze this website as a security expert. 
        Domain: ${domain}, Created: ${createdDate}.
        If created recently, it is high risk. 
        Provide JSON only: {"score": 0-100, "status": "Safe/Suspicious/Dangerous", "reason": "why"}`;

        const response = await axios.post('http://127.0.0.1:11434/api/generate', {
            model: 'llama3.2:3b',
            prompt: prompt,
            stream: false,
            format: 'json'
        }).catch(err => {
            throw new Error("Ollama is not responding. Run 'ollama serve' in a terminal.");
        });

        const aiVerdict = JSON.parse(response.data.response);
        res.json({ technical: { domain, createdDate }, ai: aiVerdict });

    } catch (error) {
        console.error("❌ BACKEND ERROR DETAIL:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log('🚀 AuthentiScan Engine Online at http://localhost:3000'));