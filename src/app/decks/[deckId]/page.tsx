// src/app/decks/[deckId]/page.tsx
import { db } from '@/db';
import { decks, cards } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AddCardButton } from './add-card-button';

// 页面组件接收 params 参数，其中包含了动态路由的片段
export default async function DeckDetailPage({
  params: paramsPromise, // 同样地，重命名并等待
}: {
  params: Promise<{ deckId: string }>; // 更新类型
}) {
  const params = await paramsPromise; // await!
  const deckId = Number(params.deckId);

  // 根据 deckId 查询卡片集信息
  const deck = await db.query.decks.findFirst({
    where: eq(decks.id, deckId),
  });

  // 如果找不到卡片集，显示 404 页面
  if (!deck) {
    notFound();
  }

  // 根据 deckId 查询关联的卡片列表
  const cardList = await db.query.cards.findMany({
    where: eq(cards.deckId, deckId),
  });

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl">{deck.name}</h1>
                <p className="text-sm text-muted-foreground">{deck.description}</p>
            </div>
            <div className="flex gap-2"> {/* 用一个 div 包裹按钮 */}
                <Button asChild variant="outline">
                    <Link href={`/decks/${deck.id}/study`}>开始学习</Link>
                </Button>
                <AddCardButton deckId={deck.id} />
            </div>
        </div>

      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>谜面 (Question)</TableHead>
              <TableHead>谜底 (Answer)</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cardList.length > 0 ? (
              cardList.map((card) => (
                <TableRow key={card.id}>
                  <TableCell className="font-medium">{card.question}</TableCell>
                  <TableCell>{card.answer}</TableCell>
                  <TableCell className="text-right">
                    {/* 编辑/删除按钮以后放这里 */}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  暂无卡片，快添加一个吧！
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}