import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { FiMapPin, FiBriefcase, FiDollarSign, FiCalendar, FiCheckCircle } from 'react-icons/fi';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await jobAPI.getJob(id);
      setJob(response.data.data);
    } catch (error) {
      console.error('Error fetching job details:', error);
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (user?.role !== 'student') {
      toast.error('Only students can apply for jobs');
      return;
    }

    setApplying(true);
    try {
      await jobAPI.applyForJob(id);
      toast.success('Application submitted successfully!');
      navigate('/student/applications');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <p className="text-gray-600 dark:text-gray-400">Job not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              {job.company?.logo && (
                <img
                  src={job.company.logo.url}
                  alt={job.company.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {job.title}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  {job.company?.name}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <FiMapPin className="h-5 w-5" />
              <div>
                <p className="text-xs">Location</p>
                <p className="font-medium text-gray-900 dark:text-white">{job.location}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <FiBriefcase className="h-5 w-5" />
              <div>
                <p className="text-xs">Type</p>
                <p className="font-medium text-gray-900 dark:text-white">{job.jobType}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <FiDollarSign className="h-5 w-5" />
              <div>
                <p className="text-xs">Package</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  ₹{job.package?.ctc?.min}-{job.package?.ctc?.max} LPA
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <FiCalendar className="h-5 w-5" />
              <div>
                <p className="text-xs">Deadline</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {new Date(job.applicationDeadline).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Job Description
            </h2>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Eligibility */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Eligibility Criteria
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Branches</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {job.eligibility?.branches?.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Minimum CGPA</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {job.eligibility?.minCGPA}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Maximum Backlogs</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {job.eligibility?.maxBacklogs}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Batches</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {job.eligibility?.batches?.join(', ')}
                </p>
              </div>
            </div>
          </div>

          {/* Required Skills */}
          {job.eligibility?.requiredSkills?.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.eligibility.requiredSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 rounded-lg font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Selection Process */}
          {job.selectionProcess?.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Selection Process
              </h2>
              <div className="space-y-3">
                {job.selectionProcess
                  .sort((a, b) => a.order - b.order)
                  .map((round, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <FiCheckCircle className="h-5 w-5 text-primary-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          Round {idx + 1}: {round.roundName}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {round.description}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Apply Button */}
          {user?.role === 'student' && (
            <div className="mt-8">
              <button
                onClick={handleApply}
                disabled={applying}
                className="w-full btn-primary disabled:opacity-50"
              >
                {applying ? 'Applying...' : 'Apply Now'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
