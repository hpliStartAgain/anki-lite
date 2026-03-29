import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const today = new Date();
    // Simplified: Check if today is a rest day via StudyProfile
    const profile = await prisma.studyProfile.findFirst();
    let limit = profile?.dailyLimit || 20;
    
    // Day of week: 0(Sunday)-6(Saturday)
    const currentDayStr = `[${today.getDay()}]`;
    if (profile?.restDays.includes(currentDayStr)) {
       return NextResponse.json({ message: 'Rest day! Enjoy your day off.', cards: [] });
    }

    if (profile?.lightDays.includes(currentDayStr)) {
       limit = Math.max(1, Math.floor(limit / 2));
    }

    const cardsToReview = await prisma.card.findMany({
      where: {
        nextReviewDate: {
          lte: today,
        }
      },
      include: {
        topic: true
      },
      take: limit,
      orderBy: {
        nextReviewDate: 'asc'
      }
    });

    return NextResponse.json({ cards: cardsToReview, currentLimit: limit });
  } catch (error) {
    console.error('Failed to fetch review cards:', error);
    return NextResponse.json({ error: 'Failed to fetch review session' }, { status: 500 });
  }
}
