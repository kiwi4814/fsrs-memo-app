// src/app/decks/[deckId]/study/review-card.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { rateCard } from '@/lib/actions';
import { Rating } from '@/lib/fsrs';
import type { cards as CardsTable, cardStates as CardStatesTable } from '@/db/schema';
import { useState } from 'react';

// 定义我们从页面接收的卡片数据类型
type ReviewCardProps = {
  card: typeof CardsTable.$inferSelect & {
    state: typeof CardStatesTable.$inferSelect | null;
  };
};

export function ReviewCard({ card }: ReviewCardProps) {
  const [isAnswerShown, setIsAnswerShown] = useState(false);

  // 创建一个 pre-bound 的 action，这样我们就不需要在 form 里传递 cardId 了
  const rateCardWithId = (rating: Rating) => {
    // 我们不需要等待这个 action 完成，因为 revalidatePath 会自动刷新页面
    rateCard(card.id, rating);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>问题</CardTitle>
      </CardHeader>
      <CardContent className="min-h-[120px] text-lg">
        <p>{card.question}</p>

        {isAnswerShown && (
          <>
            <hr className="my-4" />
            <p className="text-muted-foreground">{card.answer}</p>
          </>
        )}
      </CardContent>

      <div className="flex justify-center p-6">
        {!isAnswerShown ? (
          <Button onClick={() => setIsAnswerShown(true)}>显示答案</Button>
        ) : (
          <div className="grid grid-cols-4 gap-2 w-full">
            <Button variant="destructive" onClick={() => rateCardWithId(Rating.Again)}>
              忘记 (Again)
            </Button>
            <Button variant="outline" onClick={() => rateCardWithId(Rating.Hard)}>
              困难 (Hard)
            </Button>
            <Button variant="outline" onClick={() => rateCardWithId(Rating.Good)}>
              良好 (Good)
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => rateCardWithId(Rating.Easy)}>
              简单 (Easy)
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}