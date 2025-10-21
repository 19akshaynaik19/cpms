import React from 'react';
import { Link } from 'react-router-dom';
import { 
  AcademicCapIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  UserGroupIcon,
  CheckCircleIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const HomePage = () => {
  const features = [
    {
      name: 'Smart Job Matching',
      description: 'AI-powered job recommendations based on your skills, academic performance, and career preferences.',
      icon: ChartBarIcon,
    },
    {
      name: 'Streamlined Applications',
      description: 'Apply to multiple companies with one click. Track your application status in real-time.',
      icon: CheckCircleIcon,
    },
    {
      name: 'Company Insights',
      description: 'Get detailed information about companies, their culture, and previous placement records.',
      icon: BuildingOfficeIcon,
    },
    {
      name: 'Career Guidance',
      description: 'Access interview preparation materials, resume building tools, and career counseling.',
      icon: AcademicCapIcon,
    },
  ];

  const stats = [
    { name: 'Students Placed', value: '10,000+' },
    { name: 'Partner Companies', value: '500+' },
    { name: 'Success Rate', value: '85%' },
    { name: 'Average Package', value: '₹8.5 LPA' },
  ];

  const testimonials = [
    {
      content: "CPMS made my placement journey incredibly smooth. The personalized job recommendations helped me find the perfect role at my dream company.",
      author: "Priya Sharma",
      role: "Software Engineer at TechCorp",
      avatar: "/api/placeholder/64/64"
    },
    {
      content: "As a placement coordinator, CPMS has revolutionized how we manage our placement process. Everything is organized and efficient now.",
      author: "Dr. Rajesh Kumar",
      role: "Placement Officer, ABC College",
      avatar: "/api/placeholder/64/64"
    },
    {
      content: "We've been able to find exceptional talent through CPMS. The platform makes it easy to connect with qualified candidates.",
      author: "Sarah Johnson",
      role: "HR Manager at InnovateTech",
      avatar: "/api/placeholder/64/64"
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>
        
        <div className="mx-auto max-w-4xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Your Gateway to 
              <span className="text-primary-600"> Dream Careers</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 max-w-2xl mx-auto">
              Streamline your college placement process with our comprehensive platform. 
              Connect students with top companies, manage applications effortlessly, and 
              achieve placement success like never before.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/auth/register"
                className="btn btn-primary btn-lg"
              >
                Get Started
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
              <Link
                to="/jobs"
                className="btn btn-secondary btn-lg"
              >
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>
        
        <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-primary-600 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-16 text-center lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.name} className="mx-auto flex max-w-xs flex-col gap-y-4">
                <dt className="text-base leading-7 text-primary-100">{stat.name}</dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary-600">
              Powerful Features
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need for successful placements
            </p>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Our comprehensive platform provides all the tools and features needed to 
              streamline the placement process for students, companies, and administrators.
            </p>
          </div>
          
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-2">
              {features.map((feature) => (
                <div key={feature.name} className="flex flex-col">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-gray-900">
                    <feature.icon className="h-5 w-5 flex-none text-primary-600" aria-hidden="true" />
                    {feature.name}
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* How it Works Section */}
      <div className="bg-gray-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary-600">
              Simple Process
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              How CPMS Works
            </p>
          </div>
          
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <div className="grid grid-cols-1 gap-y-16 lg:grid-cols-3 lg:gap-x-8">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <UserGroupIcon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900">
                  1. Create Your Profile
                </h3>
                <p className="mt-2 text-gray-600">
                  Sign up and build your comprehensive profile with academic details, 
                  skills, and career preferences.
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <ChartBarIcon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900">
                  2. Get Matched
                </h3>
                <p className="mt-2 text-gray-600">
                  Our AI algorithm matches you with relevant job opportunities 
                  based on your profile and preferences.
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <CheckCircleIcon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900">
                  3. Land Your Dream Job
                </h3>
                <p className="mt-2 text-gray-600">
                  Apply to jobs, track your progress, and get placed in your 
                  dream company with our comprehensive support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-lg font-semibold leading-8 tracking-tight text-primary-600">
              Testimonials
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              What our users say
            </p>
          </div>
          
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 grid-rows-1 gap-8 text-sm leading-6 text-gray-900 sm:mt-20 sm:grid-cols-2 xl:mx-0 xl:max-w-none xl:grid-flow-col xl:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <figure key={index} className="col-span-1 hidden sm:block sm:rounded-2xl sm:bg-white sm:p-8 sm:shadow-lg sm:ring-1 sm:ring-gray-900/5 xl:col-start-2 xl:row-end-1">
                <blockquote className="text-gray-900">
                  <p>"{testimonial.content}"</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-x-4">
                  <img
                    className="h-10 w-10 rounded-full bg-gray-50"
                    src={testimonial.avatar}
                    alt={testimonial.author}
                  />
                  <div>
                    <div className="font-semibold">{testimonial.author}</div>
                    <div className="text-gray-600">{testimonial.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600">
        <div className="px-6 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to transform your placement process?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-100">
              Join thousands of students and companies who have already revolutionized 
              their placement experience with CPMS.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/auth/register"
                className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-primary-600 shadow-sm hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors duration-200"
              >
                Get Started Today
              </Link>
              <Link
                to="/contact"
                className="text-sm font-semibold leading-6 text-white hover:text-primary-100 transition-colors duration-200"
              >
                Contact Sales <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;