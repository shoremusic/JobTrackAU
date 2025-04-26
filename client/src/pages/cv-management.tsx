import CvManagement from '@/components/cv/CvManagement';

const CvManagementPage = () => {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">CV Management</h2>
      </div>
      
      <CvManagement />
    </div>
  );
};

export default CvManagementPage;
