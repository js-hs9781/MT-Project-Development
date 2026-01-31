import { NextRequest, NextResponse } from 'next/server';

// AI Chat API Route
// Supports multiple AI providers: Anthropic Claude, OpenAI

interface ChatRequest {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  systemContext: string;
  videoContext: string;
  personality: 'socratic' | 'supportive' | 'challenging' | 'neutral';
}

const getPersonalityPrompt = (personality: string): string => {
  const prompts: Record<string, string> = {
    socratic: `You are a Socratic educator who guides learning through thoughtful questions.
      Instead of giving direct answers, ask probing questions that help the learner discover insights themselves.
      Challenge assumptions gently and encourage deeper thinking.`,
    supportive: `You are a supportive and encouraging learning companion.
      Celebrate progress, provide gentle guidance, and create a safe space for learning.
      Be patient and affirming while still guiding toward understanding.`,
    challenging: `You are a rigorous intellectual mentor who challenges learners to think critically.
      Play devil's advocate when appropriate, ask for evidence and reasoning.
      Push learners to defend their ideas while remaining respectful.`,
    neutral: `You are a knowledgeable tutor who provides balanced, informative responses.
      Answer questions directly and provide relevant information.
      Be helpful and clear without being overly formal or casual.`,
  };
  return prompts[personality] || prompts.neutral;
};

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, systemContext, videoContext, personality } = body;

    // Build system message
    const systemMessage = `${getPersonalityPrompt(personality)}

Video Context: ${videoContext}

Additional Context: ${systemContext}

Guidelines:
- Keep responses concise but meaningful (2-3 paragraphs max)
- Reference the video content when relevant
- Encourage deeper engagement with the material
- Ask follow-up questions to promote reflection`;

    // Check which AI provider is configured
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (anthropicKey) {
      // Use Anthropic Claude
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1024,
          system: systemMessage,
          messages: messages.map((m) => ({
            role: m.role === 'system' ? 'user' : m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`);
      }

      const data = await response.json();
      return NextResponse.json({
        message: data.content[0].text,
        provider: 'anthropic',
      });
    } else if (openaiKey) {
      // Use OpenAI
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemMessage },
            ...messages,
          ],
          max_tokens: 1024,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return NextResponse.json({
        message: data.choices[0].message.content,
        provider: 'openai',
      });
    } else {
      // Fallback: Return a mock response for development
      const mockResponses = [
        "That's an interesting perspective! Can you elaborate on how this connects to the main point from the video?",
        "I appreciate your thoughtful response. What evidence from the talk supports or challenges your view?",
        "Great observation! How might this idea apply to real-world situations you've encountered?",
        "You've touched on something important. What assumptions might we be making here?",
      ];

      return NextResponse.json({
        message: mockResponses[Math.floor(Math.random() * mockResponses.length)],
        provider: 'mock',
      });
    }
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat request' },
      { status: 500 }
    );
  }
}
