import { Link } from 'react-router-dom';
import {
  HiUserGroup,
  HiDocumentText,
  HiAcademicCap,
  HiClock,
  HiLightningBolt,
  HiChartBar,
  HiCheckCircle,
  HiShieldCheck,
  HiDeviceMobile,
  HiUserAdd,
  HiDocumentSearch,
} from 'react-icons/hi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Landing = () => {
  const stats = [
    { icon: HiUserGroup, value: '10,000+', label: 'Students' },
    { icon: HiDocumentText, value: '500+', label: 'Exams' },
    { icon: HiAcademicCap, value: '95%', label: 'Pass Rate' },
    { icon: HiClock, value: '24/7', label: 'Access' },
  ];

  const features = [
    {
      icon: HiLightningBolt,
      title: 'Smart Exam Engine',
      description: 'AI-powered question randomization with anti-cheating measures',
      color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
    },
    {
      icon: HiChartBar,
      title: 'Real-Time Analytics',
      description: 'Track performance with detailed charts and insights',
      color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    },
    {
      icon: HiClock,
      title: 'Timed Assessments',
      description: 'Auto-submit with countdown timer and progress tracking',
      color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    },
    {
      icon: HiCheckCircle,
      title: 'Instant Results',
      description: 'Get your score immediately after submission',
      color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    },
    {
      icon: HiShieldCheck,
      title: 'Secure & Reliable',
      description: 'JWT authentication with role-based access control',
      color: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    },
    {
      icon: HiDeviceMobile,
      title: 'Mobile Friendly',
      description: 'Take exams anywhere on any device',
      color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
    },
  ];

  const steps = [
    {
      icon: HiUserAdd,
      title: 'Sign Up',
      description: 'Create your account in seconds',
      step: 1,
    },
    {
      icon: HiDocumentSearch,
      title: 'Choose Exam',
      description: 'Browse available exams and start when ready',
      step: 2,
    },
    {
      icon: HiAcademicCap,
      title: 'Get Results',
      description: 'View detailed analytics and performance reports',
      step: 3,
    },
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 scroll-smooth">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-purple-600 to-indigo-700" />
        {/* Decorative floating shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-1/2 -right-20 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-300/10 rounded-full blur-3xl animate-pulse delay-500" />
          {/* Pattern overlay */}
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
              Master Your Exams
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-200">
                with Confidence
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-purple-100 max-w-2xl mx-auto leading-relaxed">
              A modern online examination platform with smart analytics, timed assessments, and instant results.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-primary-600 bg-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-white border-2 border-white/70 rounded-xl hover:bg-white/10 hover:border-white transition-all duration-300"
              >
                Login
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-background dark:fill-gray-900" />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 text-center"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-24 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              Why Choose <span className="text-primary-600">ExamPro</span>?
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to create, manage, and take exams efficiently in one powerful platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 dark:border-gray-700"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl ${feature.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="about" className="py-20 sm:py-24 bg-background dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Get started in three simple steps and begin your exam journey today.
            </p>
          </div>

          <div className="relative">
            {/* Connector line - desktop */}
            <div className="hidden md:block absolute top-24 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-primary-200 via-purple-200 to-indigo-200 dark:from-primary-800 dark:via-purple-800 dark:to-indigo-800" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative text-center group">
                  {/* Step number circle */}
                  <div className="relative z-10 inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-600 to-purple-600 rounded-full shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-xl font-bold">{step.step}</span>
                  </div>
                  {/* Icon */}
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-xl mb-4 mx-auto">
                    <step.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                    {step.description}
                  </p>
                  {/* Mobile connector */}
                  {index < steps.length - 1 && (
                    <div className="md:hidden w-0.5 h-8 bg-gradient-to-b from-primary-300 to-purple-300 dark:from-primary-700 dark:to-purple-700 mx-auto mt-6" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 sm:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500 via-purple-500 to-indigo-600" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-300/10 rounded-full blur-3xl" />
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Ready to Start?
          </h2>
          <p className="mt-4 text-lg text-purple-100 max-w-xl mx-auto">
            Join thousands of students who trust ExamPro for their academic success.
          </p>
          <div className="mt-8">
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-primary-600 bg-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Landing;
