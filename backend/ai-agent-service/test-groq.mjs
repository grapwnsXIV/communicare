import 'dotenv/config';
import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

async function testGroq() {
    try {
        const completion = await groq.chat.completions.create({
            model: 'openai/gpt-oss-120b',
            messages: [
                {
                    role: 'user',
                    content: `Summarize this functional symptom report:
                    Body Part: shoulder
                    Symptom: aching
                    Severity: mild`
                }
            ],

            temperature: 0.2,
            max_completion_tokens: 200
        });

        console.log('Groq response:');
        console.log(completion.choices[0].message?.content);
    } catch (error) {
        console.error('Groq API error:', error.message);
        process.exitCode = 1;
    }
}

testGroq();