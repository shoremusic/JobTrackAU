import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';

const Analytics = () => {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Analytics</h2>
        <p className="text-gray-500 mt-1">
          Track your job search progress and gain insights into your application statistics.
        </p>
      </div>
      
      <AnalyticsDashboard />
    </div>
  );
};

export default Analytics;
