import { blankDog, State } from './models';

// Fictional participants for the browser-only walkthrough. Never send these to an API.
export function demo(): State {
  const owners = [
    'Tola',
    'Ada',
    'Bayo',
    'Eni',
    'Ife',
    'Kemi',
    'Segun',
    'Nneka',
    'Lola',
    'Moderator',
  ].map((name, i) => ({
    id: 'u' + i,
    name,
    email: name.toLowerCase() + '@example.test',
    verified: true,
    consentAt: Date.now(),
    blocked: [],
    city: i === 8 ? 'Lagos' : 'Ibadan',
    admin: i === 9,
  }));
  const dogs = [
    ['Rex', 'German Shepherd', 'Male', 'Alert and playful', 'Black and tan'],
    ['Luna', 'Samoyed', 'Female', 'Gentle and sociable', 'White'],
    ['Bruno', 'Rottweiler', 'Male', 'Calm and confident', 'Black and tan'],
    ['Bella', 'Golden Retriever', 'Female', 'Friendly and curious', 'Golden'],
    ['Oreo', 'Pug', 'Male', 'Easygoing', 'Fawn'],
    ['Sky', 'Siberian Husky', 'Female', 'Active and independent', 'Grey and white'],
    ['Coco', 'Poodle', 'Female', 'Curious and bright', 'Apricot'],
    ['Duke', 'Labrador Retriever', 'Male', 'Loyal and outgoing', 'Chocolate'],
    ['Lucky', 'Mixed', 'Female', 'Friendly and playful', 'Tan and white'],
  ].map(([name, breed, sex, temperament, colour], i) => ({
    ...blankDog(owners[i]),
    id: 'd' + i,
    name,
    breed,
    sex,
    temperament,
    colour,
    birth: new Date().getFullYear() - [3, 2, 4, 3, 4, 2, 3, 5, 3][i] + '-01-01',
    health:
      i === 0
        ? 'Sensitive to chicken. No medical documents shared.'
        : i === 1
          ? 'Seasonal itching reported. Please ask about our last vet visit.'
          : '',
    photos: ['/dog-' + i + '.webp'],
    mature: true,
    accurate: true,
    status: 'Published' as const,
    availability: 'Open to enquiries' as const,
    updated: Date.now() - i * 60000,
  }));
  return {
    owners,
    dogs,
    session: '',
    reports: [],
    connections: [
      {
        id: 'intro',
        source: 'd1',
        target: 'd0',
        intro: 'Hi Tola! Could we talk about health screening for Rex and Luna?',
        status: 'Pending',
        messages: [],
      },
      {
        id: 'hello',
        source: 'd0',
        target: 'd3',
        intro: 'Hello! I would like to learn more about Bella.',
        status: 'Accepted',
        messages: [
          {
            id: 'first',
            sender: 'u3',
            text: 'Hi Tola! What would you like to know about Bella?',
            time: Date.now(),
          },
        ],
      },
    ],
    activity: [
      {
        id: 'n1',
        user: 'u0',
        text: 'Ada sent a connection request for Luna and Rex.',
        link: '/connections/intro',
        read: false,
      },
      { id: 'n2', user: 'u0', text: 'New message from Eni.', link: '/messages/hello', read: false },
    ],
  };
}
