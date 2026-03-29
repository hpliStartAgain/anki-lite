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

export async function POST(req: Request) {
  try {
    const profile = await prisma.studyProfile.findFirst() || await prisma.studyProfile.create({
        data: {}
    });

    const recentLogs = await prisma.reviewLog.findMany({
      take: 50,
      orderBy: { reviewedAt: 'desc' },
      include: { card: { select: { cardType: true } } }
    });

    if (recentLogs.length === 0) {
       return NextResponse.json({ message: 'Not enough data to adjust plan yet.' });
    }

    const logStats = recentLogs.reduce((acc, log) => {
        const type = log.card.cardType;
        if (!acc[type]) acc[type] = { totalScore: 0, count: 0 };
        acc[type].totalScore += log.score;
        acc[type].count++;
        return acc;
    }, {} as Record<string, { totalScore: number, count: number }>);

    let statsString = '近期答题情况统计：\n';
    for (const [type, data] of Object.entries(logStats)) {
        statsString += `- 题型: ${type}, 平均分: ${(data.totalScore / data.count).toFixed(2)}\n`;
    }

    const { object } = await generateObject({
      model: openaiProvider(modelName),
      system: `你是一位 AI 学习护航教练。根据候选人近期的【答题记录平均分】和配置，结合防疲劳与循序渐进原则，给出接下来几天针对性的训练调整建议。`,
      prompt: `当前配置: 每日上限 ${profile.dailyLimit}题. 休息日 ${profile.restDays}. 轻松日 ${profile.lightDays}.\n\n${statsString}\n\n请输出分析结果。`,
      schema: z.object({
        analysisSnapshot: z.string().describe('一句话总结掌握程度，指出痛点'),
        advice: z.string().describe('具体的休息调整与专攻方向建议'),
        suggestedDailyLimit: z.number().describe('建议的新每日题目上限 (尽量不要让人有压力, 保持10-25之间)')
      }),
    });

    await prisma.studyProfile.update({
        where: { id: profile.id },
        data: {
           aiAdvice: `${object.analysisSnapshot} \n教练建议: ${object.advice}`,
           dailyLimit: object.suggestedDailyLimit,
        }
    });

    return NextResponse.json(object);
  } catch (error) {
    console.error('Failed to generate study plan adjustment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
