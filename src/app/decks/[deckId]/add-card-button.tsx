// src/app/decks/[deckId]/add-card-button.tsx
'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createCard } from '@/lib/actions';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';

export function AddCardButton({ deckId }: { deckId: number }) {
  const [isOpen, setIsOpen] = useState(false);

  // 使用 .bind 将 deckId 预先填入 createCard 函数
  const createCardWithDeckId = createCard.bind(null, deckId);
  
  const handleAction = async (formData: FormData) => {
    const result = await createCardWithDeckId(formData);
    if (result && !result.errors) {
      setIsOpen(false);
    }
    // TODO: Handle errors
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          添加新卡片
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form action={handleAction}>
          <DialogHeader>
            <DialogTitle>添加新卡片</DialogTitle>
            <DialogDescription>
              输入卡片的谜面和谜底。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Label htmlFor="question">谜面</Label>
            <Input id="question" name="question" required />

            <Label htmlFor="answer">谜底</Label>
            <Input id="answer" name="answer" required />
          </div>
          <DialogFooter>
            <Button type="submit">确认添加</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}