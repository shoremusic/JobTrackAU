import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface ChartData {
  name: string;
  value: number;
  status: string;
}

interface StatusChartProps {
  data: ChartData[];
}

const StatusChart: React.FC<StatusChartProps> = ({ data }) => {
  // Get color for each status
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'to-apply': return '#CBD5E1'; // gray-300
      case 'applied': return '#3B82F6'; // blue-500
      case 'interviewing': return '#8B5CF6'; // purple-500
      case 'offer': return '#10B981'; // green-500
      case 'declined': return '#EF4444'; // red-500
      case 'accepted': return '#22C55E'; // green-500
      default: return '#94A3B8'; // gray-400
    }
  };

  // Custom tooltip content
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-2 border border-gray-200 rounded shadow-sm">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm">{data.value} applications</p>
        </div>
      );
    }
  
    return null;
  };

  // Render custom bar with different colors based on status
  const renderCustomizedBar = (props: any) => {
    const { x, y, width, height, status } = props;
    const color = getStatusColor(status);
  
    return <rect x={x} y={y} width={width} height={height} fill={color} />;
  };

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="value" 
            shape={renderCustomizedBar} 
            // Pass the status as a prop to the custom bar
            // @ts-ignore - TypeScript doesn't know about our custom prop
            status={(props: any) => props.status}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatusChart;
