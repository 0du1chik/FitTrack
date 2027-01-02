# FitTrack — Довідник силових вправ

Вебзастосунок (Варіант 8) для перегляду каталогу силових вправ, фільтрації, сортування, аналізу тренувальної статистики, перегляду техніки виконання (зокрема відео з субтитрами) та керування позиціями довідника.

- **Опублікований сайт (GitHub Pages):** https://0du1chik.github.io/FitTrack/
- **Реліз:** `v1.0.0` (https://github.com/0du1chik/FitTrack/releases/tag/v1.0.0)
  ![Знімок екрана головної сторінки FitTrack](docs/preview.png)

## Основні можливості

- Багатосторінковий каталог силових вправ із фільтрацією, сортуванням, пошуком і збереженням стану в URL (`location.search`).
- Сторінка деталей вправи (`details.html`) із програмою навантаження за рівнями, відео з субтитрами та обробкою стану «Позицію не знайдено».
- Панель адміністрування (`admin.html`, `admin-edit.html`) для додавання та редагування позицій через `json-server`.
- Керування вибраними вправами, особистими рекордами та темою оформлення (світла / темна / системна) через `localStorage`.
- Власна сторінка `404.html` для неіснуючих та вкладених маршрутів із явним `base: '/FitTrack/'`.

## Безпека клієнтської частини та відомі обмеження

Проєкт захищено від XSS та небажаних сторонніх ресурсів:

- заборона `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` через правило ESLint `no-restricted-syntax`;
- перевірка протоколів посилань (`http:`, `https:`) через модуль `src/safe-url.ts` (`toSafeUrl()`);
- автоматична генерація Content Security Policy (CSP) через Vite-плагін `csp-plugin.ts` із `sha256`-хешем вбудованого скрипту теми (без `'unsafe-inline'` та `'unsafe-eval'`).

Детальний опис джерел даних, місць виводу, директив CSP та результатів аудиту Lighthouse (`Ensure CSP is effective against XSS attacks`) наведено у файлі [`docs/security.md`](docs/security.md).

**Відомі обмеження:**

- Оскільки GitHub Pages не дозволяє задавати власні HTTP-заголовки, політика CSP передається через тег `<meta>` (через що директиви на кшталт `frame-ancestors` не підтримуються).
- Локальний `json-server` не виконує серверної валідації даних; перевірка виконується лише на клієнті.

## Технології та архітектура

- **HTML5 / CSS3** — семантична розмітка, адаптивна сітка (`Grid` / `Flexbox`), CSS-змінні, доступність (ARIA), HTML-фрагменти (`partials/`).
- **TypeScript (`strict: true`)** — типізована модель даних (`src/types/`), чисті модулі бізнес-логіки та безпечної роботи з DOM.
- **Vite 8** — багатосторінкова збірка для GitHub Pages (`base: '/FitTrack/'`), власні плагіни `html-partials.ts` та `csp-plugin.ts`.
- **Vitest** — модульне тестування логіки, валідації URL (`safe-url.test.ts`), CSP-плагіна (`csp-plugin.test.ts`) та HTML-фрагментів.
- **ESLint / Prettier / TypeScript** — статичний аналіз коду, форматування та перевірка типів.

## Структура проєкту

```text
FitTrack/
├── .github/                # Workflows GitHub Actions (автоматичний деплой на GitHub Pages)
├── api/                    # Дані для локального json-server
├── css/                    # Стилі застосунку
├── docs/
│   ├── model.md            # Словник моделі даних сутності Exercise
│   ├── preview.png         # Знімок екрана головної сторінки для README
│   └── security.md         # Документація з безпеки, CSP та результатів Lighthouse
├── media/                  # Медіафайли проєкту
├── partials/               # Спільні HTML-фрагменти (шапка, підвал тощо)
├── public/                 # Статичні ресурси (зображення, відео, субтитри)
├── src/                    # Вихідний код проєкту
│   ├── types/              # Типи моделі даних, стану фільтрів та контексту валідації
│   ├── card.ts             # Створення карток каталогу з безпечним виводом і toSafeUrl
│   ├── safe-url.ts         # Валідація протоколів посилань (http:, https:)
│   └── *.ts                # Модулі DOM, сховища, форматування, валідації та точок входу
├── tests/                  # Модульні тести (Vitest)
│   └── node/               # Тести Node-плагінів (csp-plugin, html-partials)
├── .gitignore              # Правила ігнорування файлів для Git
├── .prettierignore         # Правила ігнорування файлів для Prettier
├── .prettierrc.json        # Конфігурація форматування Prettier
├── 404.html                # Власна сторінка для неіснуючих маршрутів
├── about.html              # Сторінка з інформацією про проєкт
├── admin-edit.html         # Сторінка редагування наявної вправи
├── admin.html              # Панель адміністрування та форма додавання нової вправи
├── csp-plugin.ts           # Плагін Vite для обчислення sha256-хешів і вставки CSP
├── details.html            # Сторінка детального опису вправи та відео з субтитрами
├── eslint.config.js        # Правила ESLint (включно з no-restricted-syntax)
├── html-partials.ts        # Плагін Vite для підстановки HTML-фрагментів
├── index.html              # Головна сторінка каталогу з фільтрацією, сортуванням і статистикою
├── package-lock.json       # Зафіксовані версії залежностей npm
├── package.json            # Залежності та сценарії запуску
├── README.md               # Документація проєкту
├── tsconfig.json           # Конфігурація TypeScript для клієнтського коду
├── tsconfig.node.json      # Конфігурація TypeScript для конфігурації та плагінів
└── vite.config.ts          # Конфігурація Vite (base: '/FitTrack/', multi-page build)
```

## Сценарії npm

| Команда             | Опис                                                      |
| :------------------ | :-------------------------------------------------------- |
| `npm install`       | Встановлення залежностей                                  |
| `npm run api`       | Запуск локального API (`json-server`)                     |
| `npm run api:reset` | Скидання бази даних `json-server` до початкового стану    |
| `npm run dev`       | Запуск у режимі розробки (Vite dev server)                |
| `npm run build`     | Перевірка типів і збірка для продакшну (із CSP та хешами) |
| `npm run preview`   | Попередній перегляд зібраної версії                       |
| `npm test`          | Запуск модульних тестів (Vitest)                          |
| `npm run lint`      | Перевірка код-стайлу та правил безпеки (ESLint)           |
| `npm run typecheck` | Перевірка типів TypeScript (клієнт + конфігурація)        |
| `npm run format`    | Форматування коду (Prettier)                              |

## Доступність та аудит Lighthouse

За результатами перевірки опублікованого сайту (Mobile, режим Інкогніто):

- **`index.html`:** Performance — 99, Accessibility — 100, Best Practices — 100, SEO — 100.
- **`details.html?id=ex-1`:** Performance — 99, Accessibility — 96 (зауваження щодо контрасту `<data class="exercise-card__metric">`), Best Practices — 100, SEO — 100.
- **`admin.html`:** Performance — 100, Accessibility — 100, Best Practices — 100, SEO — 63 (навмисно через `noindex, nofollow`).

Детальніше про аудит `Ensure CSP is effective against XSS attacks` див. у [`docs/security.md`](docs/security.md).

## Автор

Мартиненко Олександр, студент групи ІН-41/1, Сумський державний університет.
