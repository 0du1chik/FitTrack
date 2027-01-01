import type { Exercise } from './types/exercise.js';

export const exercises: readonly Exercise[] = [
  {
    id: 'ex-1',
    code: 'EX-101',
    title: 'Присідання зі штангою на плечах',
    category: 'legs',
    categoryLabel: 'Ноги',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 8,
    unit: 'повт.',
    updatedAt: '2026-09-15',
    image: 'images/squat-800.webp',
    imageAlt:
      'Атлет виконує глибоке присідання зі штангою на плечах, кут у колінах 90 градусів',
    imageCaption: 'Класичні присідання (Back Squat)',
    shortDesc:
      'Ноги на ширині плечей, спина пряма з природним прогином; опускайтеся до паралелі стегон із підлогою.',
    description:
      'Присідання зі штангою є ключовою базовою вправою для розвитку квадрицепсів, великих сідничних та привідних м’язів стегна. Під час руху утримуйте грудну клітку розкритою, коліна спрямовуйте вздовж лінії стоп і контролюйте нейтральне положення попереку в нижній точці амплітуди.',
    techniqueNotes:
      'Не відривайте п’яти від підлоги; вдих виконуйте перед початком опускання.',
    isAvailable: true,
    isBase: true,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '10 – 12',
        percent1RM: 60,
      },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '8 – 10',
        percent1RM: 75,
      },
      { level: 'Просунутий (Advanced)', sets: 5, reps: '5', percent1RM: 85 },
    ],
  },
  {
    id: 'ex-2',
    code: 'EX-102',
    title: 'Жим штанги лежачи на горизонтальній лаві',
    category: 'chest',
    categoryLabel: 'Грудні',
    difficulty: 'easy',
    difficultyLabel: 'Початковий',
    baseReps: 10,
    unit: 'повт.',
    updatedAt: '2026-09-18',
    image: 'images/bench-press-800.webp',
    imageAlt:
      'Атлет лежить на горизонтальній лаві та вижимає штангу вгору на прямі руки',
    imageCaption: 'Жим штанги на горизонтальній лаві',
    shortDesc:
      'Зведіть лопатки, зафіксуйте стопи на підлозі та плавно опускайте гриф на нижню частину грудей.',
    description:
      'Класичний жим лежачи цілеспрямовано навантажує великий грудний м’яз, передні пучки дельтоподібних м’язів і трицепси. Зберігайте легкий природний прогин у грудному відділі, не відривайте таз від лави та тисніть гриф по злегка дугоподібній траєкторії вгору.',
    techniqueNotes:
      'Зап’ястя мають бути прямими, гриф розташовується над основою долоні.',
    isAvailable: true,
    isBase: true,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '10 – 12',
        percent1RM: 60,
      },
      { level: 'Середній (Intermediate)', sets: 4, reps: '8', percent1RM: 75 },
      {
        level: 'Просунутий (Advanced)',
        sets: 5,
        reps: '4 – 6',
        percent1RM: 85,
      },
    ],
  },
  {
    id: 'ex-3',
    code: 'EX-103',
    title: 'Станова тяга',
    category: 'back',
    categoryLabel: 'Спина',
    difficulty: 'hard',
    difficultyLabel: 'Просунутий',
    baseReps: 5,
    unit: 'повт.',
    updatedAt: '2026-09-20',
    image: 'images/deadlift-1200.webp',
    imageAlt:
      'Спортсмен у фінальній фазі класичної станової тяги з рівною спиною',
    imageCaption: 'Класична станова тяга з помосту',
    shortDesc:
      'Штанга біля гомілок; рух починається з розгинання ніг при нейтральному положенні хребта.',
    description:
      'Станова тяга залучає весь задній м’язовий ланцюг: розгиначі хребта, найширші м’язи спини, сідничні м’язи та біцепси стегна. Перед стартом створіть внутрішньочеревний тиск, виберіть люфт грифа і ведіть штангу максимально близько до ніг до повного випрямлення корпусу.',
    techniqueNotes:
      'У верхній точці не перерозгинайте поперек назад — достатньо випрямити таз.',
    isAvailable: true,
    isBase: true,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '8', percent1RM: 60 },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '5 – 6',
        percent1RM: 75,
      },
      {
        level: 'Просунутий (Advanced)',
        sets: 5,
        reps: '3 – 4',
        percent1RM: 88,
      },
    ],
  },
  {
    id: 'ex-4',
    code: 'EX-104',
    title: 'Підтягування на перекладині середнім прямим хватом',
    category: 'back',
    categoryLabel: 'Спина',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 12,
    unit: 'повт.',
    updatedAt: '2026-09-01',
    image: 'images/pullups-1200.webp',
    imageAlt:
      'Підтягування середнім прямим хватом, підборіддя піднято вище турніка',
    imageCaption: 'Підтягування на перекладині прямим хватом',
    shortDesc:
      'Без ривків тягніть груди до перекладини, опускаючи плечі та зводячи лопатки.',
    description:
      'Підтягування розвивають ширину найширших м’язів спини, великий круглий м’яз, ромбоподібні м’язи та згиначі передпліччя. Починайте рух із депресії лопаток у повному висі та уникайте розгойдування корпусу в нижній фазі.',
    techniqueNotes: null,
    isAvailable: true,
    isBase: true,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '5 – 6',
        percent1RM: 65,
      },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '10 – 12',
        percent1RM: 75,
      },
      {
        level: 'Просунутий (Advanced)',
        sets: 4,
        reps: '12 – 15',
        percent1RM: 85,
      },
    ],
  },
  {
    id: 'ex-5',
    code: 'EX-105',
    title:
      'Армійський жим штанги стоячи над головою з положення стоячи на повну амплітуду',
    category: 'shoulders',
    categoryLabel: 'Плечі',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 8,
    unit: 'повт.',
    updatedAt: '2026-09-05',
    image: 'images/overhead-press-1200.webp',
    imageAlt: 'Атлет тисне штангу з ключиць над головою стоячи',
    imageCaption: 'Жим штанги стоячи (OHP)',
    shortDesc:
      'Напружте м’язи кору та сідниці, вижимайте гриф строго вертикально над головою.',
    description:
      'Армійський жим стоячи є фундаментальною вправою для передніх і середніх пучків дельтоподібних м’язів, верхньої частини грудей та трицепсів. Під час підйому грифа злегка відведіть підборіддя назад, а після проходження рівня голови виведіть корпус уперед під штангу.',
    techniqueNotes: null,
    isAvailable: true,
    isBase: true,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '10', percent1RM: 60 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '8', percent1RM: 75 },
      { level: 'Просунутий (Advanced)', sets: 5, reps: '5', percent1RM: 85 },
    ],
  },
  {
    id: 'ex-6',
    code: 'EX-106',
    title: 'Планка на ліктях',
    category: 'core',
    categoryLabel: "М'язи кору",
    difficulty: 'easy',
    difficultyLabel: 'Початковий',
    baseReps: 60,
    unit: 'сек.',
    updatedAt: '2026-09-10',
    image: 'images/plank-1200.webp',
    imageAlt:
      'Спортсмен у горизонтальній ізометричній планці на передпліччях із рівним корпусом',
    imageCaption: 'Ізометричне утримання планки',
    shortDesc:
      'Лікті під плечима, тіло утворює пряму лінію від верхівки до п’ят.',
    description:
      'Статична планка зміцнює поперечний і прямий м’язи живота, косі м’язи тулуба та глибокі стабілізатори хребта без осьового навантаження на міжхребцеві диски.',
    techniqueNotes:
      'Активно штовхайте підлогу передпліччями, щоб уникнути зведення лопаток.',
    isAvailable: true,
    isBase: false,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '30 – 45 сек.',
        percent1RM: 60,
      },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '60 сек.',
        percent1RM: 75,
      },
      {
        level: 'Просунутий (Advanced)',
        sets: 4,
        reps: '90 сек.',
        percent1RM: 85,
      },
    ],
  },
  {
    id: 'ex-7',
    code: 'EX-107',
    title: 'Фронтальні присідання зі штангою на грудях у силовій рамі',
    category: 'legs',
    categoryLabel: 'Ноги',
    difficulty: 'hard',
    difficultyLabel: 'Просунутий',
    baseReps: 6,
    unit: 'повт.',
    updatedAt: '2026-02-14',
    image: 'images/front-squat-800.webp',
    imageAlt:
      'Фронтальне утримання грифа на передніх дельтах під час присідання',
    imageCaption: 'Фронтальні присідання (Front Squat)',
    shortDesc:
      'Утримуйте лікті високо попереду та присідайте з максимально вертикальним корпусом.',
    description:
      'Фронтальні присідання зміщують центр ваги вперед, що збільшує акцент на квадрицепси та зменшує нахил тулуба порівняно з класичними присіданнями. Вправа вимагає високої мобільності гомілковостопних, кульшових і плечових суглобів, а також постійної стабілізації верхньої частини спини для утримання грифа на передніх дельтоподібних м’язах протягом усього підходу.',
    techniqueNotes:
      'Використовуйте важкоатлетичний хват або схрещений хват на передніх дельтах.',
    isAvailable: false,
    isBase: true,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '8', percent1RM: 55 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '6', percent1RM: 70 },
      { level: 'Просунутий (Advanced)', sets: 5, reps: '4', percent1RM: 82 },
    ],
  },
  {
    id: 'ex-8',
    code: 'EX-108',
    title: 'Румунська тяга зі штангою',
    category: 'back',
    categoryLabel: 'Спина',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 10,
    unit: 'повт.',
    updatedAt: '2026-09-25',
    image: 'images/romanian-deadlift-800.webp',
    imageAlt:
      'Контрольоване відведення таза назад під час виконання румунської тяги',
    imageCaption: 'Румунська тяга на прямих ногах (RDL)',
    shortDesc:
      'Відводьте таз назад із трохи зігнутими колінами до відчуття розтягнення біцепса стегна.',
    description:
      'Румунська тяга акцентує навантаження на задній поверхні стегна, сідничних м’язах і розгиначах спини за рахунок підконтрольної ексцентричної фази без торкання помосту між повтореннями.',
    techniqueNotes: null,
    isAvailable: true,
    isBase: true,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '12', percent1RM: 55 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '10', percent1RM: 70 },
      { level: 'Просунутий (Advanced)', sets: 4, reps: '8', percent1RM: 80 },
    ],
  },
  {
    id: 'ex-9',
    code: 'EX-109',
    title: 'Гіперекстензія на римському стільці',
    category: 'back',
    categoryLabel: 'Спина',
    difficulty: 'easy',
    difficultyLabel: 'Початковий',
    baseReps: 15,
    unit: 'повт.',
    updatedAt: '2026-09-28',
    image: 'images/hyperextension-800.webp',
    imageCaption: 'Розгинання спини на похилій лаві',
    imageAlt:
      'Атлет виконує контрольоване розгинання корпусу на тренажері гіперекстензії',
    shortDesc:
      'Налаштуйте подушку на рівні згину стегна та піднімайте корпус до нейтральної лінії.',
    description:
      'Гіперекстензія зміцнює м’язи-випрямлячі хребта, сідничні м’язи та задню поверхню стегна без осьової компресії, слугуючи безпечною підготовкою до станової тяги.',
    techniqueNotes: null,
    isAvailable: true,
    isBase: false,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '15', percent1RM: 50 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '15', percent1RM: 65 },
      { level: 'Просунутий (Advanced)', sets: 4, reps: '12', percent1RM: 75 },
    ],
  },
  {
    id: 'ex-10',
    code: 'EX-110',
    title: 'Ґуд-морнінг зі штангою на плечах',
    category: 'legs',
    categoryLabel: 'Ноги',
    difficulty: 'hard',
    difficultyLabel: 'Просунутий',
    baseReps: 8,
    unit: 'повт.',
    updatedAt: '2026-09-29',
    image: 'images/good-morning-800.webp',
    imageAlt:
      'Нахили вперед зі штангою на верхній частині спини при злегка зігнутих колінах',
    imageCaption: 'Нахили зі штангою (Good Morning)',
    shortDesc:
      'Відводьте таз назад із рівною спиною, утримуючи гриф на трапецієподібних м’язах.',
    description:
      'Вправа ґуд-морнінг цілеспрямовано розвиває біцепси стегна, сідниці та статичну витривалість розгиначів спини, посилюючи зрив та проходження мертвої точки у присіданнях.',
    techniqueNotes:
      'Не округлюйте грудний відділ спини при нахилі корпусу вперед.',
    isAvailable: true,
    isBase: false,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '10', percent1RM: 45 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '8', percent1RM: 60 },
      { level: 'Просунутий (Advanced)', sets: 4, reps: '6', percent1RM: 70 },
    ],
  },
  {
    id: 'ex-11',
    code: 'EX-111',
    title: 'Європейський жим гантелей на похилій лаві',
    category: 'chest',
    categoryLabel: 'Грудні',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 10,
    unit: 'повт.',
    updatedAt: '2026-10-01',
    image: 'images/incline-press-800.webp',
    imageAlt:
      'Жим гантелей вгору під кутом 30 градусів для акценту на верхню частину грудей',
    imageCaption: 'Похилий жим гантелей (Incline Dumbbell Press)',
    shortDesc:
      'Встановіть спинку під кутом 30° та вижимайте гантелі по сходящій траєкторії вгору.',
    description:
      'Жим гантелей на похилій лаві зміщує акцент на ключичну частину великого грудного м’яза і дозволяє збільшити амплітуду розтягнення грудних волокон у нижній точці.',
    techniqueNotes: null,
    isAvailable: true,
    isBase: false,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '12', percent1RM: 55 },
      { level: 'Середній (Intermediate)', sets: 4, reps: '10', percent1RM: 70 },
      { level: 'Просунутий (Advanced)', sets: 4, reps: '8', percent1RM: 80 },
    ],
  },
  {
    id: 'ex-12',
    code: 'EX-112',
    title: 'Ізометричне утримання куточка на брусах',
    category: 'core',
    categoryLabel: "М'язи кору",
    difficulty: 'hard',
    difficultyLabel: 'Просунутий',
    baseReps: 30,
    unit: 'сек.',
    updatedAt: '2026-10-03',
    image: 'images/l-sit-800.webp',
    imageAlt:
      'Утримання прямих ніг під прямим кутом до корпусу в упорі на брусах',
    imageCaption: 'Статичний куточок в упорі (L-Sit)',
    shortDesc:
      'Опустіть плечі вниз від вух та утримуйте прямі ноги паралельно підлозі.',
    description:
      'Ізометричний куточок створює інтенсивне статичне навантаження на прямий м’яз живота, згиначі стегна та стабілізатори плечового пояса.',
    techniqueNotes:
      'Тягніть носки вперед і тримайте коліна повністю випрямленими.',
    isAvailable: true,
    isBase: false,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '15 – 20 сек.',
        percent1RM: 60,
      },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '30 сек.',
        percent1RM: 75,
      },
      {
        level: 'Просунутий (Advanced)',
        sets: 4,
        reps: '45 сек.',
        percent1RM: 85,
      },
    ],
  },
  {
    id: 'ex-13',
    code: 'EX-113',
    title: 'Їзда в напівприсіді біля стіни (стільчик)',
    category: 'legs',
    categoryLabel: 'Ноги',
    difficulty: 'easy',
    difficultyLabel: 'Початковий',
    baseReps: 45,
    unit: 'сек.',
    updatedAt: '2026-10-05',
    image: 'images/wall-sit-800.webp',
    imageAlt:
      'Статичне утримання положення напівприсіду з опорою спиною об стіну',
    imageCaption: 'Ізометричний стільчик біля стіни (Wall Sit)',
    shortDesc:
      'Щільно притисніть поперек до стіни та утримуйте кут 90° у колінних і кульшових суглобах.',
    description:
      'Статичне утримання положення стільчика розвиває силову витривалість квадрицепсів і зміцнює зв’язковий апарат колінних суглобів.',
    techniqueNotes: null,
    isAvailable: false,
    isBase: false,
    programLevels: [
      {
        level: 'Початковий (Beginner)',
        sets: 3,
        reps: '30 сек.',
        percent1RM: 50,
      },
      {
        level: 'Середній (Intermediate)',
        sets: 4,
        reps: '45 сек.',
        percent1RM: 65,
      },
      {
        level: 'Просунутий (Advanced)',
        sets: 4,
        reps: '60 сек.',
        percent1RM: 80,
      },
    ],
  },
  {
    id: 'ex-14',
    code: 'EX-114',
    title: 'Випади з гантелями на місці',
    category: 'legs',
    categoryLabel: 'Ноги',
    difficulty: 'medium',
    difficultyLabel: 'Середній',
    baseReps: 12,
    unit: 'повт.',
    updatedAt: '2026-10-12',
    image: 'images/lunges-800.webp',
    imageAlt: 'Атлет виконує випади з гантелями на місці, тримаючи спину прямо',
    imageCaption: 'Класичні випади з гантелями (Dumbbell Lunges)',
    shortDesc:
      "Одностороння вправа для опрацювання квадрицепсів, сідниць та м'язів стабілізаторів.",
    description:
      "Станьте прямо, тримаючи гантелі в опущених руках. Зробіть широкий крок вперед і опускайте таз вниз, доки обидва коліна не утворять кут близько 90 градусів. Відштовхніться п'ятою передньої ноги та поверніться у вихідне положення.",
    techniqueNotes:
      'Не дозволяйте передньому коліну завалюватися всередину; корпус тримайте вертикально.',
    isAvailable: true,
    isBase: false,
    programLevels: [
      { level: 'Початковий (Beginner)', sets: 3, reps: '10', percent1RM: 0 },
      { level: 'Середній (Intermediate)', sets: 3, reps: '12', percent1RM: 0 },
      { level: 'Просунутий (Advanced)', sets: 4, reps: '15', percent1RM: 0 },
    ],
  },
];
