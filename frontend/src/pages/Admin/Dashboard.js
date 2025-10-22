import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Navbar from '../../components/Navbar';
import { FiUsers, FiBriefcase, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, studentsRes, companiesRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getAllStudents(),
        adminAPI.getAllCompanies()
      ]);
      setAnalytics(analyticsRes.data.data);
      setStudents(studentsRes.data.data);
      setCompanies(companiesRes.data.data);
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
      name: 'Total Students',
      value: analytics?.totalStudents || 0,
      icon: FiUsers,
      color: 'bg-blue-500'
    },
    {
      name: 'Placed Students',
      value: analytics?.placedStudents || 0,
      icon: FiCheckCircle,
      color: 'bg-green-500'
    },
    {
      name: 'Companies',
      value: companies.length,
      icon: FiBriefcase,
      color: 'bg-purple-500'
    },
    {
      name: 'Placement %',
      value: `${analytics?.placementPercentage || 0}%`,
      icon: FiTrendingUp,
      color: 'bg-yellow-500'
    }
  ];

  const placementData = {
    labels: ['Placed', 'Unplaced', 'Higher Studies', 'Not Interested'],
    datasets: [
      {
        data: [
          analytics?.placedStudents || 0,
          analytics?.unplacedStudents || 0,
          analytics?.higherStudies || 0,
          analytics?.notInterested || 0
        ],
        backgroundColor: ['#10B981', '#EF4444', '#3B82F6', '#F59E0B'],
      }
    ]
  };

  const branchData = {
    labels: analytics?.branchWise?.map(b => b.branch) || [],
    datasets: [
      {
        label: 'Placement %',
        data: analytics?.branchWise?.map(b => b.placementPercentage) || [],
        backgroundColor: '#3B82F6',
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Overview of placement statistics and management
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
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

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Placement Status
            </h2>
            <div className="h-64 flex items-center justify-center">
              <Pie data={placementData} options={{ maintainAspectRatio: false }} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Branch-wise Placement
            </h2>
            <div className="h-64">
              <Bar
                data={branchData}
                options={{
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100
                    }
                  }
                }}
              />
            </div>
          </motion.div>
        </div>

        {/* Package Statistics */}
        {analytics?.packages && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card mb-8"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Package Statistics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Highest</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹{analytics.packages.highest} LPA
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Average</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹{analytics.packages.average} LPA
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Median</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹{analytics.packages.median} LPA
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Lowest</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹{analytics.packages.lowest} LPA
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <a href="/admin/students" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Manage Students</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              View and manage student profiles
            </p>
          </a>
          
          <a href="/admin/companies" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Manage Companies</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Verify and manage company accounts
            </p>
          </a>
          
          <a href="/admin/reports" className="card hover:shadow-xl transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 dark:text-white">Generate Reports</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Download placement reports and analytics
            </p>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
