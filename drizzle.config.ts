// drizzle.config.ts

import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle', // 存放 migration 文件的目录
  dialect: 'postgresql', // 指定数据库类型
  dbCredentials: {
    // 告诉 drizzle-kit 从 .env.local 文件里读取数据库链接
    url: process.env.POSTGRES_URL!,
  },
});