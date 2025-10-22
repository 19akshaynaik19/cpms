# 🤝 Contributing to CPMS

Thank you for considering contributing to the College Placement Management System! This document provides guidelines for contributing to the project.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)

## Code of Conduct

### Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

## Getting Started

1. **Fork the repository**
   ```bash
   # Click the Fork button on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/cpms.git
   cd cpms
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/original-repo/cpms.git
   ```

4. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd frontend
   npm install
   ```

5. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)
- **Environment details** (OS, Node version, browser, etc.)

Example:
```markdown
**Bug**: Login fails with valid credentials

**Steps to Reproduce:**
1. Go to login page
2. Enter valid email and password
3. Click login button

**Expected:** User should be logged in
**Actual:** Error message appears

**Environment:**
- OS: Windows 10
- Browser: Chrome 96
- Node: 16.14.0
```

### Suggesting Features

Feature requests are welcome! Please include:

- **Clear use case**
- **Benefits to users**
- **Possible implementation approach**
- **Alternative solutions considered**

### Code Contributions

We accept contributions for:
- Bug fixes
- New features
- Documentation improvements
- Test coverage
- Performance improvements
- UI/UX enhancements

## Development Workflow

### 1. Setup Development Environment

```bash
# Install dependencies
npm install

# Setup environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start MongoDB
mongod

# Start backend (in one terminal)
cd backend
npm run dev

# Start frontend (in another terminal)
cd frontend
npm start
```

### 2. Make Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

### 3. Test Your Changes

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test

# Manual testing
# Test all affected features thoroughly
```

### 4. Commit Changes

```bash
git add .
git commit -m "type: descriptive message"
```

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
# Then create PR on GitHub
```

## Coding Standards

### JavaScript/React

```javascript
// Use ES6+ features
const functionName = (param) => {
  // Code here
};

// Use descriptive variable names
const studentApplications = [];

// Add JSDoc comments for functions
/**
 * Calculate placement percentage
 * @param {number} placed - Number of placed students
 * @param {number} total - Total number of students
 * @returns {number} Placement percentage
 */
const calculatePlacementPercentage = (placed, total) => {
  return (placed / total) * 100;
};
```

### Component Structure (React)

```javascript
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * StudentCard component displays student information
 */
const StudentCard = ({ student, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // Effect logic
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
    onEdit(student.id);
  };

  return (
    <div className="card">
      {/* Component JSX */}
    </div>
  );
};

StudentCard.propTypes = {
  student: PropTypes.object.isRequired,
  onEdit: PropTypes.func.isRequired
};

export default StudentCard;
```

### API Endpoints (Express)

```javascript
/**
 * @route   GET /api/students/:id
 * @desc    Get student by ID
 * @access  Private (Admin, Student)
 */
exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
```

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow mobile-first approach
- Maintain consistent spacing
- Use design system colors

```jsx
// Good
<div className="card hover:shadow-xl transition-all">
  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
    Title
  </h2>
</div>

// Avoid inline styles unless absolutely necessary
```

## Commit Guidelines

### Commit Message Format

```
type(scope): subject

body

footer
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(student): add resume upload functionality

- Implemented file upload with Cloudinary
- Added resume parsing with pdf-parse
- Auto-populate skills from resume

Closes #123
```

```bash
fix(auth): resolve token expiration issue

Fixed bug where JWT tokens were expiring prematurely
due to incorrect configuration.

Fixes #456
```

## Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] Added tests for new features
- [ ] Documentation updated
- [ ] No console.log or debug code
- [ ] Resolved merge conflicts

### PR Title Format

```
Type: Brief description (Issue #123)
```

Examples:
- `Feature: Add dark mode support (Issue #45)`
- `Fix: Resolve login redirect bug (Issue #67)`
- `Docs: Update API documentation`

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Closes #(issue number)

## Changes Made
- Change 1
- Change 2
- Change 3

## Screenshots (if applicable)
[Add screenshots here]

## Testing
Describe how you tested your changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Commented complex code
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests added
- [ ] All tests passing
```

### Review Process

1. **Automated Checks**: CI/CD pipeline runs tests
2. **Code Review**: Maintainer reviews code
3. **Requested Changes**: Address feedback if needed
4. **Approval**: PR approved by maintainer
5. **Merge**: PR merged to main branch

### After Merge

- Delete your feature branch
- Update your local repository
- Close related issues

```bash
git checkout main
git pull upstream main
git branch -d feature/your-feature-name
```

## Development Tips

### Debugging

- Use browser DevTools for frontend
- Use console.log sparingly
- Use debugger for complex issues
- Check backend logs for API errors

### Performance

- Optimize database queries
- Use lazy loading for images
- Minimize bundle size
- Cache API responses where appropriate

### Testing

- Write unit tests for utilities
- Test API endpoints
- Test React components
- Manual testing for UI/UX

## Questions?

- Check existing documentation
- Search closed issues
- Ask in discussions
- Contact maintainers

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project website (if applicable)

Thank you for contributing to CPMS! 🎉
