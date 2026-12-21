import { writeCatalogQuery } from './catalog-query.js';
function createPageLink(label, query, targetPage) {
    const link = document.createElement('a');
    link.href = writeCatalogQuery({ ...query, page: targetPage }) || '?page=1';
    link.dataset.page = String(targetPage);
    link.textContent = label;
    return link;
}
export function renderPagination(nav, pageResult, query) {
    if (pageResult.pages <= 1) {
        nav.hidden = true;
        nav.replaceChildren();
        return;
    }
    nav.hidden = false;
    const list = document.createElement('ul');
    if (pageResult.page > 1) {
        const prevLi = document.createElement('li');
        prevLi.appendChild(createPageLink('Попередня', query, pageResult.page - 1));
        list.appendChild(prevLi);
    }
    for (let p = 1; p <= pageResult.pages; p += 1) {
        const li = document.createElement('li');
        if (p === pageResult.page) {
            const current = document.createElement('span');
            current.setAttribute('aria-current', 'page');
            current.textContent = String(p);
            li.appendChild(current);
        }
        else {
            li.appendChild(createPageLink(String(p), query, p));
        }
        list.appendChild(li);
    }
    if (pageResult.page < pageResult.pages) {
        const nextLi = document.createElement('li');
        nextLi.appendChild(createPageLink('Наступна', query, pageResult.page + 1));
        list.appendChild(nextLi);
    }
    nav.replaceChildren(list);
}
export function readLinkTarget(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return null;
    }
    const target = event.target;
    if (!(target instanceof Element)) {
        return null;
    }
    const link = target.closest('a[data-page]');
    if (!(link instanceof HTMLAnchorElement)) {
        return null;
    }
    const raw = link.dataset.page;
    if (raw === undefined) {
        return null;
    }
    const page = Number(raw);
    return Number.isInteger(page) && page >= 1 ? page : null;
}
//# sourceMappingURL=pagination-view.js.map