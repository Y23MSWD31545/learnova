/**
 * mockDashboardData.js — Phase 3 Static Mock Data
 *
 * This is the single source of truth for all dashboard demo content.
 * Every export maps 1-to-1 with a future backend API response shape.
 *
 * Future backend integration:
 *   Replace each export with an async fetch / React Query / SWR call
 *   to the corresponding endpoint listed in the JSDoc comments.
 *
 * Components MUST import from this file and MUST NOT hardcode data.
 */

/* ------------------------------------------------------------------ */
/* User Profile                                                         */
/* Future: GET /api/v1/user/profile                                     */
/* ------------------------------------------------------------------ */
export const mockUser = {
  id:         'usr_demo_001',
  name:       'Ravi',
  lastName:   'T.',
  fullName:   'Ravi T.',
  email:      'ravi@learnova.ai',
  avatar:     'R',              // initials fallback until real avatar upload
  role:       'Student',
  joinedDate: '2026-06-01',
}

/* ------------------------------------------------------------------ */
/* Learning Path                                                        */
/* Future: GET /api/v1/learning/path                                    */
/* ------------------------------------------------------------------ */
export const mockLearningPath = {
  id:          'path_py_ml_001',
  title:       'Python for Machine Learning',
  description: 'A structured path from Python fundamentals to applied ML.',
  totalMilestones: 4,
  milestones: [
    {
      id:       'ms_001',
      label:    'Python Fundamentals',
      status:   'completed',   // 'completed' | 'in_progress' | 'locked'
      progress: 100,
    },
    {
      id:       'ms_002',
      label:    'Functions & OOP',
      status:   'in_progress',
      progress: 58,
    },
    {
      id:       'ms_003',
      label:    'NumPy & Pandas',
      status:   'locked',
      progress: 0,
    },
    {
      id:       'ms_004',
      label:    'Machine Learning Basics',
      status:   'locked',
      progress: 0,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Current Lesson (Continue Learning)                                   */
/* Future: GET /api/v1/learning/current-lesson                          */
/* ------------------------------------------------------------------ */
export const mockCurrentLesson = {
  id:             'les_002_03',
  title:          'Functions & OOP',
  subtitle:       'Object-Oriented Programming — Part 2',
  milestoneLabel: 'Milestone 2 of 4',
  progress:       58,
  difficulty:     'Intermediate',   // 'Beginner' | 'Intermediate' | 'Advanced'
  estimatedTime:  '~20 min',
  description:    'Pick up where you left off. Classes, inheritance, and encapsulation.',
}

/* ------------------------------------------------------------------ */
/* Overview Statistics                                                  */
/* Future: GET /api/v1/learning/progress                                */
/* ------------------------------------------------------------------ */
export const mockOverviewStats = [
  {
    id:        'stat_course',
    label:     'Current Course',
    value:     'Python for ML',
    subValue:  'Milestone 2 of 4',
    iconName:  'book',
    color:     'accent',
  },
  {
    id:        'stat_progress',
    label:     'Overall Progress',
    value:     '34%',
    subValue:  'Keep it up!',
    iconName:  'chart',
    color:     'accent',
  },
  {
    id:        'stat_streak',
    label:     'Learning Streak',
    value:     '7 Days',
    subValue:  '🔥 Personal best!',
    iconName:  'flame',
    color:     'success',
  },
  {
    id:        'stat_milestones',
    label:     'Milestones Done',
    value:     '1 / 4',
    subValue:  'Python Fundamentals',
    iconName:  'trophy',
    color:     'accent2',
  },
]

/* ------------------------------------------------------------------ */
/* Knowledge Profile                                                    */
/* Future: GET /api/v1/knowledge/profile  (AI/ML service output)        */
/* ------------------------------------------------------------------ */
export const mockKnowledgeProfile = [
  { id: 'kp_001', topic: 'Python Fundamentals', mastery: 90, status: 'strong' },
  { id: 'kp_002', topic: 'Functions',           mastery: 65, status: 'improving' },
  { id: 'kp_003', topic: 'OOP',                 mastery: 42, status: 'improving' },
  { id: 'kp_004', topic: 'NumPy',               mastery: 30, status: 'attention' },
  { id: 'kp_005', topic: 'Machine Learning',    mastery: 15, status: 'attention' },
]
// status legend:
//   'strong'    → mastery 70–100  → green
//   'improving' → mastery 40–69   → violet
//   'attention' → mastery 0–39    → red

/* ------------------------------------------------------------------ */
/* Knowledge Gaps                                                       */
/* Future: GET /api/v1/knowledge/gaps  (knowledge-gap analysis API)     */
/* ------------------------------------------------------------------ */
export const mockKnowledgeGaps = [
  {
    id:             'gap_001',
    topic:          'Object-Oriented Programming',
    mastery:        42,
    priority:       'high',     // 'high' | 'medium' | 'low'
    action:         'Review the OOP module then attempt the practice quiz.',
    actionLabel:    'Practice',
  },
  {
    id:             'gap_002',
    topic:          'Exception Handling',
    mastery:        28,
    priority:       'high',
    action:         'Complete the exception-handling mini-lesson.',
    actionLabel:    'Review',
  },
  {
    id:             'gap_003',
    topic:          'Data Structures',
    mastery:        35,
    priority:       'medium',
    action:         'Watch the linked-list and dict tutorial.',
    actionLabel:    'Watch',
  },
]

/* ------------------------------------------------------------------ */
/* AI Recommendations                                                   */
/* Future: GET /api/v1/recommendations  (recommendation engine)         */
/* ------------------------------------------------------------------ */
export const mockRecommendations = [
  {
    id:          'rec_001',
    title:       'Review OOP basics before continuing',
    reason:      'Your mastery score for OOP is 42%. A focused review will unlock the next milestone faster.',
    actionLabel: 'Start Review',
    iconName:    'refresh',
  },
  {
    id:          'rec_002',
    title:       'Try 5 intermediate function problems',
    reason:      'You scored well on function syntax. Practicing edge cases will push your mastery to 80%+.',
    actionLabel: 'Practice Now',
    iconName:    'code',
  },
  {
    id:          'rec_003',
    title:       "You're ready to preview NumPy",
    reason:      'Python Fundamentals is complete. A quick NumPy intro will motivate your OOP studies.',
    actionLabel: 'Begin Preview',
    iconName:    'sparkles',
  },
]

/* ------------------------------------------------------------------ */
/* Recent Activity                                                      */
/* Future: GET /api/v1/activity/recent                                  */
/* ------------------------------------------------------------------ */
export const mockRecentActivity = [
  {
    id:     'act_001',
    type:   'quiz',      // 'quiz' | 'lesson' | 'practice' | 'assessment'
    label:  'Quiz Completed',
    detail: 'Python Functions — 80%',
    time:   '2h ago',
  },
  {
    id:     'act_002',
    type:   'lesson',
    label:  'Lesson Completed',
    detail: 'OOP Basics Part 1',
    time:   'Yesterday',
  },
  {
    id:     'act_003',
    type:   'practice',
    label:  'Practice Session',
    detail: '30 min · 12 problems solved',
    time:   '2 days ago',
  },
  {
    id:     'act_004',
    type:   'assessment',
    label:  'Assessment Result',
    detail: 'Fundamentals — 88 / 100',
    time:   '3 days ago',
  },
]

/* ------------------------------------------------------------------ */
/* Next Action                                                          */
/* Future: GET /api/v1/learning/next-action  (adaptive engine output)   */
/* ------------------------------------------------------------------ */
export const mockNextAction = {
  id:            'next_001',
  title:         'Continue: Functions & OOP',
  description:   "Pick up where you left off. You're 58% through this milestone — only 42% to go.",
  estimatedTime: '~20 min',
  difficulty:    'Intermediate',
  ctaLabel:      'Continue Learning',
}
