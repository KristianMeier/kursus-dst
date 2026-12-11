/** The current text of an <input> from its (input) or (change) event. */
export function inputValue(event: Event): string {
  return (event.target as HTMLInputElement).value;
}

/** Whether a checkbox is ticked, from its (change) event. */
export function inputChecked(event: Event): boolean {
  return (event.target as HTMLInputElement).checked;
}
