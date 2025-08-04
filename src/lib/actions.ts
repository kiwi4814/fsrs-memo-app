// src/lib/actions.ts
'use server';

import { db } from '@/db';
import { decks } from '@/db/schema';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { cards, cardStates } from '@/db/schema'; 
import { fsrs, Card as FSRS_Card, Rating } from '@/lib/fsrs'; 
import { notFound } from 'next/navigation';

// 使用 Zod 定义表单数据的 schema，用于校验
const createDeckSchema = z.object({
  name: z.string().min(1, { message: '卡片集名称不能为空' }).max(100),
  description: z.string().max(255).optional(),
});

// 定义 Server Action 函数
export async function createDeck(formData: FormData) {
  // 1. 从 FormData 中提取数据
  const rawData = {
    name: formData.get('name') as string,
    description: formData.get('description') as string,
  };

  // 2. 使用 Zod 校验数据
  const validatedFields = createDeckSchema.safeParse(rawData);

  if (!validatedFields.success) {
    // 如果校验失败，返回错误信息
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: '数据校验失败',
    };
  }

  // 3. 将数据写入数据库
  try {
    await db.insert(decks).values({
      name: validatedFields.data.name,
      description: validatedFields.data.description,
      // userId 字段我们以后做用户认证时再加
    });
  } catch (error) {
    return {
      message: '数据库操作失败',
    };
  }

  // 4. 清除缓存并触发页面重新渲染
  revalidatePath('/dashboard');

  // 可以返回一个成功信息
  return { message: '成功创建卡片集！' };
}

const createCardSchema = z.object({
  question: z.string().min(1, '谜面不能为空'),
  answer: z.string().min(1, '谜底不能为空'),
});

export async function createCard(deckId: number, formData: FormData) {
  const rawData = {
    question: formData.get('question') as string,
    answer: formData.get('answer') as string,
  };

  const validatedFields = createCardSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  try {
    // 使用事务来确保 card 和 cardState 被同时创建
    await db.transaction(async (tx) => {
      const [newCard] = await tx
        .insert(cards)
        .values({
          deckId: deckId,
          question: validatedFields.data.question,
          answer: validatedFields.data.answer,
        })
        .returning({ id: cards.id });

      // 为新卡片创建初始 FSRS 状态
      await tx.insert(cardStates).values({
        cardId: newCard.id,
        due: new Date(), // 新卡片立即到期，可以马上学习
        stability: 0,
        difficulty: 0,
        elapsedDays: 0,
        scheduledDays: 0,
        reps: 0,
        lapses: 0,
        state: 0, // 0: new
      });
    });
  } catch (error) {
    return { message: '数据库操作失败' };
  }

  // 清除当前详情页的缓存
  revalidatePath(`/decks/${deckId}`);
  return { message: '成功创建卡片！' };
}

export async function rateCard(cardId: number, rating: Rating) {
  // 1. 从数据库获取卡片及其当前状态
  const cardData = await db.query.cards.findFirst({
    where: eq(cards.id, cardId),
    with: {
      state: true,
    },
  });

  if (!cardData || !cardData.state) {
    // 如果找不到卡片或状态，这是异常情况
    notFound();
  }

  // 2. 将数据库中的数据转换为 FSRS 库所需的 Card 对象格式
  const card: FSRS_Card = {
    ...cardData,
    state: cardData.state.state, // FSRS 库需要数字枚举，而不是我们的文本类型
    due: cardData.state.due,
    stability: cardData.state.stability,
    difficulty: cardData.state.difficulty,
    elapsed_days: cardData.state.elapsedDays,
    scheduled_days: cardData.state.scheduledDays,
    reps: cardData.state.reps,
    lapses: cardData.state.lapses,
    last_review: cardData.state.lastReview,
  };

  // 3. 调用 FSRS 算法核心
  const now = new Date();
  // fsrs.repeat 会返回一个包含所有四种可能评分结果的对象
  const scheduling_cards = fsrs.repeat(card, now);

  // 4. 从返回结果中，根据用户的评分，选取对应的新状态
  // scheduling_cards 的 key 是 Rating 枚举 (Again, Hard, Good, Easy)
  const newCardState = scheduling_cards[rating];

  // 5. 更新数据库
  await db
    .update(cardStates)
    .set({
      // 从 newCardState 对象中提取更新后的值
      due: newCardState.due,
      stability: newCardState.stability,
      difficulty: newCardState.difficulty,
      elapsedDays: newCardState.elapsed_days,
      scheduledDays: newCardState.scheduled_days,
      reps: newCardState.reps,
      lapses: newCardState.lapses,
      state: newCardState.state,
      lastReview: now,
    })
    .where(eq(cardStates.cardId, cardId));

  // 6. 刷新学习页面，以便加载下一张卡片或显示完成信息
  revalidatePath(`/decks/${cardData.deckId}/study`);
}