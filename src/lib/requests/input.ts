export const MAX_REQUEST_TEXT_CHARACTERS = 200;

export function isWithinRequestTextLimit(value: string): boolean {
  return Array.from(value).length <= MAX_REQUEST_TEXT_CHARACTERS;
}
