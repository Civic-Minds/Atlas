/** A Markdown table cell: backslashes first, then pipes, so feed text can't end a cell early (code scanning #61). */
export function markdownCell(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
}
