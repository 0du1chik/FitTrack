# Словник моделі даних FitTrack (Варіант 8 — Тренування та вправи)

## Сутність `Exercise` (Вправа каталогу)

| Поле | Тип у моделі | Тип TypeScript | Обов'язкове | Вбудовані обмеження HTML | Власні правила валідації JS |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | `readonly string` | Так | `<input type="hidden" name="id">` | Генерується через `crypto.randomUUID()` при створенні; виключається при перевірці унікальності під час редагування |
| `code` | `string` | `string` | Так | `required`, `pattern="EX-\d{3}"`, `maxlength="6"` | Формат `EX-000` (дві великі латинські літери `EX`, дефіс і три цифри) |
| `title` | `string` | `string` | Так | `required`, `minlength="3"`, `maxlength="90"` | Довжина після `trim()` від 3 до 90 символів; унікальність у каталозі з урахуванням `normalize()` |
| `category` | `string` | `MuscleGroup` | Так | `required` (`<select name="category">`) | Допустиме значення з переліку `MUSCLE_GROUPS` (`chest`, `back`, `legs`, `shoulders`, `core`, `cardio`) |
| `categoryLabel` | `string` | `string` | Так | Обчислюване поле | Людський підпис категорії, сформований вичерпною перевіркою `categoryLabel()` |
| `difficulty` | `string` | `DifficultyLevel` | Так | `<input type="radio" name="difficulty">` | Обов'язковий вибір рівня з переліку `DIFFICULTY_LEVELS` (`easy`, `medium`, `hard`) |
| `difficultyLabel` | `string` | `string` | Так | Обчислюване поле | Людський підпис складності, сформований вичерпною перевіркою `difficultyLabel()` |
| `baseReps` | `number` | `number` | Так | `required`, `type="number"`, `min="1"`, `max="100"`, `step="1"` | Ціле число від 1 до 100 |
| `unit` | `string` | `ExerciseUnit` | Так | `required` (`<select name="unit">`) | Допустима одиниця виміру з переліку `EXERCISE_UNITS` (`'повт.'` або `'сек.'`) |
| `updatedAt` | `string` | `string` | Так | `required`, `type="date"`, `min="2024-01-01"` | Дата у форматі `РРРР-ММ-ДД` не в майбутньому (`value <= context.today`) |
| `image` | `string` | `string` | Так | `required`, `pattern="images/[a-zA-Z0-9._-]+\.(webp\|jpg\|jpeg\|png\|avif)"` | Шлях до зображення в папці `images/` із підтримуваним розширенням |
| `imageAlt` | `string` | `string` | Так | `required`, `minlength="5"`, `maxlength="160"` | Текстовий опис зображення щонайменше 5 символів після `trim()` |
| `imageCaption` | `string` | `string` | Ні | `maxlength="100"` | Підпис під ілюстрацією; за замовчуванням підставляється назва вправи |
| `shortDesc` | `string` | `string` | Так | `required`, `minlength="15"`, `maxlength="220"` | Короткий опис техніки щонайменше 15 символів після `trim()` |
| `description` | `string` | `string` | Умовно | `maxlength="1500"` | **Правило залежності (Варіант 8):** при складності `hard` обов'язковий опис понад `50` символів після `trim()` |
| `techniqueNotes` | `string \| null` | `string \| null` | Ні | Додаткові методичні зауваження | Біомеханічні нюанси виконання (або `null`, якщо додаткових зауважень немає) |
| `isAvailable` | `boolean` | `boolean` | Ні | `<input type="checkbox" name="isAvailable">` | Перетворюється перевіркою `formData.has('isAvailable')` |
| `isBase` | `boolean` | `boolean` | Ні | `<input type="checkbox" name="isBase">` | Перетворюється перевіркою `formData.has('isBase')` |
| `programLevels` | `ProgramLevel[]` | `readonly ProgramLevel[]` | Так | Програма навантаження за рівнями | Масив об'єктів `ProgramLevel` (`level`, `sets`, `reps`, `percent1RM`) |