import type {
  CourseBand,
  CourseUnitDetail,
  CourseUnitSummary,
} from '../types/course'
import importedEfNotes from './efNotes.json'

type UnitWithoutSentences = Omit<CourseUnitDetail, 'sentences'>

const noteLevels = importedEfNotes as unknown as Array<{
  units: CourseUnitDetail[]
}>

export const unitDetails: CourseUnitDetail[] = noteLevels.flatMap((level) => level.units)

export const unitDetailMap = Object.fromEntries(
  unitDetails.map((unit) => [unit.id, unit]),
) as Record<string, CourseUnitDetail>

function unitsForLevel(levelNumber: number): CourseUnitSummary[] {
  return toUnitSummaries(unitDetails.filter((unit) => unit.levelId === `level-${levelNumber}`))
}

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
  { id: 'level-1', levelNumber: 1, bandCode: 'A1', units: unitsForLevel(1) },
  { id: 'level-2', levelNumber: 2, bandCode: 'A1', units: unitsForLevel(2) },
  { id: 'level-3', levelNumber: 3, bandCode: 'A1', units: unitsForLevel(3) },
  { id: 'level-4', levelNumber: 4, bandCode: 'A2', units: unitsForLevel(4) },
  { id: 'level-5', levelNumber: 5, bandCode: 'A2', units: unitsForLevel(5) },
  { id: 'level-6', levelNumber: 6, bandCode: 'A2', units: unitsForLevel(6) },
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
