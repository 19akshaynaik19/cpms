import api from '../services/api';

// Set auth token in axios headers
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Remove auth token from axios headers
export const removeAuthToken = () => {
  delete api.defaults.headers.common['Authorization'];
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  return !!token;
};

// Get current user role
export const getUserRole = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role;
  } catch (error) {
    console.error('Error parsing token:', error);
    return null;
  }
};

// Check if user has specific role
export const hasRole = (role) => {
  const userRole = getUserRole();
  return userRole === role;
};

// Check if user has any of the specified roles
export const hasAnyRole = (roles) => {
  const userRole = getUserRole();
  return roles.includes(userRole);
};

// Check if token is expired
export const isTokenExpired = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return true;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};

// Get token expiry time
export const getTokenExpiry = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    return new Date(payload.exp * 1000);
  } catch (error) {
    console.error('Error getting token expiry:', error);
    return null;
  }
};

// Clear all auth data
export const clearAuthData = () => {
  localStorage.removeItem('token');
  removeAuthToken();
};

// Role-based route permissions
export const ROUTE_PERMISSIONS = {
  // Student routes
  '/dashboard/student': ['student'],
  '/dashboard/student/profile': ['student'],
  '/dashboard/student/jobs': ['student'],
  '/dashboard/student/applications': ['student'],
  '/dashboard/student/settings': ['student'],
  
  // Company routes
  '/dashboard/company': ['company'],
  '/dashboard/company/profile': ['company'],
  '/dashboard/company/jobs': ['company'],
  '/dashboard/company/analytics': ['company'],
  '/dashboard/company/settings': ['company'],
  
  // Admin routes
  '/dashboard/admin': ['admin'],
  '/dashboard/admin/users': ['admin'],
  '/dashboard/admin/companies': ['admin'],
  '/dashboard/admin/jobs': ['admin'],
  '/dashboard/admin/analytics': ['admin'],
  '/dashboard/admin/settings': ['admin'],
  
  // Shared routes (all authenticated users)
  '/dashboard/notifications': ['student', 'company', 'admin'],
  '/dashboard/chat': ['student', 'company', 'admin'],
  '/dashboard/profile': ['student', 'company', 'admin'],
};

// Check if user can access route
export const canAccessRoute = (route) => {
  const userRole = getUserRole();
  if (!userRole) return false;
  
  const allowedRoles = ROUTE_PERMISSIONS[route];
  if (!allowedRoles) return true; // Public route
  
  return allowedRoles.includes(userRole);
};

// Get redirect path based on user role
export const getDefaultRoute = (role) => {
  switch (role) {
    case 'student':
      return '/dashboard/student';
    case 'company':
      return '/dashboard/company';
    case 'admin':
      return '/dashboard/admin';
    default:
      return '/';
  }
};

// Format user display name
export const formatUserName = (user) => {
  if (!user) return 'Unknown User';
  return user.name || user.email || 'Unknown User';
};

// Get user avatar URL or initials
export const getUserAvatar = (user) => {
  if (!user) return null;
  
  if (user.avatar?.url) {
    return user.avatar.url;
  }
  
  // Generate initials
  const name = user.name || user.email || 'U';
  const initials = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
    
  return initials;
};

// Check if user profile is complete
export const isProfileComplete = (user, role) => {
  if (!user) return false;
  
  const baseRequired = ['name', 'email'];
  const baseComplete = baseRequired.every(field => user[field]);
  
  if (!baseComplete) return false;
  
  // Role-specific requirements would be checked here
  // This is a simplified version
  return true;
};

// Generate secure password
export const generateSecurePassword = (length = 12) => {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  return password;
};

// Validate password strength
export const validatePasswordStrength = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  const score = [
    password.length >= minLength,
    hasUpperCase,
    hasLowerCase,
    hasNumbers,
    hasSpecialChar,
  ].filter(Boolean).length;
  
  let strength = 'weak';
  let message = 'Password is too weak';
  
  if (score >= 4) {
    strength = 'strong';
    message = 'Password is strong';
  } else if (score >= 3) {
    strength = 'medium';
    message = 'Password is medium strength';
  }
  
  return {
    score,
    strength,
    message,
    requirements: {
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
    },
  };
};