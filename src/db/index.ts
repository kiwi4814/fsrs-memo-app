// src/db/index.ts
import { drizzle } from 'drizzle-orm/vercel-postgres';
import { sql } from '@vercel/postgres';
import * as schema from './schema'; // 导入我们定义的 schema

// 关键：创建并导出 db 实例
// drizzle() 函数会使用 Vercel Postgres SDK 提供的 sql 连接
// 并将我们的 schema 关联起来，这样我们就能进行类型安全的数据库操作了
export const db = drizzle(sql, { schema });