/** Reader lifecycle must never launch or expand the terminal implicitly. */
export function readerTerminalLayout(active: boolean) {
  return { isReaderActive: active, isOpen: false, isMinimized: false, isFullPage: false };
}
export function readerKeyAction(key: string, editable: boolean, inTerminal: boolean) {
  if (inTerminal) return 'ignore';
  if (key === 'Backspace' && !editable) return 'prevent-navigation';
  if (key === 'Escape' && !editable) return 'close-reader';
  return 'ignore';
}
