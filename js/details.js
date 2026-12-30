import { formatDate, formatNumber } from './format.js';
import { buildImagePath, buildSrcset } from './images.js';
import { setTransitionName } from './motion.js';
const DIFFICULTY_CLASSES = {
    easy: 'badge--easy',
    medium: 'badge--medium',
    hard: 'badge--hard',
};
function createSpecRow(termText, valueNode) {
    const row = document.createElement('div');
    row.className = 'specs-list__row';
    const dt = document.createElement('dt');
    dt.textContent = termText;
    const dd = document.createElement('dd');
    dd.append(valueNode);
    row.append(dt, dd);
    return row;
}
export function renderNotFound(container, breadcrumbCurrent) {
    document.title = 'Позицію не знайдено — FitTrack';
    if (breadcrumbCurrent !== null) {
        breadcrumbCurrent.textContent = 'Позицію не знайдено';
    }
    const box = document.createElement('section');
    box.className = 'not-found-box';
    const heading = document.createElement('h1');
    heading.textContent = 'Позицію не знайдено';
    const text = document.createElement('p');
    text.className = 'text-muted';
    text.textContent =
        'Запитаної вправи немає в каталозі або в адресному рядку вказано некоректний ідентифікатор.';
    const backLink = document.createElement('a');
    backLink.className = 'button button--primary';
    backLink.href = 'index.html';
    backLink.textContent = '← Повернутися до каталогу вправ';
    box.append(heading, text, backLink);
    container.replaceChildren(box);
}
const SITE_ORIGIN = 'https://0du1chik.github.io/fittrack';
function setMetaTag(attrName, key, content) {
    let tag = document.head.querySelector(`meta[${attrName}="${key}"]`);
    if (tag === null) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, key);
        document.head.append(tag);
    }
    tag.content = content;
}
function updatePageMeta(item) {
    const pageUrl = `${SITE_ORIGIN}/details.html?id=${encodeURIComponent(item.id)}`;
    const imageUrl = `${SITE_ORIGIN}/${buildImagePath(item.id, 640)}`;
    const pageTitle = `${item.title} — FitTrack`;
    document.title = pageTitle;
    setMetaTag('name', 'description', item.shortDesc);
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', item.shortDesc);
    setMetaTag('property', 'og:url', pageUrl);
    setMetaTag('property', 'og:image', imageUrl);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical === null) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.append(canonical);
    }
    canonical.href = pageUrl;
}
function injectExerciseJsonLd(item) {
    const existing = document.head.querySelector('script[data-ld="exercise"]');
    existing?.remove();
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: item.title,
        description: item.shortDesc,
        image: `${SITE_ORIGIN}/${buildImagePath(item.id, 640)}`,
        url: `${SITE_ORIGIN}/details.html?id=${encodeURIComponent(item.id)}`,
        step: [
            {
                '@type': 'HowToStep',
                name: 'Техніка виконання',
                text: item.description,
            },
        ],
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.ld = 'exercise';
    script.textContent = JSON.stringify(schema);
    document.head.append(script);
}
export function renderExerciseDetails(item, container, breadcrumbCategory, breadcrumbCurrent) {
    updatePageMeta(item);
    injectExerciseJsonLd(item);
    if (breadcrumbCategory !== null) {
        breadcrumbCategory.textContent = item.categoryLabel;
    }
    if (breadcrumbCurrent !== null) {
        breadcrumbCurrent.textContent = item.title;
    }
    const article = document.createElement('article');
    article.className = 'exercise-details';
    const header = document.createElement('header');
    header.className = 'prose-block';
    const h1 = document.createElement('h1');
    h1.textContent = `${item.title} (${item.code})`;
    const lead = document.createElement('p');
    lead.textContent = item.shortDesc;
    header.append(h1, lead);
    const hero = document.createElement('div');
    hero.className = 'details-hero';
    const figure = document.createElement('figure');
    figure.className = 'exercise-card__media details-hero__media';
    // Мистецьке кадрування через <picture> (ЛР №16)
    const picture = document.createElement('picture');
    const wideSource = document.createElement('source');
    wideSource.media = '(width >= 40rem)';
    wideSource.type = 'image/webp';
    wideSource.srcset = buildSrcset(item.id, [640, 960]);
    wideSource.sizes = '(width >= 64rem) 50vw, 100vw';
    const narrowSource = document.createElement('source');
    narrowSource.type = 'image/webp';
    narrowSource.srcset = buildSrcset(item.id, [320, 480]);
    narrowSource.sizes = '100vw';
    const img = document.createElement('img');
    img.src = buildImagePath(item.id, 640);
    img.alt = item.imageAlt;
    img.width = 640;
    img.height = 480;
    img.setAttribute('fetchpriority', 'high');
    img.decoding = 'async';
    setTransitionName(img, item.id);
    picture.append(wideSource, narrowSource, img);
    const figcaption = document.createElement('figcaption');
    figcaption.className = 'exercise-card__caption';
    figcaption.textContent = item.imageCaption;
    figure.append(picture, figcaption);
    const specsSection = document.createElement('section');
    specsSection.className = 'details-hero__specs';
    const specsHeading = document.createElement('h2');
    specsHeading.textContent = 'Параметри вправи';
    const dl = document.createElement('dl');
    dl.className = 'specs-list';
    const catBadge = document.createElement('span');
    catBadge.className = 'badge badge--category';
    catBadge.textContent = item.categoryLabel;
    const volumeFrag = document.createDocumentFragment();
    const dataEl = document.createElement('data');
    dataEl.className = 'exercise-card__metric';
    dataEl.value = String(item.baseReps);
    dataEl.textContent = formatNumber(item.baseReps);
    volumeFrag.append(dataEl, ` ${item.unit}`);
    const diffBadge = document.createElement('span');
    diffBadge.className = `badge ${DIFFICULTY_CLASSES[item.difficulty]}`;
    diffBadge.textContent = item.difficultyLabel;
    const timeEl = document.createElement('time');
    timeEl.dateTime = item.updatedAt;
    timeEl.textContent = formatDate(item.updatedAt);
    const statusText = document.createTextNode(item.isAvailable
        ? 'Доступна для тренувань у залі'
        : 'Тимчасово недоступна (обслуговування інвентарю)');
    dl.append(createSpecRow('Категорія:', catBadge), createSpecRow('Базовий обсяг:', volumeFrag), createSpecRow('Складність:', diffBadge), createSpecRow('Оновлено:', timeEl), createSpecRow('Статус:', statusText));
    specsSection.append(specsHeading, dl);
    hero.append(figure, specsSection);
    const overviewSection = document.createElement('section');
    overviewSection.className = 'prose-block';
    const overviewHeading = document.createElement('h2');
    overviewHeading.textContent = 'Загальний опис та техніка виконання';
    const overviewText = document.createElement('p');
    overviewText.textContent = item.description;
    overviewSection.append(overviewHeading, overviewText);
    const tableSection = document.createElement('section');
    const tableHeading = document.createElement('h2');
    tableHeading.textContent = 'Програма навантаження за рівнями складності';
    const table = document.createElement('table');
    table.className = 'program-table';
    const caption = document.createElement('caption');
    caption.textContent = 'Рекомендований обсяг підходів та повторень залежно від підготовки спортсмена';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const columns = [
        { label: 'Рівень підготовки', numeric: false },
        { label: 'Кількість підходів', numeric: true },
        { label: 'Кількість повторень', numeric: true },
        { label: 'Відсоток від 1ПМ', numeric: true },
    ];
    for (const col of columns) {
        const th = document.createElement('th');
        th.scope = 'col';
        if (col.numeric) {
            th.className = 'table__num';
        }
        th.textContent = col.label;
        headRow.append(th);
    }
    thead.append(headRow);
    const tbody = document.createElement('tbody');
    for (const rowItem of item.programLevels) {
        const tr = document.createElement('tr');
        const levelCell = document.createElement('th');
        levelCell.scope = 'row';
        levelCell.textContent = rowItem.level;
        const setsCell = document.createElement('td');
        setsCell.className = 'table__num';
        setsCell.dataset.label = 'Кількість підходів';
        const setsData = document.createElement('data');
        setsData.value = String(rowItem.sets);
        setsData.textContent = formatNumber(rowItem.sets);
        setsCell.append(setsData);
        const repsCell = document.createElement('td');
        repsCell.className = 'table__num';
        repsCell.dataset.label = 'Кількість повторень';
        repsCell.textContent = rowItem.reps;
        const percentCell = document.createElement('td');
        percentCell.className = 'table__num';
        percentCell.dataset.label = 'Відсоток від 1ПМ';
        const percentData = document.createElement('data');
        percentData.value = String(rowItem.percent1RM);
        percentData.textContent = `${formatNumber(rowItem.percent1RM)}%`;
        percentCell.append(percentData);
        tr.append(levelCell, setsCell, repsCell, percentCell);
        tbody.append(tr);
    }
    table.append(caption, thead, tbody);
    tableSection.append(tableHeading, table);
    const backWrapper = document.createElement('p');
    const backLink = document.createElement('a');
    backLink.className = 'button button--secondary';
    backLink.href = 'index.html';
    backLink.textContent = '← Повернутися до загального каталогу вправ';
    backWrapper.append(backLink);
    article.append(header, hero, overviewSection, tableSection, backWrapper);
    container.replaceChildren(article);
}
//# sourceMappingURL=details.js.map