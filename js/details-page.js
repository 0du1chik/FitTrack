import { exercises } from './data.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';

const detailsContainer = requireElement('#details-container');
const breadcrumbCategory = document.querySelector('#breadcrumb-category');
const breadcrumbCurrent = document.querySelector('#breadcrumb-current');

const params = new URLSearchParams(window.location.search);
const exerciseId = params.get('id');

const selectedExercise = exerciseId
  ? exercises.find((item) => item.id === exerciseId) ?? null
  : null;

if (selectedExercise === null) {
  renderNotFound(detailsContainer, breadcrumbCurrent);
} else {
  renderExerciseDetails(selectedExercise, detailsContainer, breadcrumbCategory, breadcrumbCurrent);
}