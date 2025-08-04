// src/app/decks/[deckId]/study/page.tsx
import { db } from '@/db';
import { cardStates, cards } from '@/db/schema';
import { and, asc, eq, lte } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ReviewCard } from './review-card';

export default async function StudyPage({
  params: paramsPromise, // 为了清晰，我们重命名一下
}: {
  params: Promise<{ deckId: string }>; // 把类型也更新为 Promise
}) {
  const params = await paramsPromise; // 关键！在这里 await Promise
  const deckId = Number(params.deckId); // 现在可以安全地访问属性了

  // --- 使用 Drizzle Query Builder 进行重构 ---
  const results = await db
    .select() // 选择所有字段
    .from(cards) // 从 cards 表开始
    .leftJoin(cardStates, eq(cards.id, cardStates.cardId)) // 左连接 cardStates 表
    .where(
      and(
        eq(cards.deckId, deckId), // 条件1: deckId 必须匹配
        lte(cardStates.due, new Date()) // 条件2: due 时间必须是过去或现在
      )
    )
    .orderBy(asc(cardStates.due)) // 按 due 时间升序排序
    .limit(1); // 只取第一条记录

  // Drizzle join 的返回结果是 { cards: {...}, card_states: {...} } 的形式
  // 我们需要把它转换成 ReviewCard 组件期望的格式
  const nextCardToReview =
    results.length > 0
      ? {
        ...results[0].cards, // 展开 cards 表的所有字段
        state: results[0].card_states, // 将 card_states 对象赋值给 state 属性
      }
      : null;

  // 下面的 JSX 保持不变
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-4">
      {nextCardToReview && nextCardToReview.state ? (
        <ReviewCard card={nextCardToReview} />
      ) : (
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-2xl font-bold">太棒了！</h2>
          <p className="text-muted-foreground">
            当前卡片集的所有卡片都已复习完毕。
          </p>
          <Button asChild>
            <Link href={`/decks/${deckId}`}>返回卡片集</Link>
          </Button>
        </div>
      )}
    </div>
  );
}