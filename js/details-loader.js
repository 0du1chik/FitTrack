export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameCategory = await service.getItemsByCategory(item.category, signal);
    const related = sameCategory
        .filter((other) => other.id !== item.id && other.difficulty !== item.difficulty)
        .slice(0, 3);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related,
    };
}
//# sourceMappingURL=details-loader.js.map