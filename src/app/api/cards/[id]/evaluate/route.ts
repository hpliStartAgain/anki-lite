import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const prisma = new PrismaClient();

const openaiProvider = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
});

const modelName = process.env.AI_MODEL_NAME || 'gpt-4o';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const cardId = resolvedParams.id;
    const body = await req.json();
    const { userAnswer } = body;

    const card = await prisma.card.findUnique({ where: { id: cardId } });
    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    if (!userAnswer) {
      return NextResponse.json({ error: 'User answer is required' }, { status: 400 });
    }

    // Call AI to evaluate based on referenceAnswer
    const { object } = await generateObject({
      model: openaiProvider(modelName),
      system: `你是一位最严苛的技术面试官。现在针对一道既往的技术题目，候选人进行了作答。你需要对比参考核心采分点，对该回答的准确度、深度和边界考量进行苛刻评估。你必须以 1 到 5 的整数打分（1=完全错误，3=部分正确，5=全面深入），并给出一针见血的反馈。`,
      prompt: `题目: ${card.question}\n核心采分点参考: ${card.referenceAnswer}\n候选人回答: ${userAnswer}\n\n请评估后严格输出符合 JSON schema 的结果。`,
      schema: z.object({
        score: z.number().int().min(1).max(5).describe('给出的评分 (1-5整数)'),
        feedback: z.string().describe('一针见血的反馈与拓展点')
      }),
    });

    const quality = object.score;
    // SM-2 Algorithm Calculation
    let newRepetition = card.repetition;
    let newInterval = card.interval;
    let newEaseFactor = card.easeFactor;

    if (quality < 3) {
      newRepetition = 0;
      newInterval = 1;
    } else {
      newEaseFactor = newEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      if (newEaseFactor < 1.3) newEaseFactor = 1.3;

      if (newRepetition === 0) {
        newInterval = 1;
      } else if (newRepetition === 1) {
        newInterval = 6;
      } else {
        newInterval = Math.round(newInterval * newEaseFactor);
      }
      newRepetition++;
    }

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + newInterval);

    // TODO: Verify against StudyProfile's restDays and defer if hit. 
    // Simplified logic: Just accept nextReviewDate.

    const updatedCard = await prisma.$transaction([
      prisma.card.update({
        where: { id: cardId },
        data: {
          interval: newInterval,
          repetition: newRepetition,
          easeFactor: newEaseFactor,
          nextReviewDate: nextReview,
          lastScore: quality,
          lastFeedback: object.feedback
        }
      }),
      prisma.reviewLog.create({
        data: {
          cardId: card.id,
          score: quality,
        }
      })
    ]);

    return NextResponse.json({
        evaluationInfo: object,
        updatedCard: updatedCard[0]
    });
  } catch (error) {
    console.error('Failed to evaluate card:', error);
    return NextResponse.json({ error: 'Internal server error evaluating card' }, { status: 500 });
  }
}
