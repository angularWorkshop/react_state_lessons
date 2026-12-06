import type { Board } from './types';

export const INITIAL_BOARD: Board = {
  columns: [
    {
      id: 'todo',
      title: 'To do',
      cards: [
        {
          id: 'c1',
          title: 'Write spec',
          labels: ['docs'],
          checklist: [
            { id: 'i1', text: 'Outline', done: false },
            { id: 'i2', text: 'Review', done: false },
          ],
        },
        { id: 'c2', title: 'Set up CI', labels: [], checklist: [] },
      ],
    },
    {
      id: 'doing',
      title: 'In progress',
      cards: [
        {
          id: 'c3',
          title: 'Build board',
          labels: ['ui'],
          checklist: [{ id: 'i3', text: 'Columns', done: true }],
        },
      ],
    },
    { id: 'done', title: 'Done', cards: [] },
  ],
};
