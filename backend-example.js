/**
 * Example Backend API (Node.js/Express)
 * 
 * WHY: Shows how to structure the backend API that the app expects.
 * This is a reference implementation - you can use Node.js, FastAPI, or any framework.
 * 
 * To use: Install dependencies and run:
 * npm install express cors dotenv
 * node backend-example.js
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// WHY: Environment variables for API keys (never hardcode!)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

/**
 * Chat endpoint
 * WHY: Matches the API contract expected by AIService.ts
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model = 'gpt-4', temperature = 0.7 } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
    }

    // WHY: Forward to OpenAI (or your preferred LLM provider)
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API Error:', error);
      return res.status(response.status).json({ error: 'AI service error' });
    }

    const data = await response.json();
    const aiMessage = data.choices[0]?.message?.content || 'Sorry, I could not generate a response.';

    // WHY: Return in the format expected by AIService.ts
    res.json({ message: aiMessage });
  } catch (error) {
    console.error('Backend error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});

