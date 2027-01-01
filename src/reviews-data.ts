import type { Review } from './types/review.js';

export const reviews: readonly Review[] = [
  {
    id: 'rev-1',
    exerciseId: 'ex-1',
    author: 'Олександр',
    rating: 5,
    comment:
      'Чудова базова вправа. Якщо контролювати негативну фазу, м’язи вмикаються набагато краще.',
    createdAt: '2026-10-02',
  },
  {
    id: 'rev-2',
    exerciseId: 'ex-1',
    author: 'Ірина',
    rating: 4,
    comment:
      'Спочатку було важко тримати правильне положення лопаток, але опис техніки дуже допоміг.',
    createdAt: '2026-10-05',
  },
  {
    id: 'rev-3',
    exerciseId: 'ex-2',
    author: 'Максим',
    rating: 5,
    comment:
      'Один із найкращих рухів для сили й стабільності корпусу. Головне — не поспішати з вагою.',
    createdAt: '2026-10-08',
  },
  {
    id: 'rev-4',
    exerciseId: 'ex-2',
    author: 'Дмитро',
    rating: 4,
    comment:
      'Роблю 4 підходи по 8 повторень на початку тренування. Поперек не втомлюється, якщо тримати прес.',
    createdAt: '2026-10-12',
  },
  {
    id: 'rev-5',
    exerciseId: 'ex-3',
    author: 'Анна',
    rating: 5,
    comment:
      'Ідеально підійшла для домашніх тренувань, добре відчувається цільова група м’язів.',
    createdAt: '2026-10-15',
  },
  {
    id: 'rev-6',
    exerciseId: 'ex-3',
    author: 'Богдан',
    rating: 4,
    comment:
      'На останніх повтореннях добре пече. Рекомендую робити коротку паузу в піковій точці.',
    createdAt: '2026-10-19',
  },
];
