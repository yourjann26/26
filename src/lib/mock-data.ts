import type { Note } from './types';

export const mockNotes: Note[] = [
  {
    id: '1',
    title: 'First Note: Brutalism in Web Design',
    content: 'Brutalism in web design is a style that is characterized by its raw, unpolished, and minimalist aesthetic. It often features stark, high-contrast typography, a lack of ornamentation, and a focus on functionality over form. This note explores the principles of brutalist design and its application in modern web development.',
    tags: ['design', 'webdev', 'brutalism', 'ui/ux'],
    createdAt: new Date('2023-10-26T10:00:00Z').toISOString(),
    updatedAt: new Date('2023-10-26T10:00:00Z').toISOString(),
  },
  {
    id: '2',
    title: 'Cmd+K Interface Patterns',
    content: 'Implementing a Cmd+K style command palette is a great way to improve keyboard navigation and user efficiency. This note details the key components: a quick search input, a list of actions, and seamless integration with the application state.',
    tags: ['keyboard-shortcuts', 'ui/ux', 'react'],
    createdAt: new Date('2023-10-27T11:30:00Z').toISOString(),
    updatedAt: new Date('2023-10-27T11:30:00Z').toISOString(),
  },
  {
    id: '3',
    title: 'AI-Powered Tagging',
    content: 'Using generative AI to suggest tags for content can significantly improve organization and discoverability. This involves sending note content to a model and receiving a structured list of relevant tags. The key is to craft a good prompt.',
    tags: ['ai', 'genai', 'nlp', 'organization'],
    createdAt: new Date('2023-10-28T14:00:00Z').toISOString(),
    updatedAt: new Date('2023-10-28T14:00:00Z').toISOString(),
  },
];
