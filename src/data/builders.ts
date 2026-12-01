import type { LessonLine, LessonSection } from '../types/course'

export function line(id: string, textEn: string, textZh: string, speaker?: string): LessonLine {
  return {
    id,
    speaker,
    textEn,
    textZh,
  }
}

export function dialogue(
  id: string,
  titleEn: string,
  titleZh: string,
  lines: LessonLine[],
): LessonSection {
  return {
    id,
    type: 'dialogue',
    titleEn,
    titleZh,
    lines,
  }
}

export function article(
  id: string,
  titleEn: string,
  titleZh: string,
  lines: LessonLine[],
): LessonSection {
  return {
    id,
    type: 'article',
    titleEn,
    titleZh,
    lines,
  }
}

export function chunk(
  id: string,
  titleEn: string,
  titleZh: string,
  lines: LessonLine[],
): LessonSection {
  return {
    id,
    type: 'chunk',
    titleEn,
    titleZh,
    lines,
  }
}

/** A chunk = a word / phrase plus one example sentence that shows how to use it. */
export function chunkLine(id: string, chunkText: string, exampleEn: string): LessonLine {
  return {
    id,
    chunk: chunkText,
    textEn: exampleEn,
    textZh: '',
  }
}
