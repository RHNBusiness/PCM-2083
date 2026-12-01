export const navigation = [
  { name: 'Overview', icon: '⌂' },
  { name: 'Announcements', icon: '▤' },
  { name: 'Classrooms', icon: '▦' },
  { name: 'Assignments', icon: '▣' },
  { name: 'Study Materials', icon: '▧' },
  { name: 'Academic Calendar', icon: '▦' },
  { name: 'Group Chat', icon: '◉' },
  { name: 'Student Directory', icon: '♙' },
] as const

export type PageName = (typeof navigation)[number]['name']

type PageDetails = {
  subtitle: string
  description: string
}

export const pageDetails: Partial<Record<PageName, PageDetails>> = {
  Assignments: {
    subtitle: 'LEARN AND SUBMIT',
    description: 'View assignments, submission instructions and upcoming deadlines.',
  },
  'Study Materials': {
    subtitle: 'YOUR LEARNING LIBRARY',
    description: 'Access notes, presentations, PDFs and study resources.',
  },
  'Academic Calendar': {
    subtitle: 'PLAN AHEAD',
    description: 'Keep track of academic schedules, examinations, holidays and events.',
  },
  'Group Chat': {
    subtitle: 'STAY CONNECTED',
    description: 'Connect with your BBA 2083 academic community.',
  },
  'Student Directory': {
    subtitle: 'OUR COMMUNITY',
    description: 'Discover the students and members of the BBA 2083 batch.',
  },
}
