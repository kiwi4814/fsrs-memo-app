// src/app/dashboard/page.tsx
import { db } from '@/db';
import { CreateDeckButton } from './create-deck-button';
import Link from 'next/link';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default async function DashboardPage() {
  // 将页面变成 async 函数，直接在这里获取数据
  const decks = await db.query.decks.findMany();

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">仪表盘</h1>
        <CreateDeckButton />
      </div>

      {decks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <Link href={`/decks/${deck.id}`} key={deck.id}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader>
                  <CardTitle>{deck.name}</CardTitle>
                  <CardDescription>
                    {deck.description || '暂无描述'}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div
          className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <h3 className="text-2xl font-bold tracking-tight">
              你还没有创建任何卡片集
            </h3>
            <p className="text-sm text-muted-foreground">
              点击右上角按钮，开启你的记忆之旅吧！
            </p>
          </div>
        </div>
      )}
    </main>
  );
}