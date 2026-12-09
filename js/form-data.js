import { CATEGORY_LABELS } from './filters.js';
const DIFFICULTY_LABELS = Object.freeze({
    easy: 'Початковий',
    medium: 'Середній',
    hard: 'Просунутий',
});
export function normalizeText(value) {
    return String(value ?? '')
        .trim()
        .replace(/\s+/g, ' ');
}
export function formDataToItem(formData, existingItem = null) {
    const title = normalizeText(formData.get('title'));
    const category = String(formData.get('category') ?? 'legs');
    const difficulty = String(formData.get('difficulty') ?? 'medium');
    const rawReps = String(formData.get('baseReps') ?? '').trim();
    const baseReps = rawReps === '' ? null : Number(rawReps);
    const rawCaption = normalizeText(formData.get('imageCaption'));
    const rawDescription = normalizeText(formData.get('description'));
    const shortDesc = normalizeText(formData.get('shortDesc'));
    const rawId = String(formData.get('id') ?? '').trim();
    const id = rawId !== '' ? rawId : crypto.randomUUID();
    return {
        id,
        code: normalizeText(formData.get('code')).toUpperCase(),
        title,
        category,
        categoryLabel: CATEGORY_LABELS[category] ?? category,
        difficulty,
        difficultyLabel: DIFFICULTY_LABELS[difficulty] ?? difficulty,
        baseReps,
        unit: String(formData.get('unit') ?? 'повт.'),
        updatedAt: String(formData.get('updatedAt') ?? ''),
        image: normalizeText(formData.get('image')),
        imageAlt: normalizeText(formData.get('imageAlt')),
        imageCaption: rawCaption !== '' ? rawCaption : title,
        shortDesc,
        description: rawDescription !== '' ? rawDescription : shortDesc,
        isAvailable: formData.has('isAvailable'),
        isBase: formData.has('isBase'),
        programLevels: existingItem?.programLevels ?? [
            { level: 'Початковий (Beginner)', sets: 3, reps: '10 – 12', percent1RM: 60 },
            { level: 'Середній (Intermediate)', sets: 4, reps: '8', percent1RM: 75 },
            { level: 'Просунутий (Advanced)', sets: 5, reps: '5', percent1RM: 85 },
        ],
    };
}
export function formDataToFeedback(formData) {
    const rawPhone = normalizeText(formData.get('phone'));
    return {
        exerciseId: String(formData.get('exerciseId') ?? ''),
        email: normalizeText(formData.get('email')),
        phone: rawPhone === '' ? null : rawPhone,
        rating: Number(formData.get('rating')),
        trainingDate: String(formData.get('trainingDate') ?? ''),
        trainingTime: String(formData.get('trainingTime') ?? ''),
        comment: normalizeText(formData.get('comment')),
        consent: formData.has('consent'),
    };
}
export function fillForm(form, item) {
    const scalarFields = [
        'id',
        'code',
        'title',
        'category',
        'baseReps',
        'unit',
        'updatedAt',
        'image',
        'imageAlt',
        'imageCaption',
        'shortDesc',
        'description',
    ];
    for (const fieldName of scalarFields) {
        const field = form.elements.namedItem(fieldName);
        if (field !== null && item[fieldName] !== undefined && item[fieldName] !== null) {
            field.value = String(item[fieldName]);
        }
    }
    const difficultyRadios = form.elements.namedItem('difficulty');
    if (difficultyRadios !== null) {
        difficultyRadios.value = item.difficulty;
    }
    const isAvailableBox = form.elements.namedItem('isAvailable');
    if (isAvailableBox !== null) {
        isAvailableBox.checked = Boolean(item.isAvailable);
    }
    const isBaseBox = form.elements.namedItem('isBase');
    if (isBaseBox !== null) {
        isBaseBox.checked = Boolean(item.isBase);
    }
}
//# sourceMappingURL=form-data.js.map