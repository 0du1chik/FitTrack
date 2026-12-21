import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { setPending } from './form-state.js';
import { describeError } from './load-state.js';
const form = requireElement('#create-form', HTMLFormElement);
const statusEl = requireElement('#form-status', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)));
function buildNewExercise(data) {
    const title = String(data.get('title') ?? '').trim();
    const code = String(data.get('code') ?? '').trim() || `EX-${Date.now()}`;
    const category = String(data.get('category') ?? 'legs');
    const difficulty = String(data.get('difficulty') ?? 'medium');
    const unit = String(data.get('unit') ?? 'повт.');
    const baseReps = Number(data.get('baseReps') ?? 10);
    const shortDesc = String(data.get('shortDesc') ?? '').trim();
    const description = String(data.get('description') ?? '').trim();
    const techniqueNotesRaw = String(data.get('techniqueNotes') ?? '').trim();
    const categoryLabels = {
        chest: 'Грудні',
        back: 'Спина',
        legs: 'Ноги',
        shoulders: 'Плечі',
        core: "М'язи кору",
        cardio: 'Кардіо',
    };
    const difficultyLabels = {
        easy: 'Початковий',
        medium: 'Середній',
        hard: 'Просунутий',
    };
    return {
        code,
        title,
        category,
        categoryLabel: categoryLabels[category],
        difficulty,
        difficultyLabel: difficultyLabels[difficulty],
        baseReps: Number.isFinite(baseReps) ? baseReps : 10,
        unit,
        updatedAt: new Date().toISOString().slice(0, 10),
        image: String(data.get('image') ?? '').trim() || 'images/squat-800.webp',
        imageAlt: String(data.get('imageAlt') ?? '').trim() || title,
        imageCaption: String(data.get('imageCaption') ?? '').trim() || title,
        shortDesc,
        description,
        techniqueNotes: techniqueNotesRaw === '' ? null : techniqueNotesRaw,
        isAvailable: data.get('isAvailable') !== null,
        isBase: data.get('isBase') !== null,
        programLevels: [],
    };
}
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    const newItem = buildNewExercise(new FormData(form));
    setPending(form, statusEl, true, 'Збереження…');
    try {
        const created = await service.createItem(newItem);
        const url = new URL('details.html', window.location.href);
        url.searchParams.set('id', created.id);
        url.searchParams.set('notice', 'created');
        window.location.assign(url.toString());
    }
    catch (error) {
        const info = describeError(error);
        statusEl.textContent = info.message;
    }
    finally {
        setPending(form, statusEl, false);
    }
});
//# sourceMappingURL=create-page.js.map