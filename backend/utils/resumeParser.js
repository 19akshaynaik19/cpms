const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

// Skills database for matching
const skillsDatabase = [
  // Programming Languages
  'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust', 'swift',
  'kotlin', 'typescript', 'scala', 'r', 'matlab', 'perl', 'shell', 'bash',
  
  // Web Technologies
  'html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
  'spring', 'laravel', 'codeigniter', 'bootstrap', 'tailwind', 'sass', 'less',
  
  // Databases
  'mysql', 'postgresql', 'mongodb', 'redis', 'sqlite', 'oracle', 'cassandra',
  'dynamodb', 'elasticsearch', 'firebase',
  
  // Cloud & DevOps
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github',
  'gitlab', 'bitbucket', 'terraform', 'ansible', 'vagrant',
  
  // Mobile Development
  'android', 'ios', 'react native', 'flutter', 'xamarin', 'ionic',
  
  // Data Science & AI
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn',
  'pandas', 'numpy', 'matplotlib', 'seaborn', 'jupyter', 'tableau', 'power bi',
  
  // Other Technologies
  'blockchain', 'solidity', 'ethereum', 'graphql', 'rest api', 'microservices',
  'agile', 'scrum', 'jira', 'confluence'
];

// Education patterns
const educationPatterns = [
  /b\.?tech|bachelor of technology/gi,
  /b\.?e\.?|bachelor of engineering/gi,
  /m\.?tech|master of technology/gi,
  /m\.?e\.?|master of engineering/gi,
  /b\.?sc|bachelor of science/gi,
  /m\.?sc|master of science/gi,
  /mba|master of business administration/gi,
  /phd|doctor of philosophy/gi
];

// Experience patterns
const experiencePatterns = [
  /(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/gi,
  /experience[:\s]*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/gi,
  /(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)/gi
];

// CGPA/GPA patterns
const cgpaPatterns = [
  /cgpa[:\s]*(\d+(?:\.\d+)?)/gi,
  /gpa[:\s]*(\d+(?:\.\d+)?)/gi,
  /grade[:\s]*(\d+(?:\.\d+)?)/gi
];

// Email pattern
const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;

// Phone pattern
const phonePattern = /(?:\+91|91)?[-.\s]?(?:\d{5}[-.\s]?\d{5}|\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\d{10})/g;

// Parse PDF resume
const parsePDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
};

// Parse DOCX resume
const parseDOCX = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX file');
  }
};

// Extract skills from text
const extractSkills = (text) => {
  const foundSkills = [];
  const lowerText = text.toLowerCase();
  
  skillsDatabase.forEach(skill => {
    const skillPattern = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    if (skillPattern.test(lowerText)) {
      foundSkills.push(skill);
    }
  });
  
  return [...new Set(foundSkills)]; // Remove duplicates
};

// Extract education information
const extractEducation = (text) => {
  const education = [];
  
  educationPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      education.push(...matches);
    }
  });
  
  return [...new Set(education)];
};

// Extract experience
const extractExperience = (text) => {
  const experiences = [];
  
  experiencePatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1]) {
        experiences.push(parseFloat(match[1]));
      }
    });
  });
  
  return experiences.length > 0 ? Math.max(...experiences) : 0;
};

// Extract CGPA
const extractCGPA = (text) => {
  const cgpaValues = [];
  
  cgpaPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1]) {
        const value = parseFloat(match[1]);
        if (value <= 10) { // Assuming 10-point scale
          cgpaValues.push(value);
        }
      }
    });
  });
  
  return cgpaValues.length > 0 ? Math.max(...cgpaValues) : null;
};

// Extract contact information
const extractContactInfo = (text) => {
  const emails = text.match(emailPattern) || [];
  const phones = text.match(phonePattern) || [];
  
  return {
    emails: [...new Set(emails)],
    phones: [...new Set(phones)]
  };
};

// Extract projects (basic pattern matching)
const extractProjects = (text) => {
  const projects = [];
  const lines = text.split('\n');
  
  let inProjectSection = false;
  let currentProject = '';
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Check if we're entering a project section
    if (/projects?|portfolio/gi.test(trimmedLine) && trimmedLine.length < 50) {
      inProjectSection = true;
      continue;
    }
    
    // Check if we're leaving project section
    if (inProjectSection && /experience|education|skills|certifications?/gi.test(trimmedLine) && trimmedLine.length < 50) {
      inProjectSection = false;
      if (currentProject) {
        projects.push(currentProject.trim());
        currentProject = '';
      }
      continue;
    }
    
    if (inProjectSection && trimmedLine) {
      if (trimmedLine.match(/^[•\-\*]/) || trimmedLine.match(/^\d+\./)) {
        // New project item
        if (currentProject) {
          projects.push(currentProject.trim());
        }
        currentProject = trimmedLine.replace(/^[•\-\*\d\.]\s*/, '');
      } else {
        // Continuation of current project
        currentProject += ' ' + trimmedLine;
      }
    }
  }
  
  if (currentProject) {
    projects.push(currentProject.trim());
  }
  
  return projects.filter(project => project.length > 10); // Filter out very short entries
};

// Extract certifications
const extractCertifications = (text) => {
  const certifications = [];
  const lines = text.split('\n');
  
  let inCertSection = false;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Check if we're entering a certification section
    if (/certifications?|certificates?|courses?/gi.test(trimmedLine) && trimmedLine.length < 50) {
      inCertSection = true;
      continue;
    }
    
    // Check if we're leaving certification section
    if (inCertSection && /experience|education|skills|projects?/gi.test(trimmedLine) && trimmedLine.length < 50) {
      inCertSection = false;
      continue;
    }
    
    if (inCertSection && trimmedLine) {
      if (trimmedLine.match(/^[•\-\*]/) || trimmedLine.match(/^\d+\./)) {
        certifications.push(trimmedLine.replace(/^[•\-\*\d\.]\s*/, ''));
      }
    }
  }
  
  return certifications.filter(cert => cert.length > 5);
};

// Main resume parsing function
const parseResume = async (buffer, mimeType) => {
  try {
    let text = '';
    
    // Parse based on file type
    if (mimeType === 'application/pdf') {
      text = await parsePDF(buffer);
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = await parseDOCX(buffer);
    } else {
      throw new Error('Unsupported file type for resume parsing');
    }
    
    // Extract information
    const skills = extractSkills(text);
    const education = extractEducation(text);
    const experience = extractExperience(text);
    const cgpa = extractCGPA(text);
    const contactInfo = extractContactInfo(text);
    const projects = extractProjects(text);
    const certifications = extractCertifications(text);
    
    return {
      skills,
      education,
      experience: experience > 0 ? `${experience} years` : 'Fresher',
      cgpa,
      contactInfo,
      projects,
      certifications,
      rawText: text.substring(0, 1000), // First 1000 characters for reference
      parsedAt: new Date()
    };
  } catch (error) {
    console.error('Resume parsing error:', error);
    throw error;
  }
};

// Analyze resume for job matching
const analyzeResumeForJob = (resumeData, jobRequirements) => {
  const analysis = {
    skillsMatch: 0,
    missingSkills: [],
    matchingSkills: [],
    overallScore: 0,
    recommendations: []
  };
  
  if (!resumeData.skills || !jobRequirements.skillsRequired) {
    return analysis;
  }
  
  const resumeSkills = resumeData.skills.map(skill => skill.toLowerCase());
  const requiredSkills = jobRequirements.skillsRequired.map(skill => skill.skill.toLowerCase());
  
  // Calculate skill match
  requiredSkills.forEach(skill => {
    if (resumeSkills.includes(skill)) {
      analysis.matchingSkills.push(skill);
    } else {
      analysis.missingSkills.push(skill);
    }
  });
  
  analysis.skillsMatch = requiredSkills.length > 0 
    ? (analysis.matchingSkills.length / requiredSkills.length) * 100 
    : 0;
  
  // Calculate overall score (simplified)
  analysis.overallScore = analysis.skillsMatch;
  
  // Generate recommendations
  if (analysis.missingSkills.length > 0) {
    analysis.recommendations.push(`Consider learning: ${analysis.missingSkills.slice(0, 3).join(', ')}`);
  }
  
  if (analysis.skillsMatch < 50) {
    analysis.recommendations.push('Your skills match is below 50%. Consider improving relevant skills.');
  }
  
  return analysis;
};

module.exports = {
  parseResume,
  analyzeResumeForJob,
  extractSkills,
  extractEducation,
  extractExperience,
  extractCGPA,
  extractContactInfo,
  extractProjects,
  extractCertifications
};