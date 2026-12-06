export interface Member {
  id: number;
  name: string;
  role: string;
}

export const MEMBERS: Member[] = [
  { id: 1, name: 'Anna Petrova', role: 'Frontend' },
  { id: 2, name: 'Boris Ivanov', role: 'Backend' },
  { id: 3, name: 'Daria Smirnova', role: 'Design' },
  { id: 4, name: 'Ivan Orlov', role: 'Frontend' },
  { id: 5, name: 'Maria Kuznetsova', role: 'QA' },
];

export function filterMembers(members: Member[], query: string): Member[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return members;
  }
  return members.filter(
    (member) => member.name.toLowerCase().includes(needle) || member.role.toLowerCase().includes(needle),
  );
}
