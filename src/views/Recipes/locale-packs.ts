import type { HazeStrings } from '@/lib';

import { createStrings, defaultStrings } from '@/lib';

export const frPack: HazeStrings = createStrings(defaultStrings, {
  chatInput: {
    placeholder: 'Écrire un message…',
    send: 'Envoyer',
  },
  empty: {
    description: 'Aucune donnée',
  },
  tagInput: {
    placeholder: 'Ajouter un tag',
  },
});

export const arPack: HazeStrings = createStrings(defaultStrings, {
  chatInput: {
    placeholder: 'اكتب رسالة…',
    send: 'إرسال',
  },
  empty: {
    description: 'لا توجد بيانات',
  },
  tagInput: {
    placeholder: 'أضف وسمًا',
    tagCount: '{count} وسوم',
    tagCountSingular: 'وسم واحد',
  },
});
