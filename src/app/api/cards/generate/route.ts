import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const prisma = new PrismaClient();

// Compatibility for OpenAI-like endpoints
const openaiProvider = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
});

// Using a standard model name, often overridden by environment
const modelName = process.env.AI_MODEL_NAME || 'gpt-4o';

export async function POST(req: Request) {
  try {
    const { topicId, cardType = 'PRINCIPLE', count = 1 } = await req.json();

    if (!topicId) {
      return NextResponse.json({ error: 'topicId is required' }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    // Determine prompt based on cardType
    let specificPrompt = '';
    if (cardType === 'PRINCIPLE') {
      specificPrompt = '侧重底层原理、执行机制、八股文核心点，考察深度。';
    } else if (cardType === 'ALGORITHM') {
      specificPrompt = '要求生成具体的算法逻辑题，要求参考标准里附带时空复杂度分析与边界 Case（重在核心思路伪代码）。';
    } else if (cardType === 'SYSTEM_DESIGN') {
      specificPrompt = '给出一个系统设计场景（如高并发/大容量业务场景），要求参考答案拆解为 QPS预估、存储选型、柔性可用、架构分层。';
    }

    const { object } = await generateObject({
      model: openaiProvider(modelName),
      system: `你是一位拥有 10 年以上经验的高级技术面试官，以严谨专业著称。你的任务是根据候选人提供的知识栈生成一道具有深度、考察底层原理或实际场景解决能力的开放式面试题。${specificPrompt}`,
      prompt: `主题：${topic.name}\n如果主题有补充描述：${topic.description || '无'}\n\n请严格按照 JSON 格式输出一道质量极高的面试题。`,
      schema: z.object({
        question: z.string().describe('面试题内容干货呈现'),
        referenceAnswer: z.string().describe('核心采分点、关键技术边界条件等')
      }),
    });

    const card = await prisma.card.create({
      data: {
        topicId: topic.id,
        cardType: cardType.toUpperCase(),
        question: object.question,
        referenceAnswer: object.referenceAnswer
      }
    });

    return NextResponse.json(card, { status: 201 });
  } catch (error) {
    console.error('Error generating card:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
