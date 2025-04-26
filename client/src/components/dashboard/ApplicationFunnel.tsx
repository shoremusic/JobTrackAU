interface FunnelData {
  status: string;
  count: number;
}

interface ApplicationFunnelProps {
  data: FunnelData[];
  isLoading: boolean;
}

const ApplicationFunnel: React.FC<ApplicationFunnelProps> = ({ data, isLoading }) => {
  // Get the maximum count for scaling
  const maxCount = data.length > 0 
    ? Math.max(...data.map(item => item.count)) 
    : 0;
  
  // Calculate the percentage height for each bar
  const getPercentage = (count: number): number => {
    if (maxCount === 0) return 0;
    return (count / maxCount) * 100;
  };

  // Get the color for each status
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'to-apply': return 'bg-gray-300';
      case 'applied': return 'bg-blue-500';
      case 'interviewing': return 'bg-purple-500';
      case 'offer': return 'bg-green-500';
      case 'declined': return 'bg-red-500';
      case 'accepted': return 'bg-emerald-500';
      default: return 'bg-gray-300';
    }
  };

  // Get the formatted status name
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

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <p className="text-gray-500">No application data available</p>
      </div>
    );
  }

  return (
    <div className="h-64 flex items-end justify-between space-x-2">
      {data.map((item, index) => (
        <div key={index} className="flex flex-col items-center w-1/6">
          <div className="h-56 w-full bg-gray-200 rounded-t-md relative">
            <div 
              className={`absolute bottom-0 w-full ${getStatusColor(item.status)} rounded-t-md`} 
              style={{ height: `${getPercentage(item.count)}%` }}
            >
              <div className="absolute -top-6 w-full text-center text-sm">{item.count}</div>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-500">{getStatusName(item.status)}</div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationFunnel;
