# Jotai: Atoms, Derived Atoms, Action Atoms

Lesson branch for the EduTec course "State management in React".

## Goal

Build a temperature converter where only Celsius is stored and everything else is derived from it, and make every component subscribe only to what it renders.

## Requirements

- `celsiusAtom` is the only stored temperature; `fahrenheitAtom` is a read-write derived atom on top of it
- `saveReadingAtom` appends the current Celsius value rounded to one decimal; `clearReadingsAtom` does not notify subscribers when the list is already empty
- `averageAtom` and `rangeAtom` are read-only derived atoms (`null` for an empty list); `rangeAtom` keeps its reference while the readings stay the same
- `SaveButton` takes only the setter of `saveReadingAtom` and never re-renders
- `ReadingsSummary` shows the count, the average, the range and a `Clear readings` button and does not re-render when only the temperature changes

## Files to edit

- `src/atoms.ts`
- `src/components/save-button.tsx`
- `src/components/readings-summary.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
