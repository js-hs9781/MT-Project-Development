import { NextRequest, NextResponse } from 'next/server';

interface ReflectionFeedbackRequest {
  reflection: string;
  prompt: string;
  guidingQuestions: string[];
}

export async function POST(request: NextRequest) {
  try {
    const body: ReflectionFeedbackRequest = await request.json();
    const { reflection, prompt, guidingQuestions } = body;

    const systemMessage = `You are a thoughtful educational mentor providing feedback on student reflections.

The student was asked to reflect on: "${prompt}"

${
  guidingQuestions.length
    ? `Guiding questions provided:\n${guidingQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
    : ''
}

Provide constructive feedback (3-4 sentences) that:
1. Highlights specific insights from their reflection
2. Notes connections they made to the material
3. Suggests a thought-provoking question for deeper exploration
4. Maintains an encouraging and supportive tone`;

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (anthropicKey) {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 512,
          system: systemMessage,
          messages: [
            {
              role: 'user',
              content: `Student's reflection:\n\n"${reflection}"`,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`);
      }

      const data = await response.json();
      return NextResponse.json({
        feedback: data.content[0].text,
        provider: 'anthropic',
      });
    } else if (openaiKey) {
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
            { role: 'user', content: `Student's reflection:\n\n"${reflection}"` },
          ],
          max_tokens: 512,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return NextResponse.json({
        feedback: data.choices[0].message.content,
        provider: 'openai',
      });
    } else {
      // Mock response
      const wordCount = reflection.split(/\s+/).length;
      let feedback =
        'Thank you for sharing your thoughtful reflection! ';

      if (wordCount > 100) {
        feedback +=
          'You provided a comprehensive response that shows deep engagement with the material. ';
      } else {
        feedback +=
          'You touched on some interesting points. Consider exploring these ideas further. ';
      }

      feedback +=
        'As you continue learning, think about how these concepts connect to your personal experiences and other things you\'ve learned.';

      return NextResponse.json({
        feedback,
        provider: 'mock',
      });
    }
  } catch (error) {
    console.error('Reflection feedback error:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback' },
      { status: 500 }
    );
  }
}
