// src/lib/fsrs.ts
import { FSRS, Rating, State, Card, DECAY, FACTOR } from 'fsrs.js';

// 你可以根据需要调整 FSRS 的参数，但通常默认值就很好
// 这些参数会影响算法的行为
const fsrs_params = {
  request_retention: 0.9,
  maximum_interval: 36500,
  w: [
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18,
    0.05, 0.34, 1.26, 0.29, 2.61,
  ],
  enable_fuzz: true,
};

// 导出一个 FSRS 实例，方便在别处调用
export const fsrs = new FSRS(fsrs_params);

// 导出类型，方便在其他地方使用
// 我们从 fsrs.js 库中重新导出这些类型，以便项目统一从这里导入
// 分开导出：一个导出值，一个导出纯类型
export { Rating };
export type { Card, State };