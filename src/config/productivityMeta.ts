export type ProductivityToolSlug =
  | 'todo'
  | 'calendar'
  | 'ledger'
  | 'habits'
  | 'focus';

export type ProductivityIconKey =
  | 'check-square'
  | 'calendar'
  | 'wallet'
  | 'target'
  | 'timer';

export interface ProductivityToolMeta {
  slug: ProductivityToolSlug;
  id: string;
  path: string;
  subCategory: string;
  icon: ProductivityIconKey;
  keywords: string[];
  related: ProductivityToolSlug[];
}

export const PRODUCTIVITY_TOOL_SLUGS: ProductivityToolSlug[] = [
  'todo',
  'calendar',
  'ledger',
  'habits',
  'focus',
];

export const PRODUCTIVITY_SUITE_TOOLS: ProductivityToolMeta[] = [
  {
    slug: 'todo',
    id: 'prod-todo',
    path: '/platform/productivity/todo',
    subCategory: 'todo',
    icon: 'check-square',
    related: ['calendar', 'habits', 'focus'],
    keywords: [
      '할 일',
      '할일',
      '업무 관리',
      '투두',
      '투두리스트',
      '칸반',
      'todo',
      'task manager',
      'kanban',
      'to-do list',
      'aufgaben',
      'タスク管理',
      '待办事项',
      'tâches',
      'tarefas',
      'tareas',
    ],
  },
  {
    slug: 'calendar',
    id: 'prod-calendar',
    path: '/platform/productivity/calendar',
    subCategory: 'schedule',
    icon: 'calendar',
    related: ['todo', 'habits', 'focus'],
    keywords: [
      '일정',
      '일정 관리',
      '주간 계획표',
      '스케줄',
      '캘린더',
      '시간표',
      'calendar',
      'weekly planner',
      'schedule',
      'kalender',
      '週間スケジュール',
      '日程表',
      'calendrier',
      'agenda',
    ],
  },
  {
    slug: 'ledger',
    id: 'prod-ledger',
    path: '/platform/productivity/ledger',
    subCategory: 'ledger',
    icon: 'wallet',
    related: ['todo', 'habits', 'calendar'],
    keywords: [
      '가계부',
      '수입 지출',
      '지출 관리',
      '예산 관리',
      '월별 가계부',
      'expense tracker',
      'budget',
      'ledger',
      'haushaltsbuch',
      '家計簿',
      '记账本',
      'budget mensuel',
      'controle financeiro',
      'gastos',
    ],
  },
  {
    slug: 'habits',
    id: 'prod-habits',
    path: '/platform/productivity/habits',
    subCategory: 'habits',
    icon: 'target',
    related: ['todo', 'focus', 'calendar'],
    keywords: [
      '습관',
      '습관 관리',
      '습관 트래커',
      '목표 관리',
      '연속 달성',
      '루틴',
      'habit tracker',
      'goal tracker',
      'gewohnheiten',
      '習慣トラッカー',
      '习惯打卡',
      'habitudes',
      'hábitos',
    ],
  },
  {
    slug: 'focus',
    id: 'prod-focus',
    path: '/platform/productivity/focus',
    subCategory: 'focus',
    icon: 'timer',
    related: ['todo', 'habits', 'calendar'],
    keywords: [
      '집중 타이머',
      '뽀모도로',
      '포모도로',
      '시간 관리',
      '공부 타이머',
      '업무 타이머',
      'pomodoro',
      'focus timer',
      'fokus-timer',
      'ポモドーロ',
      '番茄钟',
      'minuteur pomodoro',
      'temporizador',
    ],
  },
];

export function isProductivityToolSlug(value: string): value is ProductivityToolSlug {
  return PRODUCTIVITY_TOOL_SLUGS.includes(value as ProductivityToolSlug);
}

export function getProductivityToolMetaBySlug(
  slug: string
): ProductivityToolMeta | undefined {
  return PRODUCTIVITY_SUITE_TOOLS.find((t) => t.slug === slug);
}
