import ContactManagement from '@/components/contacts/ContactManagement';

const Contacts = () => {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Contacts</h2>
        <p className="text-gray-500 mt-1">
          Manage your professional network and keep track of people you meet during your job search.
        </p>
      </div>
      
      <ContactManagement />
    </div>
  );
};

export default Contacts;
