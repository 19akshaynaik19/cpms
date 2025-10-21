export interface User {
  id: string;
  email: string;
  role: 'student' | 'company' | 'admin' | 'coordinator';
  profile?: Student | Company | Admin;
  isActive: boolean;
  isVerified: boolean;
  lastLogin?: string;
}

export interface Student {
  _id: string;
  user: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    gender?: string;
    phone: string;
    address?: {
      street?: string;
      city?: string;
      state?: string;
      pincode?: string;
      country?: string;
    };
    linkedinProfile?: string;
    githubProfile?: string;
    portfolio?: string;
  };
  academicInfo: {
    enrollmentNumber: string;
    rollNumber: string;
    branch: string;
    semester: number;
    batch: string;
    cgpa: number;
    backlogs: number;
    activeBacklogs: number;
    tenthPercentage?: number;
    twelfthPercentage?: number;
  };
  skills: {
    technical: Array<{
      name: string;
      level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
    }>;
    soft: string[];
    languages: Array<{
      name: string;
      proficiency: 'Basic' | 'Conversational' | 'Fluent' | 'Native';
    }>;
  };
  projects: Array<{
    title: string;
    description?: string;
    technologies: string[];
    githubLink?: string;
    liveLink?: string;
    startDate?: string;
    endDate?: string;
    isOngoing: boolean;
  }>;
  certifications: Array<{
    name: string;
    issuer?: string;
    issueDate?: string;
    expiryDate?: string;
    credentialId?: string;
    credentialUrl?: string;
  }>;
  achievements: Array<{
    title: string;
    description?: string;
    date?: string;
    issuer?: string;
  }>;
  resume?: {
    url: string;
    fileName: string;
    uploadedAt: string;
    parsedData?: {
      skills: string[];
      experience: string[];
      education: string[];
    };
  };
  preferences: {
    jobTypes: string[];
    locations: string[];
    salaryExpectation?: {
      min: number;
      max: number;
    };
    workMode: string[];
  };
  placementStatus: 'Not Placed' | 'Placed' | 'Multiple Offers' | 'Rejected';
  placedCompany?: string;
  offerDetails?: {
    package: number;
    designation: string;
    joiningDate: string;
    offerLetter: string;
  };
  isEligible: boolean;
  eligibilityReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  _id: string;
  user: string;
  companyInfo: {
    name: string;
    website?: string;
    logo?: string;
    industry: string;
    companySize?: string;
    foundedYear?: number;
    description?: string;
    headquarters?: {
      city?: string;
      state?: string;
      country?: string;
    };
  };
  contactInfo: {
    primaryContact: {
      name: string;
      designation?: string;
      email: string;
      phone: string;
    };
    hrContact?: {
      name?: string;
      email?: string;
      phone?: string;
    };
    address?: {
      street?: string;
      city?: string;
      state?: string;
      pincode?: string;
      country?: string;
    };
  };
  verification: {
    isVerified: boolean;
    verifiedBy?: string;
    verifiedAt?: string;
    documents: Array<{
      type: string;
      url: string;
      uploadedAt: string;
    }>;
  };
  preferences: {
    preferredBranches: string[];
    preferredBatches: string[];
    minCGPA: number;
    maxBacklogs: number;
    preferredLocations: string[];
    workMode: string[];
  };
  stats: {
    totalJobsPosted: number;
    totalDrives: number;
    totalHired: number;
    averagePackage: number;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  _id: string;
  user: string;
  name: string;
  designation: string;
  department?: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  _id: string;
  company: string | Company;
  title: string;
  description: string;
  requirements: {
    minCGPA: number;
    maxBacklogs: number;
    branches: string[];
    batches: string[];
    skills: string[];
    experience: {
      min: number;
      max: number;
    };
  };
  package: {
    min: number;
    max: number;
    currency: string;
    type: 'CTC' | 'LPA' | 'Fixed' | 'Negotiable';
  };
  location: {
    city?: string;
    state?: string;
    country: string;
    workMode: 'On-site' | 'Remote' | 'Hybrid';
  };
  jobType: 'Full-time' | 'Part-time' | 'Internship' | 'Contract';
  selectionProcess: {
    rounds: Array<{
      name: string;
      type: 'Aptitude' | 'Technical' | 'HR' | 'Group Discussion' | 'Presentation' | 'Other';
      duration?: number;
      description?: string;
      weightage?: number;
    }>;
    totalRounds: number;
  };
  applicationDeadline: string;
  driveDate: string;
  status: 'Draft' | 'Active' | 'Closed' | 'Cancelled';
  isUrgent: boolean;
  tags: string[];
  benefits: string[];
  applicationCount: number;
  shortlistedCount: number;
  hiredCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  student: string | Student;
  job: string | Job;
  company: string | Company;
  status: 'Applied' | 'Shortlisted' | 'Rejected' | 'Selected' | 'Withdrawn';
  appliedAt: string;
  resume?: {
    url: string;
    fileName: string;
  };
  coverLetter?: string;
  additionalDocuments: Array<{
    name: string;
    url: string;
    type: string;
  }>;
  screening: {
    isEligible: boolean;
    eligibilityReasons: string[];
    screeningScore?: number;
    screeningNotes?: string;
    screenedBy?: string;
    screenedAt?: string;
  };
  rounds: Array<{
    roundName: string;
    roundType: 'Aptitude' | 'Technical' | 'HR' | 'Group Discussion' | 'Presentation' | 'Other';
    status: 'Pending' | 'Scheduled' | 'Completed' | 'Passed' | 'Failed' | 'Absent';
    scheduledDate?: string;
    completedDate?: string;
    score?: number;
    maxScore?: number;
    feedback?: string;
    interviewer?: {
      name: string;
      email: string;
      designation: string;
    };
    notes?: string;
  }>;
  finalResult?: {
    status: 'Selected' | 'Rejected' | 'Waitlisted' | 'Pending';
    package?: number;
    designation?: string;
    joiningDate?: string;
    offerLetter?: string;
    notes?: string;
    decidedBy?: string;
    decidedAt?: string;
  };
  timeline: Array<{
    action: string;
    description: string;
    timestamp: string;
    performedBy?: string;
  }>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  role: 'student' | 'company';
  profileData: Partial<Student> | Partial<Company>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginationInfo {
  current: number;
  pages: number;
  total: number;
}
