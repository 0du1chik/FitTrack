export const NOTICES = {
  created: 'Позицію додано',
  deleted: 'Позицію видалено',
  updated: 'Зміни збережено',
} as const;

export type NoticeKey = keyof typeof NOTICES;

export interface Notice {
  readonly key: NoticeKey;
  readonly message: string;
}

export function readNotice(params: URLSearchParams): Notice | null {
  const key = params.get('notice');
  if (key === null || !Object.hasOwn(NOTICES, key)) {
    return null;
  }
  const noticeKey =
    key === 'created' || key === 'deleted' || key === 'updated' ? key : null;
  if (noticeKey === null) {
    return null;
  }
  return {
    key: noticeKey,
    message: NOTICES[noticeKey],
  };
}
