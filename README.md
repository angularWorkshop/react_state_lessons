# Уроки курса «React: управление состоянием» на edutec

> Это практика к курсу **[«React: управление состоянием» на edutec](https://courses.edutec.it.com/react-state/home)**. Теория, задания и встроенный редактор — на платформе: [courses.edutec.it.com](https://courses.edutec.it.com).

У каждого упражнения две ветки: `lesson-…` — стартовый код, он открывается в StackBlitz; `answer-…` — эталонное решение.
Тесты запускаются сами после загрузки StackBlitz.

## S01. Состояние в React без библиотек

### T01. Модель состояния: снимки и батчинг

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Устаревшие замыкания и функциональные обновления | `lesson-topic-01-exercise-01-stale-closures` | `answer-topic-01-exercise-01-stale-closures` |
| 2 | Батчинг и порядок обновлений | `lesson-topic-01-exercise-02-batching` | `answer-topic-01-exercise-02-batching` |

### T02. Где хранить состояние

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Вычисляемое состояние вместо копий | `lesson-topic-02-exercise-01-derived-state` | `answer-topic-02-exercise-01-derived-state` |
| 2 | Подъём и colocation: разбор формы-монолита | `lesson-topic-02-exercise-02-colocation` | `answer-topic-02-exercise-02-colocation` |

### T03. Сохранение и сброс состояния

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Сброс через key и позиция в дереве | `lesson-topic-03-exercise-01-key-reset` | `answer-topic-03-exercise-01-key-reset` |

### T04. useReducer всерьёз

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Действия как discriminated union и exhaustive-проверка | `lesson-topic-04-exercise-01-reducer-actions` | `answer-topic-04-exercise-01-reducer-actions` |
| 2 | Найди и исправь: ошибки в редьюсере | `lesson-topic-04-exercise-02-reducer-bugs` | `answer-topic-04-exercise-02-reducer-bugs` |

### T05. Иммутабельность

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Вложенные обновления: вручную и через Immer | `lesson-topic-05-exercise-01-immer` | `answer-topic-05-exercise-01-immer` |

## S02. Context и внешние сторы

### T06. Context правильно

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Разделение state и dispatch, стабильное value | `lesson-topic-06-exercise-01-context-split` | `answer-topic-06-exercise-01-context-split` |
| 2 | Найди и исправь: шторм ререндеров | `lesson-topic-06-exercise-02-context-rerenders` | `answer-topic-06-exercise-02-context-rerenders` |

### T07. useSyncExternalStore

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Свой мини-стор на useSyncExternalStore | `lesson-topic-07-exercise-01-external-store` | `answer-topic-07-exercise-01-external-store` |
| 2 | Подписка на API браузера: online, matchMedia, storage | `lesson-topic-07-exercise-02-browser-stores` | `answer-topic-07-exercise-02-browser-stores` |

### T08. Селекторы поверх контекста

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Контекст с подпиской на часть состояния | `lesson-topic-08-exercise-01-context-selectors` | `answer-topic-08-exercise-01-context-selectors` |

### T09. Нормализация данных

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Нормализация вложенного ответа API | `lesson-topic-09-exercise-01-normalize` | `answer-topic-09-exercise-01-normalize` |
| 2 | Селекторы поверх нормализованных данных | `lesson-topic-09-exercise-02-normalized-selectors` | `answer-topic-09-exercise-02-normalized-selectors` |

## S03. Zustand

### T10. Основы Zustand

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Стор, действия, get и set | `lesson-topic-10-exercise-01-zustand-store` | `answer-topic-10-exercise-01-zustand-store` |
| 2 | Селекторы и useShallow | `lesson-topic-10-exercise-02-zustand-selectors` | `answer-topic-10-exercise-02-zustand-selectors` |

### T11. Архитектура стора

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Слайсы | `lesson-topic-11-exercise-01-zustand-slices` | `answer-topic-11-exercise-01-zustand-slices` |
| 2 | Стор вне React: getState, subscribe, transient-обновления | `lesson-topic-11-exercise-02-zustand-outside-react` | `answer-topic-11-exercise-02-zustand-outside-react` |

### T12. Middleware

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | persist: partialize, версии и миграции | `lesson-topic-12-exercise-01-zustand-persist` | `answer-topic-12-exercise-01-zustand-persist` |
| 2 | devtools и immer | `lesson-topic-12-exercise-02-zustand-devtools-immer` | `answer-topic-12-exercise-02-zustand-devtools-immer` |

### T13. Асинхронность и изолированные сторы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Загрузка, ошибки и отмена запросов | `lesson-topic-13-exercise-01-zustand-async` | `answer-topic-13-exercise-01-zustand-async` |
| 2 | Стор на экземпляр компонента и сброс в тестах | `lesson-topic-13-exercise-02-zustand-scoped` | `answer-topic-13-exercise-02-zustand-scoped` |

## S04. Redux Toolkit: основы

### T14. Store и слайсы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | createSlice и типизированные хуки | `lesson-topic-14-exercise-01-rtk-slice` | `answer-topic-14-exercise-01-rtk-slice` |
| 2 | prepare, extraReducers и связь слайсов | `lesson-topic-14-exercise-02-rtk-extra-reducers` | `answer-topic-14-exercise-02-rtk-extra-reducers` |

### T15. Селекторы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | createSelector и мемоизация | `lesson-topic-15-exercise-01-rtk-create-selector` | `answer-topic-15-exercise-01-rtk-create-selector` |
| 2 | Параметрические селекторы и фабрики | `lesson-topic-15-exercise-02-rtk-selector-factories` | `answer-topic-15-exercise-02-rtk-selector-factories` |

### T16. createEntityAdapter

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | CRUD через адаптер | `lesson-topic-16-exercise-01-entity-crud` | `answer-topic-16-exercise-01-entity-crud` |
| 2 | Сортировка и селекторы адаптера | `lesson-topic-16-exercise-02-entity-sorting` | `answer-topic-16-exercise-02-entity-sorting` |

### T17. createAsyncThunk

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Статусы и ошибки | `lesson-topic-17-exercise-01-thunk-status` | `answer-topic-17-exercise-01-thunk-status` |
| 2 | Отмена, condition и rejectWithValue | `lesson-topic-17-exercise-02-thunk-cancel` | `answer-topic-17-exercise-02-thunk-cancel` |

## S05. Redux Toolkit: продвинутое

### T18. Listener middleware

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Автосохранение | `lesson-topic-18-exercise-01-listener-autosave` | `answer-topic-18-exercise-01-listener-autosave` |
| 2 | Debounce и отмена через take и condition | `lesson-topic-18-exercise-02-listener-debounce` | `answer-topic-18-exercise-02-listener-debounce` |

### T19. Свой middleware

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Логирование и undo/redo | `lesson-topic-19-exercise-01-undo-redo` | `answer-topic-19-exercise-01-undo-redo` |

### T20. Тестируемый Redux

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Найди и исправь: ошибки в слайсах и селекторах | `lesson-topic-20-exercise-01-rtk-bugs` | `answer-topic-20-exercise-01-rtk-bugs` |
| 2 | Фабрика стора и renderWithProviders | `lesson-topic-20-exercise-02-rtk-test-setup` | `answer-topic-20-exercise-02-rtk-test-setup` |

## S06. RTK Query

### T21. Запросы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | createApi, эндпоинты и хуки | `lesson-topic-21-exercise-01-rtkq-create-api` | `answer-topic-21-exercise-01-rtkq-create-api` |
| 2 | transformResponse и selectFromResult | `lesson-topic-21-exercise-02-rtkq-transform` | `answer-topic-21-exercise-02-rtkq-transform` |

### T22. Кэш и инвалидация

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Кэш и теги | `lesson-topic-22-exercise-01-rtk-query` | `answer-topic-22-exercise-01-rtk-query` |
| 2 | Теги с id и точечная инвалидация | `lesson-topic-22-exercise-02-rtkq-tag-ids` | `answer-topic-22-exercise-02-rtkq-tag-ids` |

### T23. Обновление кэша

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Оптимистичное обновление и откат | `lesson-topic-23-exercise-01-rtkq-optimistic` | `answer-topic-23-exercise-01-rtkq-optimistic` |
| 2 | Пессимистичное обновление и upsert | `lesson-topic-23-exercise-02-rtkq-pessimistic` | `answer-topic-23-exercise-02-rtkq-pessimistic` |

### T24. Пагинация и polling

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Склейка страниц, polling и prefetch | `lesson-topic-24-exercise-01-rtkq-pagination` | `answer-topic-24-exercise-01-rtkq-pagination` |

### T25. Свой baseQuery

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Обновление токена и повтор запроса | `lesson-topic-25-exercise-01-rtkq-reauth` | `answer-topic-25-exercise-01-rtkq-reauth` |

## S07. Jotai

### T26. Атомы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Атомы, производные и атомы-действия | `lesson-topic-26-exercise-01-jotai-atoms` | `answer-topic-26-exercise-01-jotai-atoms` |
| 2 | Записываемые производные атомы | `lesson-topic-26-exercise-02-jotai-writable-derived` | `answer-topic-26-exercise-02-jotai-writable-derived` |

### T27. Асинхронные атомы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Async-атомы, Suspense и loadable | `lesson-topic-27-exercise-01-jotai-async` | `answer-topic-27-exercise-01-jotai-async` |

### T28. Хранение и Provider

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | atomWithStorage | `lesson-topic-28-exercise-01-jotai-storage` | `answer-topic-28-exercise-01-jotai-storage` |

### T29. Коллекции

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Списки через splitAtom | `lesson-topic-29-exercise-01-jotai-split-atom` | `answer-topic-29-exercise-01-jotai-split-atom` |

## S08. TanStack Query

### T30. Ключи и кэш

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Ключи запросов | `lesson-topic-30-exercise-01-query-keys` | `answer-topic-30-exercise-01-query-keys` |
| 2 | staleTime, gcTime и политика перезапросов | `lesson-topic-30-exercise-02-tq-stale-time` | `answer-topic-30-exercise-02-tq-stale-time` |

### T31. Мутации

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Инвалидация и setQueryData | `lesson-topic-31-exercise-01-tq-invalidate` | `answer-topic-31-exercise-01-tq-invalidate` |
| 2 | Оптимистичное обновление с откатом | `lesson-topic-31-exercise-02-tq-optimistic` | `answer-topic-31-exercise-02-tq-optimistic` |

### T32. Пагинация

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Постраничная загрузка и placeholderData | `lesson-topic-32-exercise-01-tq-paginated` | `answer-topic-32-exercise-01-tq-paginated` |
| 2 | useInfiniteQuery | `lesson-topic-32-exercise-02-tq-infinite` | `answer-topic-32-exercise-02-tq-infinite` |

### T33. Зависимые запросы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | enabled, цепочки запросов и select | `lesson-topic-33-exercise-01-tq-dependent` | `answer-topic-33-exercise-01-tq-dependent` |

### T34. Prefetch и Suspense

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | queryOptions и prefetch | `lesson-topic-34-exercise-01-tq-prefetch` | `answer-topic-34-exercise-01-tq-prefetch` |
| 2 | useSuspenseQuery и Error Boundary | `lesson-topic-34-exercise-02-tq-suspense` | `answer-topic-34-exercise-02-tq-suspense` |

## S09. Формы и React 19

### T35. Actions

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | useActionState: сценарий отправки | `lesson-topic-35-exercise-01-use-action-state` | `answer-topic-35-exercise-01-use-action-state` |
| 2 | useOptimistic | `lesson-topic-35-exercise-02-use-optimistic` | `answer-topic-35-exercise-02-use-optimistic` |

### T36. React Hook Form

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Валидация на Zod и ошибки с сервера | `lesson-topic-36-exercise-01-rhf-zod` | `answer-topic-36-exercise-01-rhf-zod` |
| 2 | useFieldArray | `lesson-topic-36-exercise-02-rhf-field-array` | `answer-topic-36-exercise-02-rhf-field-array` |

## S10. URL и браузер как состояние

### T37. Search params

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Фильтры, сортировка и пагинация в URL | `lesson-topic-37-exercise-01-url-filters` | `answer-topic-37-exercise-01-url-filters` |
| 2 | Поиск с useDeferredValue и синхронизацией URL | `lesson-topic-37-exercise-02-url-search` | `answer-topic-37-exercise-02-url-search` |

### T38. Синхронизация вкладок

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | storage, BroadcastChannel и черновики | `lesson-topic-38-exercise-01-tab-sync` | `answer-topic-38-exercise-01-tab-sync` |

## S11. Машины состояний

### T39. Автоматы без библиотек

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Конечный автомат на редьюсере и guards | `lesson-topic-39-exercise-01-fsm-reducer` | `answer-topic-39-exercise-01-fsm-reducer` |

### T40. XState v5

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | createMachine, useMachine, context и guards | `lesson-topic-40-exercise-01-xstate-machine` | `answer-topic-40-exercise-01-xstate-machine` |
| 2 | invoke, fromPromise и дочерние акторы | `lesson-topic-40-exercise-02-xstate-actors` | `answer-topic-40-exercise-02-xstate-actors` |

## S12. Итоговые проекты

### T41. Выбор инструмента

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Одна фича на Zustand, RTK и Jotai | `lesson-topic-41-exercise-01-three-stores` | `answer-topic-41-exercise-01-three-stores` |

### T42. Итоговое приложение

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Слой данных: TanStack Query и URL | `lesson-topic-42-exercise-01-capstone-data` | `answer-topic-42-exercise-01-capstone-data` |
| 2 | Клиентское состояние, формы и оптимистичный UI | `lesson-topic-42-exercise-02-capstone-client` | `answer-topic-42-exercise-02-capstone-client` |
