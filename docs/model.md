# Словник моделі даних FitTrack (Варіант 8 — Тренування та вправи)

## Сутність `Exercise` (Вправа каталогу)

| Поле | Тип у моделі | Обов'язкове | Вбудовані обмеження HTML (ЛР №4) | Власні правила валідації JS (ЛР №10) |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | Так | `<input type="hidden" name="id">` (у формі редагування) | Генерується через `crypto.randomUUID()` при створенні; під час редагування зчитується з прихованого поля та використовується для виключення поточної вправи з перевірки унікальності |
| `code` | `string` | Так | `required`, `pattern="EX-\d{3}"`, `maxlength="6"` | Формат `EX-000` (дві великі латинські літери `EX`, дефіс і три цифри); пояснення очікуваного формату з підказки / `data-pattern-message` |
| `title` | `string` | Так | `required`, `minlength="3"`, `maxlength="90"` | Довжина після `trim()` і стиснення пробілів — від 3 до 90 символів; унікальність у каталозі з урахуванням `normalize()` (без урахування регістру та пробілів; поточний `id` не вважається дублікатом) |
| `category` | `string` | Так | `required` (`<select name="category">`) | Допустиме значення зі словника категорій (`chest`, `back`, `legs`, `shoulders`, `core`, `cardio`); перетворюється на пару `category` + `categoryLabel` |
| `difficulty` | `string` | Так | `required` (`<input type="radio" name="difficulty">`) | Допустимий рівень складності (`easy`, `medium`, `hard`); перетворюється на пару `difficulty` + `difficultyLabel` |
| `baseReps` | `number` | Так | `required`, `type="number"`, `min="1"`, `max="100"`, `step="1"` | Ціле число в межах від `1` до `100` (перетворюється через `Number()`) |
| `unit` | `string` | Так | `required` (`<select name="unit">`) | Допустима одиниця виміру (`'повт.'` або `'сек.'`) |
| `updatedAt` | `string` (ISO) | Так | `required`, `type="date"`, `min="2024-01-01"` | Дата у форматі `РРРР-ММ-ДД` не в майбутньому (`value <= context.today`, де поточна дата передається в контексті) |
| `image` | `string` | Так | `required`, `pattern="images/[a-zA-Z0-9._-]+\.(webp|jpg|jpeg|png|avif)"` | Локальний шлях до зображення в папці `images/` із підтримуваним розширенням |
| `imageAlt` | `string` | Так | `required`, `minlength="5"`, `maxlength="160"` | Текстовий опис вмісту зображення щонайменше 5 символів після `trim()` |
| `imageCaption` | `string` | Ні | `maxlength="100"` | Підпис під ілюстрацією; порожній рядок зберігається як `''` або підставляється назва вправи |
| `shortDesc` | `string` | Так | `required`, `minlength="15"`, `maxlength="220"` | Стислий опис техніки щонайменше 15 символів після `trim()` |
| `description` | `string` | Умовно | `maxlength="1500"` | **Правило залежності (Варіант 8):** якщо обрано складність `hard` («Просунутий»), поле обов'язкове і має містити понад `50` символів після `trim()` |
| `isAvailable` | `boolean` | Ні | `<input type="checkbox" name="isAvailable">` | Перетворюється перевіркою `formData.has('isAvailable')` (`true` або `false`) |
| `isBase` | `boolean` | Ні | `<input type="checkbox" name="isBase">` | Перетворюється перевіркою `formData.has('isBase')` (`true` або `false`) |

---

## Сутність `FeedbackBooking` (Відгук та запис на тренування на `details.html`)

| Поле | Тип у моделі | Обов'язкове | Вбудовані обмеження HTML | Власні правила валідації JS |
| :--- | :--- | :---: | :--- | :--- |
| `exerciseId` | `string` | Так | `<input type="hidden" name="exerciseId">` | Ідентифікатор поточної вправи з параметра `?id=` |
| `email` | `string` | Так | `required`, `type="email"` | Обов'язкова адреса електронної пошти коректного формату |
| `phone` | `string \| null` | Ні | `type="tel"`, `pattern="\+380\d{9}"` | Перевіряється лише тоді, коли поле заповнене; очікуваний формат `+380XXXXXXXXX` |
| `rating` | `number` | Так | `<input type="radio" name="rating" value="1..5">` | Обов'язковий вибір оцінки від 1 до 5 (помилка відображається біля `<fieldset>`) |
| `trainingDate` | `string` | Так | `required`, `type="date"` | **Правило Варіанта 8:** дата запису на тренування має бути в майбутньому (`value > context.today`) |
| `trainingTime` | `string` | Так | `required`, `type="time"`, `min="08:00"`, `max="21:00"` | **Правило Варіанта 8:** час тренування в робочі години залу з `08:00` до `21:00` включно |
| `comment` | `string` | Так | `required`, `minlength="10"`, `maxlength="500"` | Текст відгуку щонайменше 10 символів після `trim()` |
| `consent` | `boolean` | Так | `required`, `<input type="checkbox" name="consent">` | Обов'язкова згода на обробку персональних даних та публікацію відгуку |