import React, { useEffect, useState } from 'react';
import { studentAPI } from '../../services/api';
import Navbar from '../../components/Navbar';
import { Fibriefcase, FiCheckCircle, FiXCircle, FiClock, FiTrendingUp } from 'react-icons/fi';
import { motion } from 'framer-motion';

const StudentDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, profileRes] = await Promise.all([
        studentAPI.getDashboard(),
        studentAPI.getProfile()
      ]);
      setDashboard(dashboardRes.data.data);
      setProfile(profileRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Applications',
      value: dashboard?.totalApplications || 0,
      icon: FiBreifcase,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      name: 'Shortlisted',
      value: dashboard?.shortlisted || 0,
      icon: FiCheckCircle,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      name: 'Selected',
      value: dashboard?.selected || 0,
      icon: FiTrendingUp,
      color: 'bg-purple-500',
      change: '+5%'
    },
    {
      name: 'Pending',
      value: dashboard?.totalApplications - dashboard?.selected - dashboard?.rejected || 0,
      icon: FiClock,
      color: 'bg-yellow-500',
      change: '-3%'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {profile?.firstName}!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Here's what's happening with your placement journey
          </p>
        </motion.div>

        {/* Profile Completion */}
        {profile?.profileCompletion < 100 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card mb-8 bg-gradient-to-r from-primary-500 to-primary-700 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Complete Your Profile</h3>
                <p className="text-sm opacity-90">
                  Your profile is {profile?.profileCompletion}% complete
                </p>
              </div>
              <div className="text-4xl font-bold">{profile?.profileCompletion}%</div>
            </div>
            <div className="mt-4 bg-white bg-opacity-20 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-500"
                style={{ width: `${profile?.profileCompletion}%` }}
              ></div>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recent Applications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Recent Applications
          </h2>
          
          {profile?.applications && profile.applications.length > 0 ? (
            <div className="space-y-4">
              {profile.applications.slice(0, 5).map((app, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {app.job?.title || 'Job Title'}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      app.status === 'selected'
                        ? 'bg-green-100 text-green-800'
                        : app.status === 'shortlisted'
                        ? 'bg-blue-100 text-blue-800'
                        : app.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">
                You haven't applied to any jobs yet
              </p>
              <a
                href="/jobs"
                className="btn-primary inline-block mt-4"
              >
                Browse Jobs
              </a>
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <a href="/student/profile" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Update Profile</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Keep your information up to date
            </p>
          </a>
          
          <a href="/jobs" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Browse Jobs</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Find opportunities that match your profile
            </p>
          </a>
          
          <a href="/student/mock-tests" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Practice Tests</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Prepare for upcoming interviews
            </p>
          </a>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;
