# AGENTS.md — индексация проекта для AI-агентов

Этот файл даёт AI-агентам (Claude Code, DeepSeek, GitHub Copilot, Cursor и др.)
быстрый и точный контекст о проекте. Читайте его перед изменением кода.

## Что это за проект

`gasofly` — браузерная игра (шарик, верёвка, кубы, лабиринт) на **TypeScript**.
Логика (модель) и отрисовка (view) разделены и работают независимо через
собственные state-машины, связанные общим `commonData`.

## Технологический стек

- **TypeScript** (strict, `ES2020`, bundler mode)
- **Vite** (dev-сервер, сборка, алиас `@/` → `src/`)
- **Matter.js** (`^0.20.0`) — физика
- **Prettier** (tabs, `useTabs: true`, `tabWidth: 4`)
- **pnpm** — менеджер пакетов

## Команды

```bash
pnpm install     # установка зависимостей
pnpm dev         # dev-сервер на http://localhost:3000
pnpm build       # tsc && vite build
pnpm preview     # предпросмотр сборки
pnpm format      # prettier --write по src/**
```

## Структура проекта

```
src/
├── main.ts                       # входная точка (запускает start-состояния модели и view)
├── common/                       # переиспользуемый «движок» (без специфики gasofly)
│   ├── DC.ts                     # контейнер зависимостей
│   ├── State.ts                  # жизненный цикл состояния: enter → live → exit
│   ├── StateMachine.ts           # переходы между состояниями по exitCode
│   ├── SystemsEngine.ts          # движок систем (hooks: start / cycle / end)
│   ├── View.ts                   # View — абстрактная фабрика компонентов (.mount/.append),
│   │                             #   HTMLView — производная реализация через innerHTML
│   ├── types.ts                  # LABYRINTH_CELL_TYPE ('w'|'e'|'b'|'c')
│   └── utils/                    # arrayUtils, checkCollision, geometryUtils, labyrinthUtils
└── gasofly/                      # специфика игры
    ├── gasoflyDC.ts              # DC для МОДЕЛИ (создаёт createStateMachine)
    ├── constants/constants.ts    # игровые константы (WALL_SIZE, GRAVITY, скорости и т.д.)
    ├── data/                     # modelData (level, common), levelModelData, commonData
    ├── services/                 # timer/Timer, random/RandomService, utils/*
    ├── states/                   # МОДЕЛЬ: start / level / result
    │   ├── gasolfyStateMachine.ts
    │   ├── start/startState.ts
    │   ├── level/levelState.ts + addLevelSystems.ts + systems/{start,cycle,end}/*
    │   └── result/*
    ├── types/types.ts
    └── view/                     # ОТРИСОВКА
        ├── gasoflyViewDC.ts      # DC для VIEW (создаёт createViewStateMachine)
        ├── html-components/      # HTML-компоненты: Ball, Cubes, Labyrinth, Marker, Rope,
        │                         #   Screen, TapControl, Ui, VectorControl (+ html/scss/ts)
        ├── webgpu-components/    # WebGPU-компоненты (рисуют в общий sceneRenderer)
        ├── webgpu/               # библиотека WebGPU (webgpuViewCreator, WebGPURenderer, sceneRenderer)
        ├── services/animationTicker.ts   # requestAnimationFrame тикер
        └── states/               # VIEW: start / level
            ├── gasoflyViewStateMachine.ts
            ├── start/startViewState.ts
            └── level/levelViewState.ts + addViewLevelSystems.ts + systems/*
```

## Архитектура (как устроен «движок»)

Все концепции реализованы в `src/common/` и используются в `src/gasofly/`.

### DC — контейнер зависимостей

`DC({ ...entities }).create(creator)` — простая инъекция. `gasoflyDC.create((entities) => ...)`
прокидывает в фабрику все сервисы (`SystemsEngine`, `State`, `StateMachine`, `Matter`,
`Utils`, `Timer`, `RandomService`, `data`, `constants`).

### State — жизненный цикл состояния

```ts
State<Data, ExitCode>({ data, enter, live, exit });
```

`enter` → `live` → `exit`, возвращает `exitCode`. `enter`/`exit` — `Promise<void>`,
`live` — `Promise<ExitCode>`.

### StateMachine — переходы

`StateMachine<States>()` возвращает:

- `linkState(source, exitCode, dest)` — реестр переходов;
- `setState(stateName, stateFn)` — регистрирует функцию состояния, возвращает `runState()`.

`run` запускает `stateFn()` и по возвращённому `exitCode` переходит в следующее состояние.

### SystemsEngine — системы

```ts
SystemsEngine(data, services); // hooks: 'start' | 'cycle' | 'end'
```

- `createSystem(system)` — оборачивает функцию системы `(data, services) => void`;
- `addSystem(hook, system)` — регистрирует систему в указанный hook;
- `start()` / `update()` / `end()` — выполняют системы соответствующего hook.

### View / HTMLView — фабрика компонентов

`View<Component, Data, Host>(creator, build, unmount)` — базовая фабрика, абстрагированная
от способа отрисовки. Способ задаётся через `creator` (тип `ViewCreator<Host>`) с методами
`mount`/`append`, возвращающими `{ host, destroy }`. `HTMLView(html, build, unmount)` —
производная реализация, создающая представление через `innerHTML`. Обе возвращают
`{ mount, append }` → `{ unmount, ...component }`. WebGPU-компоненты (`webgpu-components/`)
построены на базовом `View` со стратегией `webgpuViewCreator` (см. `view/webgpu/`).

### createState (в gasoflyDC / gasoflyViewDC)

`createState(stateName, dataType, createTicker, exitCondition)` собирает состояние из:
движка, тикера и условия выхода. Возвращает `{ createSystem, addSystem, runState }`.
Тикер в `live` вызывает `sEngine.update()` и проверяет `exitCondition(entities)`.

## Модель vs View

- **Модель** (`src/gasofly/states/`) — физика и игровая логика. Тикер обычно на
  `Matter.Events.on(engine, 'beforeUpdate', update)`. Меняет `commonData.modelState`.
- В `end`-хуке уровня (`levelEnd`) физический мир разрушается: `Runner.stop`, `Composite.clear`,
  `Engine.clear`. НЕ сбрасывайте там `isCubeAssembled` — её использует состояние `result`
  (сброс происходит в `startLevelSystem`).
- **View** (`src/gasofly/view/states/`) — отрисовка через компоненты. Тикер — `animationTicker`.
  Реагирует на `commonData.modelState`. Состояние `level` выходит при `modelState === 'result'`,
  поэтому на каждом новом уровне сцена пересоздаётся заново (`createLevelView`).
- **Рендер-системы** view устойчивы к отсутствующим объектам модели: если кубов/сегментов/шарика
  нет (мир ещё не построен или уже разрушен), кадр просто пропускается.

Связь: `commonData.modelState` (`'start' | 'level' | 'result'`) — общий источник истины.

### Состояния модели (`gasolfyStateMachine.ts`)

```
start: 'ready'        → level
level: 'win' | 'lose' → result
result: 'restart' | 'start' | 'next' → start
```

### Состояния view (`gasoflyViewStateMachine.ts`)

```
start: 'ready' → level
level: 'end'   → start
```

## Как добавить систему

1. Создайте функцию `(data, services) => void` в `src/gasofly/states/<state>/systems/...`.
2. Зарегистрируйте её в `addLevelSystems.ts` (для модели) или `addViewLevelSystems.ts` (для view):
    ```ts
    addLevelSystem('cycle', mySystem);
    ```
    **Порядок важен** (например, `createBall` должен идти до `createBallRope`).

## Конвенции

- **Форматирование:** Prettier — `useTabs: true`, `tabWidth: 4`, `singleQuote`,
  `semi: true`, `trailingComma: 'es5'`, `printWidth: 100`. Используйте `pnpm format`.
- **Импорты:** путь-алиас `@/` → `src/` (например, `import DC from '@/common/DC'`).
- **Типизация:** `strict`, `noUnusedLocals`, `noUnusedParameters` включены — не оставляйте
  неиспользуемые переменные/параметры.
- **Комментарии** в коде — на русском, технические термины — на английском.
- **Matter.js:** тела/констрейнты создаются в системах `start`, добавляются в `engine.world`.
- Не добавляйте новые состояния/данные без обновления `commonData` и соответствующих state-машин.

## Данные

- `src/gasofly/data/modelData.ts` → `{ level: levelModelData, common: commonData }`.
- `levelModelData.ts` — интерфейс `Data` уровня (`engine`, `runner`, `cubes`,
  `cubesTargetScheme`, `isCubeAssembled`, `ball`, `rope`, `controls`, `common`).
- `commonData.ts` — `{ modelState, loading }`.
- `constants.ts` — размеры, гравитация, скорости, генерация лабиринта.

## Полезные ссылки для агента

- `src/gasofly/gasoflyDC.ts` — создание модели state-машины.
- `src/gasofly/view/gasoflyViewDC.ts` — создание view state-машины.
- `src/gasofly/states/level/addLevelSystems.ts` — пример регистрации систем.
- `src/gasofly/view/states/level/addViewLevelSystems.ts` — пример view-систем.
