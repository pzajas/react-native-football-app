export type Player = {
  id: string;
  name: string;
  rating: 'S' | 'A' | 'B' | 'C';
  description: string;
  active: boolean;
};

export const players: Player[] = [
  {
    id: 'p1',
    name: 'Płaczek',
    rating: 'S',
    description: 'Likes to dribble, sometimes dribbles himself',
    active: false,
  },
  {
    id: 'p2',
    name: 'Mateusz',
    rating: 'S',
    description: 'Fast and very strong, no skill tho',
    active: false,
  },
  {
    id: 'p3',
    name: 'Andrzej',
    rating: 'A',
    description: 'Like to show his belly, prolly gay',
    active: false,
  },
  { id: 'p4', name: 'Krystian', rating: 'A', description: 'description', active: false },
  { id: 'p5', name: 'Daniel', rating: 'A', description: 'description', active: false },
  { id: 'p6', name: 'Rafał', rating: 'A', description: 'description', active: false },
  {
    id: 'p7',
    name: 'Adrian',
    rating: 'B',
    description: 'Nice ass, also smells like flowers',
    active: false,
  },
  {
    id: 'p8',
    name: 'Sławek',
    rating: 'C',
    description: 'Very patient individual, likes posts',
    active: false,
  },
  {
    id: 'p9',
    name: 'Łukasz',
    rating: 'C',
    description: 'Arrives early and never loses the ball bag',
    active: false,
  },
  {
    id: 'p10',
    name: 'Dawid',
    rating: 'S',
    description: 'Goal machine with a built‑in GPS for the net',
    active: false,
  },
  { id: 'p11', name: 'Dima', rating: 'S', description: 'Works in Dino ', active: false },
  {
    id: 'p12',
    name: 'Dominik',
    rating: 'A',
    description: 'Always brings a Biedronka bag to the pitch',
    active: false,
  },
  {
    id: 'p13',
    name: 'Tomek',
    rating: 'A',
    description: 'Plays every pass like it’s a through‑ball',
    active: false,
  },
  {
    id: 'p14',
    name: 'Peter',
    rating: 'S',
    description: 'Bald, balder, the baldest',
    active: false,
  },
  { id: 'p15', name: 'Kamil', rating: 'A', description: 'Hats of, hats on', active: false },
  {
    id: 'p16',
    name: 'Wiktoria',
    rating: 'B',
    description: 'More masculine than some of us',
    active: false,
  },
  {
    id: 'p17',
    name: 'Przemek',
    rating: 'C',
    description: 'Always has six kilometers on his watch',
    active: false,
  },
];
