// Application Status Constants
export const APPLICATION_STATUS = {
  APPLIED: 'applied',
  SHORTLISTED: 'shortlisted',
  INTERVIEW_SCHEDULED: 'interview-scheduled',
  INTERVIEWED: 'interviewed',
  SELECTED: 'selected',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export const APPLICATION_STATUS_LABELS = {
  [APPLICATION_STATUS.APPLIED]: 'Applied',
  [APPLICATION_STATUS.SHORTLISTED]: 'Shortlisted',
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: 'Interview Scheduled',
  [APPLICATION_STATUS.INTERVIEWED]: 'Interviewed',
  [APPLICATION_STATUS.SELECTED]: 'Selected',
  [APPLICATION_STATUS.REJECTED]: 'Rejected',
  [APPLICATION_STATUS.WITHDRAWN]: 'Withdrawn',
};

export const APPLICATION_STATUS_COLORS = {
  [APPLICATION_STATUS.APPLIED]: 'primary',
  [APPLICATION_STATUS.SHORTLISTED]: 'blue',
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: 'purple',
  [APPLICATION_STATUS.INTERVIEWED]: 'indigo',
  [APPLICATION_STATUS.SELECTED]: 'success',
  [APPLICATION_STATUS.REJECTED]: 'danger',
  [APPLICATION_STATUS.WITHDRAWN]: 'gray',
};

// Job Status Constants
export const JOB_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
};

export const JOB_STATUS_LABELS = {
  [JOB_STATUS.DRAFT]: 'Draft',
  [JOB_STATUS.ACTIVE]: 'Active',
  [JOB_STATUS.PAUSED]: 'Paused',
  [JOB_STATUS.CLOSED]: 'Closed',
  [JOB_STATUS.CANCELLED]: 'Cancelled',
};

// Job Types
export const JOB_TYPES = {
  FULL_TIME: 'full-time',
  PART_TIME: 'part-time',
  INTERNSHIP: 'internship',
  CONTRACT: 'contract',
  TEMPORARY: 'temporary',
};

export const JOB_TYPE_LABELS = {
  [JOB_TYPES.FULL_TIME]: 'Full Time',
  [JOB_TYPES.PART_TIME]: 'Part Time',
  [JOB_TYPES.INTERNSHIP]: 'Internship',
  [JOB_TYPES.CONTRACT]: 'Contract',
  [JOB_TYPES.TEMPORARY]: 'Temporary',
};

// Work Modes
export const WORK_MODES = {
  ON_SITE: 'on-site',
  REMOTE: 'remote',
  HYBRID: 'hybrid',
};

export const WORK_MODE_LABELS = {
  [WORK_MODES.ON_SITE]: 'On-site',
  [WORK_MODES.REMOTE]: 'Remote',
  [WORK_MODES.HYBRID]: 'Hybrid',
};

// Job Categories
export const JOB_CATEGORIES = [
  'Software Development',
  'Data Science',
  'Machine Learning',
  'Cybersecurity',
  'Cloud Computing',
  'Mobile Development',
  'Web Development',
  'DevOps',
  'Quality Assurance',
  'Product Management',
  'UI/UX Design',
  'Business Analyst',
  'Consulting',
  'Sales',
  'Marketing',
  'Finance',
  'Operations',
  'Human Resources',
  'Other',
];

// Engineering Branches
export const ENGINEERING_BRANCHES = [
  'Computer Science Engineering',
  'Information Technology',
  'Electronics and Communication Engineering',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'Aerospace Engineering',
  'Other',
];

// Company Industries
export const COMPANY_INDUSTRIES = [
  'Information Technology',
  'Software Development',
  'Consulting',
  'Financial Services',
  'Healthcare',
  'Manufacturing',
  'E-commerce',
  'Telecommunications',
  'Automotive',
  'Aerospace',
  'Energy',
  'Education',
  'Government',
  'Non-profit',
  'Other',
];

// Company Sizes
export const COMPANY_SIZES = {
  STARTUP: 'startup',
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  ENTERPRISE: 'enterprise',
};

export const COMPANY_SIZE_LABELS = {
  [COMPANY_SIZES.STARTUP]: 'Startup (1-10 employees)',
  [COMPANY_SIZES.SMALL]: 'Small (11-50 employees)',
  [COMPANY_SIZES.MEDIUM]: 'Medium (51-200 employees)',
  [COMPANY_SIZES.LARGE]: 'Large (201-1000 employees)',
  [COMPANY_SIZES.ENTERPRISE]: 'Enterprise (1000+ employees)',
};

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  COMPANY: 'company',
  ADMIN: 'admin',
  COORDINATOR: 'coordinator',
};

export const USER_ROLE_LABELS = {
  [USER_ROLES.STUDENT]: 'Student',
  [USER_ROLES.COMPANY]: 'Company',
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.COORDINATOR]: 'Coordinator',
};

// Placement Status
export const PLACEMENT_STATUS = {
  SEEKING: 'seeking',
  PLACED: 'placed',
  NOT_SEEKING: 'not-seeking',
  HIGHER_STUDIES: 'higher-studies',
};

export const PLACEMENT_STATUS_LABELS = {
  [PLACEMENT_STATUS.SEEKING]: 'Seeking Placement',
  [PLACEMENT_STATUS.PLACED]: 'Placed',
  [PLACEMENT_STATUS.NOT_SEEKING]: 'Not Seeking',
  [PLACEMENT_STATUS.HIGHER_STUDIES]: 'Higher Studies',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  JOB_ALERT: 'job-alert',
  APPLICATION_UPDATE: 'application-update',
  INTERVIEW_SCHEDULED: 'interview-scheduled',
  PLACEMENT_DRIVE: 'placement-drive',
  DEADLINE_REMINDER: 'deadline-reminder',
  SYSTEM_UPDATE: 'system-update',
  ANNOUNCEMENT: 'announcement',
  WELCOME: 'welcome',
  VERIFICATION: 'verification',
  OFFER_RECEIVED: 'offer-received',
  GENERAL: 'general',
};

// Priority Levels
export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const PRIORITY_LABELS = {
  [PRIORITY_LEVELS.LOW]: 'Low',
  [PRIORITY_LEVELS.MEDIUM]: 'Medium',
  [PRIORITY_LEVELS.HIGH]: 'High',
  [PRIORITY_LEVELS.URGENT]: 'Urgent',
};

export const PRIORITY_COLORS = {
  [PRIORITY_LEVELS.LOW]: 'gray',
  [PRIORITY_LEVELS.MEDIUM]: 'blue',
  [PRIORITY_LEVELS.HIGH]: 'warning',
  [PRIORITY_LEVELS.URGENT]: 'danger',
};

// Skill Levels
export const SKILL_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert',
};

export const SKILL_LEVEL_LABELS = {
  [SKILL_LEVELS.BEGINNER]: 'Beginner',
  [SKILL_LEVELS.INTERMEDIATE]: 'Intermediate',
  [SKILL_LEVELS.ADVANCED]: 'Advanced',
  [SKILL_LEVELS.EXPERT]: 'Expert',
};

// File Types
export const ALLOWED_FILE_TYPES = {
  RESUME: ['pdf', 'doc', 'docx'],
  IMAGE: ['jpg', 'jpeg', 'png', 'gif'],
  DOCUMENT: ['pdf', 'doc', 'docx', 'txt'],
};

export const MAX_FILE_SIZES = {
  RESUME: 10 * 1024 * 1024, // 10MB
  IMAGE: 5 * 1024 * 1024,   // 5MB
  DOCUMENT: 10 * 1024 * 1024, // 10MB
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME: 'MMM dd, yyyy HH:mm',
  TIME: 'HH:mm',
  RELATIVE: 'relative',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50, 100],
  MAX_PAGE_SIZE: 100,
};

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: '/auth',
  STUDENT: '/student',
  COMPANY: '/company',
  ADMIN: '/admin',
  JOBS: '/jobs',
  APPLICATIONS: '/applications',
  NOTIFICATIONS: '/notifications',
  CHAT: '/chat',
  ANALYTICS: '/analytics',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebarCollapsed',
  TABLE_PREFERENCES: 'tablePreferences',
};

// Theme Configuration
export const THEME_CONFIG = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

// Breakpoints (matching Tailwind CSS)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Toast Configuration
export const TOAST_CONFIG = {
  DURATION: {
    SUCCESS: 3000,
    ERROR: 5000,
    WARNING: 4000,
    INFO: 4000,
  },
  POSITION: 'top-right',
};

// Chart Colors
export const CHART_COLORS = [
  '#3b82f6', // blue-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#06b6d4', // cyan-500
  '#84cc16', // lime-500
  '#f97316', // orange-500
  '#ec4899', // pink-500
  '#6366f1', // indigo-500
];

// Status Icons
export const STATUS_ICONS = {
  [APPLICATION_STATUS.APPLIED]: 'clock',
  [APPLICATION_STATUS.SHORTLISTED]: 'check-circle',
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: 'calendar',
  [APPLICATION_STATUS.INTERVIEWED]: 'user-check',
  [APPLICATION_STATUS.SELECTED]: 'check-circle-2',
  [APPLICATION_STATUS.REJECTED]: 'x-circle',
  [APPLICATION_STATUS.WITHDRAWN]: 'minus-circle',
};

// Default Values
export const DEFAULTS = {
  PAGE_SIZE: 10,
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 4000,
  ANIMATION_DURATION: 300,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};