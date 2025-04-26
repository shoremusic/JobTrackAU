import { useState } from 'react';
import { useLocation } from 'wouter';
import JobForm from '@/components/jobs/JobForm';
import UrlParserForm from '@/components/jobs/UrlParserForm';
import { Button } from '@/components/ui/button';

const AddJob = () => {
  const [, navigate] = useLocation();
  const [parsedJobData, setParsedJobData] = useState<any>(null);

  // When URL parsing succeeds, set the data to pre-fill the job form
  const handleParsedData = (data: any) => {
    setParsedJobData(data);
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Add New Job</h2>
        <Button 
          variant="outline" 
          className="mt-3 sm:mt-0"
          onClick={() => navigate('/jobs')}
        >
          <span className="material-icons text-sm mr-2">close</span>
          Cancel
        </Button>
      </div>

      {/* URL Parser Section */}
      <div className="mt-6 mb-8">
        <UrlParserForm onParsedData={handleParsedData} />
      </div>

      {/* Manual Entry Form */}
      <div className="mt-6 bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Manual Entry
          </h3>
          <JobForm defaultValues={parsedJobData} />
        </div>
      </div>
    </div>
  );
};

export default AddJob;
