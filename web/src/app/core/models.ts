export const locations = [
  { city: 'Ibadan', state: 'Oyo' },
  { city: 'Lagos', state: 'Lagos' },
  { city: 'Abeokuta', state: 'Ogun' },
  { city: 'Abuja', state: 'FCT' },
];
export const breeds = [
  'Boerboel',
  'Caucasian Shepherd',
  'German Shepherd',
  'Golden Retriever',
  'Labrador Retriever',
  'Lhasa Apso',
  'Poodle',
  'Pug',
  'Rottweiler',
  'Samoyed',
  'Siberian Husky',
  'Mixed',
  'Unknown',
];
export const availability = ['Open to enquiries', 'Paused', 'Not available'] as const;
export interface Owner {
  id: string;
  name: string;
  email: string;
  city: string;
  verified: boolean;
  consentAt?: number;
  blocked: string[];
  suspended?: boolean;
  deletion?: boolean;
  admin?: boolean;
}
export interface Dog {
  id: string;
  owner: string;
  name: string;
  breed: string;
  sex: string;
  birth: string;
  estimated: boolean;
  city: string;
  photos: string[];
  availability: (typeof availability)[number];
  mature: boolean;
  accurate: boolean;
  colour: string;
  weight: string;
  temperament: string;
  vaccination: string;
  health: string;
  pedigree: string;
  litters: string;
  status: 'Draft' | 'Published' | 'Archived';
  hidden?: boolean;
  updated: number;
}
export type Status = 'Pending' | 'Accepted' | 'Closed' | 'Withdrawn' | 'Declined' | 'Cancelled';
export interface Connection {
  id: string;
  source: string;
  target: string;
  intro: string;
  status: Status;
  messages: { id: string; sender: string; text: string; time: number }[];
}
export interface Report {
  id: string;
  author: string;
  type: 'dog' | 'owner' | 'message';
  target: string;
  reason: string;
  details: string;
  resolution?: string;
}
export interface Activity {
  id: string;
  user: string;
  text: string;
  link: string;
  read: boolean;
}
export interface State {
  session: string;
  owners: Owner[];
  dogs: Dog[];
  connections: Connection[];
  activity: Activity[];
  reports: Report[];
}
export function blankDog(owner: Owner): Dog {
  return {
    id: crypto.randomUUID(),
    owner: owner.id,
    name: '',
    breed: '',
    sex: '',
    birth: '',
    estimated: false,
    city: owner.city,
    photos: [],
    availability: 'Not available',
    mature: false,
    accurate: false,
    colour: '',
    weight: '',
    temperament: '',
    vaccination: '',
    health: '',
    pedigree: '',
    litters: '',
    status: 'Draft',
    updated: Date.now(),
  };
}
export function months(birth: string, today = new Date()) {
  const date = new Date(birth + 'T00:00:00');
  return (
    (today.getFullYear() - date.getFullYear()) * 12 +
    today.getMonth() -
    date.getMonth() -
    Number(today.getDate() < date.getDate())
  );
}
export function age(d: Dog) {
  const n = months(d.birth);
  if (!Number.isFinite(n)) return 'Age unknown';
  const value = n >= 12 ? Math.floor(n / 12) : n;
  return (d.estimated ? '~' : '') + value + (n >= 12 ? ' year' : ' month') + (value === 1 ? '' : 's');
}
export function publicationIssue(d: Dog, owner: Owner) {
  if (!owner.verified) return 'Verify your email in Settings before publishing.';
  if (
    !d.name.trim() ||
    !d.breed.trim() ||
    !d.sex ||
    !d.city ||
    !d.availability ||
    !(months(d.birth) >= 0)
  )
    return 'Add a name, breed, sex, valid birth date, location and availability.';
  if (!d.photos.length) return 'Add at least one photo.';
  if (!d.accurate) return 'Confirm that the information is accurate.';
  return '';
}
export function eligible(d: Dog) {
  // Provisional demo floor only. Veterinary review is required before the pilot.
  return (
    d.status === 'Published' &&
    !d.hidden &&
    d.availability === 'Open to enquiries' &&
    d.mature &&
    months(d.birth) >= 18
  );
}
export function blocked(a: Owner, b: Owner) {
  return a.blocked.includes(b.id) || b.blocked.includes(a.id);
}
export function visible(s: State, d: Dog, user?: Owner) {
  const owner = s.owners.find((o) => o.id === d.owner);
  return (
    !!owner &&
    !owner.suspended &&
    !d.hidden &&
    d.status === 'Published' &&
    (!user || !blocked(user, owner))
  );
}
export function canPair(s: State, a: Dog, b: Dog) {
  const owner = s.owners.find((o) => o.id === a.owner);
  return (
    !!owner &&
    owner.verified &&
    !owner.suspended &&
    a.owner !== b.owner &&
    a.sex !== b.sex &&
    eligible(a) &&
    eligible(b) &&
    visible(s, b, owner)
  );
}
export function activePair(connections: Connection[], a: string, b: string) {
  return connections.find(
    (c) =>
      ['Pending', 'Accepted'].includes(c.status) &&
      ((c.source === a && c.target === b) || (c.source === b && c.target === a)),
  );
}
export function allowedTransition(current: Status, next: Status, sender: boolean) {
  if (current === 'Accepted') return next === 'Closed';
  return (
    current === 'Pending' && (sender ? next === 'Withdrawn' : next === 'Accepted' || next === 'Declined')
  );
}
export function reconcile(s: State) {
  for (const c of s.connections) {
    const a = s.dogs.find((d) => d.id === c.source)!;
    const b = s.dogs.find((d) => d.id === c.target)!;
    if (c.status === 'Pending' && !canPair(s, a, b)) c.status = 'Cancelled';
    const x = s.owners.find((o) => o.id === a.owner)!;
    const y = s.owners.find((o) => o.id === b.owner)!;
    if (c.status === 'Accepted' && blocked(x, y)) c.status = 'Closed';
  }
}
