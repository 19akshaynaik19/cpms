import React, { useEffect, useState } from 'react';
import { jobAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiMapPin, FiBriefcase, FiDollarSign, FiCalendar } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    branch: '',
    jobType: '',
    minPackage: ''
  });

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      const response = await jobAPI.getJobs(filters);
      setJobs(response.data.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Available Jobs
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Browse and apply for placement opportunities
          </p>
        </div>

        {/* Filters */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Branch</label>
              <select
                name="branch"
                className="input"
                value={filters.branch}
                onChange={handleFilterChange}
              >
                <option value="">All Branches</option>
                <option value="CSE">Computer Science</option>
                <option value="IT">Information Technology</option>
                <option value="ECE">Electronics & Communication</option>
                <option value="EEE">Electrical Engineering</option>
                <option value="MECH">Mechanical Engineering</option>
                <option value="CIVIL">Civil Engineering</option>
              </select>
            </div>

            <div>
              <label className="label">Job Type</label>
              <select
                name="jobType"
                className="input"
                value={filters.jobType}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Part-Time">Part-Time</option>
              </select>
            </div>

            <div>
              <label className="label">Min Package (LPA)</label>
              <input
                type="number"
                name="minPackage"
                className="input"
                placeholder="e.g., 5"
                value={filters.minPackage}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {jobs.map((job, index) => (
              <motion.div
                key={job._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={`/jobs/${job._id}`}>
                  <div className="card hover:shadow-xl transition-all cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4">
                          {job.company?.logo && (
                            <img
                              src={job.company.logo.url}
                              alt={job.company.name}
                              className="h-16 w-16 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                              {job.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              {job.company?.name}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                            <FiMapPin className="h-4 w-4" />
                            <span className="text-sm">{job.location}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                            <FiBriefcase className="h-4 w-4" />
                            <span className="text-sm">{job.jobType}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                            <FiDollarSign className="h-4 w-4" />
                            <span className="text-sm">
                              ₹{job.package?.ctc?.min}-{job.package?.ctc?.max} LPA
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                            <FiCalendar className="h-4 w-4" />
                            <span className="text-sm">
                              Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4">
                          <p className="text-gray-700 dark:text-gray-300 line-clamp-2">
                            {job.description}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.eligibility?.requiredSkills?.slice(0, 5).map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 rounded-full text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button className="btn-primary ml-4">
                        View Details
                      </button>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No jobs found matching your criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
