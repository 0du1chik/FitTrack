import { createCatalogClickHandler } from './actions.js';
import { renderCatalog } from './catalog.js';
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { formatFavoritesCounter } from './format.js';

const catalogList = requireElement('.exercise-list');
const cardTemplate = requireElement('#exercise-card-template');
const favoritesCounter = document.querySelector('#favorites-counter');

if (favoritesCounter !== null) {
  favoritesCounter.textContent = formatFavoritesCounter(0);
}

renderCatalog(exercises, catalogList, cardTemplate);
catalogList.addEventListener('click', createCatalogClickHandler(favoritesCounter));