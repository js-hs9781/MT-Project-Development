import { NextRequest, NextResponse } from 'next/server';

interface SpeechAnalysisRequest {
  transcript: string;
  prompt: string;
  expectedKeywords?: string[];
}

export async function POST(request: NextRequest) {
  try {
    const body: SpeechAnalysisRequest = await request.json();
    const { transcript, prompt, expectedKeywords } = body;

    const systemMessage = `You are an educational speech analyst. Analyze the student's verbal response and provide constructive feedback.

The student was asked: "${prompt}"

${
  expectedKeywords?.length
    ? `Key concepts they should have mentioned: ${expectedKeywords.join(', ')}`
    : ''
}

Provide brief, encouraging feedback (2-3 sentences) that:
1. Acknowledges what they did well
2. Suggests one area for improvement
3. Connects to the learning objectives`;

    // Check for AI provider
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
              content: `Student's response: "${transcript}"`,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`);
      }

      const data = await response.json();
      return NextResponse.json({
        analysis: data.content[0].text,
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
            { role: 'user', content: `Student's response: "${transcript}"` },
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
        analysis: data.choices[0].message.content,
        provider: 'openai',
      });
    } else {
      // Mock response for development
      const wordCount = transcript.split(/\s+/).length;
      const mentionedKeywords = expectedKeywords?.filter((kw) =>
        transcript.toLowerCase().includes(kw.toLowerCase())
      );

      let feedback = 'Good effort on your verbal response! ';
      if (wordCount > 30) {
        feedback += 'You provided a detailed explanation. ';
      } else {
        feedback += 'Consider expanding on your ideas with more details. ';
      }
      if (mentionedKeywords && mentionedKeywords.length > 0) {
        feedback += `You successfully mentioned key concepts like ${mentionedKeywords.join(', ')}.`;
      }

      return NextResponse.json({
        analysis: feedback,
        provider: 'mock',
      });
    }
  } catch (error) {
    console.error('Speech analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze speech' },
      { status: 500 }
    );
  }
}
