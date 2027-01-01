import { normalize } from './collection.js';

export function createHighlightedText(
  text: string,
  query: string,
): readonly (string | HTMLElement)[] {
  const needle = normalize(query);
  if (needle === '') {
    return [text];
  }

  const lowerText = text.toLocaleLowerCase('uk-UA');
  const index = lowerText.indexOf(needle);
  if (index === -1) {
    return [text];
  }

  const mark = document.createElement('mark');
  mark.textContent = text.slice(index, index + needle.length);

  return [text.slice(0, index), mark, text.slice(index + needle.length)];
}
