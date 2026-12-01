import type {
  CourseBand,
  CourseUnitDetail,
  CourseUnitSummary,
  SentenceGroup,
} from '../types/course'
import {
  sentenceGroups as level1SentenceGroups,
  unitDetails as level1UnitDetails,
} from './level1'
import {
  sentenceGroups as level2SentenceGroups,
  unitDetails as level2UnitDetails,
} from './level2'
import {
  sentenceGroups as level3SentenceGroups,
  unitDetails as level3UnitDetails,
} from './level3'
import {
  sentenceGroups as level4SentenceGroups,
  unitDetails as level4UnitDetails,
} from './level4'
import {
  sentenceGroups as level5SentenceGroups,
  unitDetails as level5UnitDetails,
} from './level5'
import {
  sentenceGroups as level6SentenceGroups,
  unitDetails as level6UnitDetails,
} from './level6'

type UnitWithoutSentences = Omit<CourseUnitDetail, 'sentences'>

export const unitDetails: UnitWithoutSentences[] = [
  ...level1UnitDetails,
  ...level2UnitDetails,
  ...level3UnitDetails,
  ...level4UnitDetails,
  ...level5UnitDetails,
  ...level6UnitDetails,
]

const sentenceGroups: Record<string, SentenceGroup> = {
  ...level1SentenceGroups,
  ...level2SentenceGroups,
  ...level3SentenceGroups,
  ...level4SentenceGroups,
  ...level5SentenceGroups,
  ...level6SentenceGroups,
}

export const unitDetailMap = Object.fromEntries(
  unitDetails.map((unit) => [unit.id, { ...unit, sentences: sentenceGroups[unit.id] }]),
) as Record<string, CourseUnitDetail>

function toUnitSummaries(units: UnitWithoutSentences[]): CourseUnitSummary[] {
  return units.map((unit) => ({
    id: unit.id,
    unitNumber: unit.unitNumber,
    titleEn: unit.titleEn,
    titleZh: unit.titleZh,
    available: unit.available,
  }))
}

/** Roadmap placeholders for levels that have no content yet. */
function lockedUnits(prefix: string, titles: string[]): CourseUnitSummary[] {
  return titles.map((titleEn, index) => ({
    id: `${prefix}-u${index + 1}`,
    unitNumber: index + 1,
    titleEn,
    titleZh: '',
    available: false,
  }))
}

const bandMeta: Array<Pick<CourseBand, 'id' | 'label' | 'subtitle'>> = [
  { id: 'A1', label: 'Beginner', subtitle: 'A1 Level' },
  { id: 'A2', label: 'Elementary', subtitle: 'A2 Level' },
  { id: 'B1', label: 'Intermediate', subtitle: 'B1 Level' },
  { id: 'B2', label: 'Upper intermediate', subtitle: 'B2 Level' },
]

const levelConfig: Array<{
  id: string
  levelNumber: number
  bandCode: CourseBand['id']
  units: CourseUnitSummary[]
}> = [
  { id: 'level-1', levelNumber: 1, bandCode: 'A1', units: toUnitSummaries(level1UnitDetails) },
  { id: 'level-2', levelNumber: 2, bandCode: 'A1', units: toUnitSummaries(level2UnitDetails) },
  { id: 'level-3', levelNumber: 3, bandCode: 'A1', units: toUnitSummaries(level3UnitDetails) },
  { id: 'level-4', levelNumber: 4, bandCode: 'A2', units: toUnitSummaries(level4UnitDetails) },
  { id: 'level-5', levelNumber: 5, bandCode: 'A2', units: toUnitSummaries(level5UnitDetails) },
  { id: 'level-6', levelNumber: 6, bandCode: 'A2', units: toUnitSummaries(level6UnitDetails) },
  {
    id: 'level-7',
    levelNumber: 7,
    bandCode: 'B1',
    units: lockedUnits('b1-l7', [
      'The future',
      'Hopes and dreams',
      'Interviewing',
      'Television',
      'Education',
      'Dealing with information',
    ]),
  },
  {
    id: 'level-8',
    levelNumber: 8,
    bandCode: 'B1',
    units: lockedUnits('b1-l8', [
      'Music',
      'Living better',
      'Careers',
      'Business travel',
      'Products and innovation',
      'Relationships',
    ]),
  },
  {
    id: 'level-9',
    levelNumber: 9,
    bandCode: 'B1',
    units: lockedUnits('b1-l9', [
      'Eating out',
      'Negotiating',
      'Stages of life',
      'Health and safety',
      'Moving to a new city',
      'Social occasions',
    ]),
  },
  {
    id: 'level-10',
    levelNumber: 10,
    bandCode: 'B2',
    units: lockedUnits('b2-l10', [
      'Critical thinking',
      'Media and influence',
      'Science and ethics',
      'Public debate',
      'Culture and identity',
      'Evidence and argument',
    ]),
  },
  {
    id: 'level-11',
    levelNumber: 11,
    bandCode: 'B2',
    units: lockedUnits('b2-l11', [
      'Leadership and teams',
      'Sales strategy',
      'Software and systems',
      'Negotiation and conflict',
      'Finance and risk',
      'Presenting proposals',
    ]),
  },
  {
    id: 'level-12',
    levelNumber: 12,
    bandCode: 'B2',
    units: lockedUnits('b2-l12', [
      'Global challenges',
      'Literature and interpretation',
      'News and public affairs',
      'Research and innovation',
      'Complex life decisions',
      'Long-form discussion',
    ]),
  },
]

export const courseBands: CourseBand[] = bandMeta.map((band) => ({
  ...band,
  levels: levelConfig
    .filter((level) => level.bandCode === band.id)
    .map((level) => ({
      id: level.id,
      levelNumber: level.levelNumber,
      title: `Level ${level.levelNumber}`,
      bandCode: band.id,
      bandLabel: band.label,
      units: level.units,
    })),
}))
