import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import StatusChart from './StatusChart';

// Custom colors for charts
const CHART_COLORS = [
  "#0ea5e9", // blue-500
  "#8b5cf6", // purple-500
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#ef4444", // red-500
  "#6366f1", // indigo-500
  "#ec4899", // pink-500
  "#14b8a6", // teal-500
];

const AnalyticsDashboard = () => {
  // Fetch analytics data
  const { data: statusCounts, isLoading: isLoadingStatusCounts } = useQuery({
    queryKey: ['/api/analytics/status-counts'],
  });

  const { data: applicationsOverTime, isLoading: isLoadingApplications } = useQuery({
    queryKey: ['/api/analytics/applications-over-time/30'],
  });

  const { data: tagDistribution, isLoading: isLoadingTags } = useQuery({
    queryKey: ['/api/analytics/tag-distribution'],
  });

  const { data: sourceDistribution, isLoading: isLoadingSource } = useQuery({
    queryKey: ['/api/analytics/source-distribution'],
  });

  const { data: avgTimeInStatus, isLoading: isLoadingAvgTime } = useQuery({
    queryKey: ['/api/analytics/avg-time-in-status'],
  });

  // Format data for status count chart
  const getStatusData = () => {
    if (!statusCounts) return [];

    return statusCounts.map((item: any) => ({
      name: getStatusName(item.status),
      value: item.count,
      status: item.status,
    }));
  };

  // Format data for applications over time chart
  const getApplicationsData = () => {
    if (!applicationsOverTime) return [];

    return applicationsOverTime.map((item: any) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      applications: item.count,
    }));
  };

  // Format data for source distribution chart
  const getSourceData = () => {
    if (!sourceDistribution) return [];

    return sourceDistribution.map((item: any) => ({
      name: item.source.charAt(0).toUpperCase() + item.source.slice(1),
      value: item.count,
    }));
  };

  // Format data for avg time in status chart
  const getAvgTimeData = () => {
    if (!avgTimeInStatus) return [];

    return avgTimeInStatus.map((item: any) => ({
      name: getStatusName(item.status),
      days: Math.round(item.avgDays),
    }));
  };

  // Helper to get formatted status name
  const getStatusName = (status: string): string => {
    switch (status) {
      case 'to-apply': return 'To Apply';
      case 'applied': return 'Applied';
      case 'interviewing': return 'Interviewing';
      case 'offer': return 'Offer';
      case 'declined': return 'Declined';
      case 'accepted': return 'Accepted';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Section */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingStatusCounts ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : statusCounts && statusCounts.length > 0 ? (
                <StatusChart data={getStatusData()} />
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-gray-500">No application data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Applications Over Time */}
          <Card>
            <CardHeader>
              <CardTitle>Applications Over Time (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingApplications ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : applicationsOverTime && applicationsOverTime.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getApplicationsData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="applications" fill="#0ea5e9" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-gray-500">No application data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Detailed Analysis Section */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Detailed Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Source Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Source Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSource ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : sourceDistribution && sourceDistribution.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getSourceData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getSourceData().map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => [`${value} applications`, 'Count']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-gray-500">No source data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Average Time in Status */}
          <Card>
            <CardHeader>
              <CardTitle>Average Time in Status (Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingAvgTime ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : avgTimeInStatus && avgTimeInStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getAvgTimeData()} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="days" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-gray-500">No status data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tag Distribution */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Top Skills & Tags</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingTags ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-full w-full" />
                </div>
              ) : tagDistribution && tagDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={tagDistribution.slice(0, 15)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="tag" angle={-45} textAnchor="end" height={70} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-gray-500">No tag data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
