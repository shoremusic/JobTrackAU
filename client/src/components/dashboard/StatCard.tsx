interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  const getBgColor = () => {
    switch (color) {
      case 'primary': return 'bg-primary-100';
      case 'green': return 'bg-green-100';
      case 'purple': return 'bg-purple-100';
      case 'yellow': return 'bg-yellow-100';
      default: return 'bg-gray-100';
    }
  };

  const getTextColor = () => {
    switch (color) {
      case 'primary': return 'text-primary';
      case 'green': return 'text-green-600';
      case 'purple': return 'text-purple-600';
      case 'yellow': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-card overflow-hidden shadow border border-border rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${getBgColor()} rounded-md p-3`}>
            <span className={`material-icons ${getTextColor()}`}>{icon}</span>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dt className="text-sm font-medium text-muted-foreground truncate">
              {title}
            </dt>
            <dd className="flex items-baseline">
              <div className="text-2xl font-semibold text-foreground">{value}</div>
            </dd>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
