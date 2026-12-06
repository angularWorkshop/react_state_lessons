# Jotai: Lists with splitAtom and an Atom per Id

Lesson branch for the EduTec course "State management in React".

## Goal

Render a shopping list where every row subscribes to its own item atom, and edit items by id through a small atom family.

## Requirements

- `itemAtomsAtom = splitAtom(itemsAtom, getId)` with a stable key extractor: item atoms survive toggles, removals and moves
- `addItemAtom`, `removeItemAtom` and `moveItemAtom` go through the split atom's `insert`, `remove` and `move` actions; moves past the edges do nothing
- `createFamily(create)` caches one atom per param and has `has`, `remove` and `size`; `itemFamily(id)` reads and patches an item by id
- removing an item also removes its family entry and clears the selection that points to it
- `ItemList` renders memoized `ItemRow`s keyed by the atom: toggling one item re-renders only its row, removing an item does not re-render the others

## Files to edit

- `src/list-atoms.ts`
- `src/item-family.ts`
- `src/components/item-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
