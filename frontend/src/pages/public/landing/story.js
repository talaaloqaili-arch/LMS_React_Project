// The text of every chapter. The order is the same as in stage/createStage.js
export const CHAPTERS = [
  { id: 'start', name: 'Start', title: ['Ready before', 'the doors open'], text: 'Training for store and restaurant teams: the products, the till and the customer', color: '#eef3fb' },
  { id: 'how', name: 'Learn', title: ['From first day', 'to floor ready'], text: 'Videos and readings of about five minutes, so they fit between two customers', color: '#ffe9d9' },
  { id: 'ask', name: 'Ask', title: ['Stuck?', 'Just ask'], text: 'The AI study assistant answers from the lessons of your course. Your training team answers on the Q&A board for everything else', color: '#d8f5ea' },
  { id: 'test', name: 'Test', title: ['Now show', 'what you know'], text: 'Choose the right answer, or write what you would do when the queue is long and the customer is not happy', color: '#111925', dark: true },
  { id: 'grade', name: 'Grade', title: ['Graded by', 'a person'], text: 'The AI can suggest points and feedback. Your trainer reads your answer and always decides', color: '#eef3fb' },
  { id: 'scenario', name: 'Customer', title: ['The customer', 'is waiting'], color: '#2563eb', dark: true },
  { id: 'courses', name: 'Popular', title: ['Courses to', 'start today'], color: '#ffd9a0' },
  { id: 'instructors', name: 'Team', title: ['Your own', 'training team'], text: 'The admins of your company add the courses, follow every learner and answer your questions. No outside teachers, no payments', color: '#c81f30', dark: true },
  { id: 'badge', name: 'Badge', title: ['Pick up', 'your badge'], text: 'Two roles: employees learn, admins run the training', color: '#10b981' },
]

// mood: 0 = angry, 1 = still waiting, 2 = happy
export const CUSTOMERS = [
  {
    says: 'I bought this milk yesterday and it is already expired!',
    replies: [
      ['Our policy is no returns on food', 0, 'A rule is not an answer. The customer still has a carton of bad milk and now feels alone with it'],
      ['You should have checked the date', 0, 'It may be true, but now you have an argument in front of the whole queue'],
      ['Expired since yesterday, that is not right. I will bring you a fresh one now, or your money back', 2, 'You named the problem and gave two clear ways out. That is the method our courses teach'],
    ],
  },
  {
    says: 'I have been waiting twenty minutes for one sandwich',
    replies: [
      ['Twenty minutes is long. Let me check with the kitchen and come back to you in one minute', 2, 'You repeated the problem and promised a time you control. Now keep it: come back in one minute'],
      ['We are very busy today', 1, 'The customer can see that. Tell them what happens next instead'],
      ['It is not my table', 0, 'For the guest, you are the restaurant. Take them to someone who can help'],
    ],
  },
  {
    says: 'Does this cake have nuts? My son is allergic',
    replies: [
      ['I do not think so', 0, 'A guess is dangerous with an allergy. Never answer from memory'],
      ['Let me check the allergen sheet with you. If it is not clear, I would not risk it', 2, 'You checked, and you were honest about the limit. That keeps a child safe'],
      ['You can take them off', 0, 'Traces stay on the cake. For an allergy this is not safe'],
    ],
  },
]
