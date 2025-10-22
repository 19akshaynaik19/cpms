const pdfParse = require('pdf-parse');
const natural = require('natural');

const parseResume = async (pdfBuffer) => {
  try {
    const data = await pdfParse(pdfBuffer);
    const text = data.text;
    
    const parsedData = {
      skills: extractSkills(text),
      experience: extractExperience(text),
      education: extractEducation(text),
      projects: extractProjects(text),
      email: extractEmail(text),
      phone: extractPhone(text)
    };
    
    return parsedData;
  } catch (error) {
    console.error('Resume parsing error:', error);
    return null;
  }
};

const extractSkills = (text) => {
  const commonSkills = [
    'javascript', 'python', 'java', 'c\\+\\+', 'react', 'node', 'mongodb',
    'express', 'angular', 'vue', 'sql', 'docker', 'kubernetes', 'aws',
    'git', 'html', 'css', 'typescript', 'spring', 'django', 'flask',
    'machine learning', 'data science', 'artificial intelligence'
  ];
  
  const skills = [];
  const lowerText = text.toLowerCase();
  
  commonSkills.forEach(skill => {
    const regex = new RegExp(`\\b${skill}\\b`, 'i');
    if (regex.test(lowerText)) {
      skills.push(skill.replace(/\\+/g, '+').replace(/\\/g, ''));
    }
  });
  
  return [...new Set(skills)];
};

const extractExperience = (text) => {
  const experienceRegex = /experience|work history|employment/i;
  const match = text.match(experienceRegex);
  
  if (match) {
    const startIndex = match.index;
    const section = text.substring(startIndex, startIndex + 500);
    return section.trim();
  }
  
  return '';
};

const extractEducation = (text) => {
  const educationRegex = /education|academic/i;
  const match = text.match(educationRegex);
  
  if (match) {
    const startIndex = match.index;
    const section = text.substring(startIndex, startIndex + 300);
    return section.trim();
  }
  
  return '';
};

const extractProjects = (text) => {
  const projectsRegex = /projects|portfolio/i;
  const match = text.match(projectsRegex);
  
  if (match) {
    const startIndex = match.index;
    const section = text.substring(startIndex, startIndex + 400);
    return section.trim();
  }
  
  return '';
};

const extractEmail = (text) => {
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
  const match = text.match(emailRegex);
  return match ? match[0] : '';
};

const extractPhone = (text) => {
  const phoneRegex = /[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : '';
};

module.exports = { parseResume };
