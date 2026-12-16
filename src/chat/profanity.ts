import filter from 'leo-profanity'
import { flatWords } from 'russian-bad-words'

filter.add(flatWords)

export function censorProfanity(text: string): string {
  const cleaned = filter.clean(text)
  // Check words adjacent to punctuation that leo-profanity does not split on.
  return cleaned.replace(/[\p{L}\p{M}\p{N}]+/gu, (word) => filter.clean(word))
}
