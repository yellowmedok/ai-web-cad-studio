# AI Web-CAD Studio

Браузерний параметричний CAD-конструктор і репозиторій 3D-моделей для збірки пристроїв та підготовки деталей до 3D-друку (Bambu Lab A1, 256×256×256 мм, базовий матеріал **PETG** з монтажними допусками).

## Архітектура проєкту

```text
ai-web-cad-studio/
├── index.html                    # Автономний браузерний клієнт (готовий для GitHub Pages)
├── README.md
├── package.json
├── tsconfig.json
├── vite.config.ts
├── server/
│   └── index.ts                  # Node.js/Express: репозиторії, STEP-бібліотека, ревізії, LLM API проксі
├── src/
│   ├── cad-kernel/
│   │   └── cadWorker.ts          # Web Worker адаптер для OpenCASCADE WASM / replicad
│   ├── repo-store/
│   │   └── projectStore.ts       # Декларативний JSON-стан, Undo/Redo, snapshots ревізій
│   └── ai-tools/
│       └── aiAgentTools.ts       # Схеми tool-calling, контекст сцени та підтвердження деструктивних змін
└── sample-project/
    ├── manifest.json
    ├── parts/
    │   └── nema17_bracket.json
    └── assemblies/
        └── pan_tilt_base.json
```

## Швидкий запуск

### Варіант 1: GitHub Pages / локально в браузері
Відкрийте `index.html` у браузері або увімкніть **GitHub Pages** у налаштуваннях репозиторію (**Settings → Pages → Branch: `main` / `/ (root)`**).

### Варіант 2: Повний стек (Vite + React + Express proxy)
```bash
npm install
export LLM_API_KEY="your-api-key"
export LLM_BASE_URL="https://generativelanguage.googleapis.com/v1beta/openai"

npm run dev:server
npm run dev
```

## Налаштування друку за замовчуванням (Bambu Lab A1 / PETG)

| Параметр | Значення | Примітка |
| --- | --- | --- |
| Робоча зона | 256 × 256 × 256 мм | Попередження при виході bounding box за межі |
| Діаметр сопла | 0.4 мм | Базова теселяція STL: ~0.2 мм (середня) |
| Допуск для отворів | +0.20 мм | Автоматично додається до `dia` та `cbDia` |
| Рекомендована фіксація | `Outer brim only` (5 мм) | Для уникнення warping на великих деталях |

## Обмеження WASM / STEP у браузерній версії

- **OpenCASCADE WASM (`replicad`)**: у повному збірному режимі (`src/cad-kernel/cadWorker.ts`) ядро підключається у Web Worker для справжніх B-Rep булевих операцій і філетів. Автономний `index.html` використовує легкий процедурний Three.js генератор із синхронізованим JSON-описом.
- **Імпорт `.step` / `.stp`**: вбудований браузерний парсер зчитує `CARTESIAN_POINT`, одиниці (`MM`/`INCH`), кількість сутностей і будує габаритний проксі-меш для розміщення в Assembly.
- **Експорт `.step` (AP214)**: формується валідна структура `ISO-10303-21` із `FACETED_BREP` тілами.
- **Експорт `.stl`**: формується бінарний IEEE-754 STL файл, сумісний із Bambu Studio / PrusaSlicer / OrcaSlicer.
