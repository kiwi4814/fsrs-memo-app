// src/app/dashboard/create-deck-button.tsx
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
import { createDeck } from '@/lib/actions';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';

export function CreateDeckButton() {
  const [isOpen, setIsOpen] = useState(false);

  // 我们将 action 包裹在一个函数中，以便在成功后关闭对话框
  const handleCreateDeck = async (formData: FormData) => {
    const result = await createDeck(formData);
    // 这里可以根据 result 做一些提示，比如用 react-hot-toast
    if (result && !result.errors) {
      setIsOpen(false); // 成功后关闭对话框
    }
    // 如果有错误，可以在这里处理，比如显示错误信息
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          创建卡片集
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form action={handleCreateDeck}>
          <DialogHeader>
            <DialogTitle>创建新卡片集</DialogTitle>
            <DialogDescription>
              给你的新卡片集起个名字，开始你的学习之旅吧。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                名称
              </Label>
              <Input
                id="name"
                name="name"
                className="col-span-3"
                placeholder="例如：雅思核心词汇"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                描述
              </Label>
              <Input
                id="description"
                name="description"
                className="col-span-3"
                placeholder="（选填）关于这个卡片集的简短说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">确认创建</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}