export const NOTICES = {
    created: 'Позицію додано',
    deleted: 'Позицію видалено',
    updated: 'Зміни збережено',
};
export function readNotice(params) {
    const key = params.get('notice');
    if (key === null || !Object.hasOwn(NOTICES, key)) {
        return null;
    }
    const noticeKey = key === 'created' || key === 'deleted' || key === 'updated' ? key : null;
    if (noticeKey === null) {
        return null;
    }
    return {
        key: noticeKey,
        message: NOTICES[noticeKey],
    };
}
//# sourceMappingURL=notice.js.map