import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
} from '@mui/material';
import {
  AccountCircle,
  Dashboard,
  Work,
  CalendarToday,
  AdminPanelSettings,
  Logout,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleClose();
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'student':
        return '/student';
      case 'company':
        return '/company';
      case 'admin':
        return '/admin';
      default:
        return '/login';
    }
  };

  const getDashboardIcon = () => {
    if (!user) return <AccountCircle />;
    switch (user.role) {
      case 'student':
        return <Dashboard />;
      case 'company':
        return <Work />;
      case 'admin':
        return <AdminPanelSettings />;
      default:
        return <AccountCircle />;
    }
  };

  const getDashboardLabel = () => {
    if (!user) return 'Login';
    switch (user.role) {
      case 'student':
        return 'Student Dashboard';
      case 'company':
        return 'Company Dashboard';
      case 'admin':
        return 'Admin Dashboard';
      default:
        return 'Dashboard';
    }
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          CPMS
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            color="inherit"
            startIcon={<Work />}
            onClick={() => navigate('/jobs')}
            sx={{ 
              backgroundColor: location.pathname === '/jobs' ? 'rgba(255,255,255,0.1)' : 'transparent' 
            }}
          >
            Jobs
          </Button>

          <Button
            color="inherit"
            startIcon={<CalendarToday />}
            onClick={() => navigate('/drives')}
            sx={{ 
              backgroundColor: location.pathname === '/drives' ? 'rgba(255,255,255,0.1)' : 'transparent' 
            }}
          >
            Drives
          </Button>

          {user ? (
            <>
              <Button
                color="inherit"
                startIcon={getDashboardIcon()}
                onClick={() => navigate(getDashboardPath())}
                sx={{ 
                  backgroundColor: location.pathname.startsWith('/student') || 
                                 location.pathname.startsWith('/company') || 
                                 location.pathname.startsWith('/admin') 
                    ? 'rgba(255,255,255,0.1)' : 'transparent' 
                }}
              >
                {getDashboardLabel()}
              </Button>

              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                color="inherit"
              >
                <Avatar sx={{ width: 32, height: 32 }}>
                  {user.email.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>

              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem onClick={() => { navigate('/profile'); handleClose(); }}>
                  <AccountCircle sx={{ mr: 1 }} />
                  Profile
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <Logout sx={{ mr: 1 }} />
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button color="inherit" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button 
                color="inherit" 
                onClick={() => navigate('/register')}
                variant="outlined"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Register
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
