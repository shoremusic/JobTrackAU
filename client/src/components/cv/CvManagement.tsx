import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { CV } from '@shared/schema';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

import CvUpload from './CvUpload';
import CvAnalysis from './CvAnalysis';

const CvManagement = () => {
  const { toast } = useToast();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  // Fetch all CVs
  const { data: cvs, isLoading, error } = useQuery<CV[]>({
    queryKey: ['/api/cvs'],
  });

  // Get the selected CV
  const selectedCv = cvs?.find(cv => cv.id === selectedCvId) || null;

  // Delete CV mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/cvs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cvs'] });
      toast({
        title: 'Success',
        description: 'CV deleted successfully',
      });
      if (selectedCvId === showDeleteConfirm) {
        setSelectedCvId(null);
      }
      setShowDeleteConfirm(null);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to delete CV: ${error.message}`,
        variant: 'destructive',
      });
      setShowDeleteConfirm(null);
    },
  });

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const formatDate = (dateString: string): string => {
    return format(new Date(dateString), 'PPP');
  };

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">CV Management</h2>
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="md:col-span-2">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="bg-red-50 p-4 rounded-md text-red-700">
          <p className="font-medium">Error loading CVs</p>
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">CV Management</h2>
        <Button onClick={() => setIsUploadModalOpen(true)}>
          <span className="material-icons text-sm mr-2">upload_file</span>
          Upload CV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Your CVs</CardTitle>
            </CardHeader>
            <CardContent>
              {cvs && cvs.length === 0 ? (
                <div className="text-center py-10">
                  <span className="material-icons text-gray-400 text-4xl mb-2">description</span>
                  <h3 className="text-lg font-medium text-gray-900">No CVs yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Upload your CV to get started with job applications.
                  </p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setIsUploadModalOpen(true)}
                  >
                    Upload CV
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {cvs?.map((cv) => (
                    <li key={cv.id} className="py-3">
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <button
                            className="block text-left w-full" 
                            onClick={() => setSelectedCvId(cv.id)}
                          >
                            <p className={`text-sm font-medium ${selectedCvId === cv.id ? 'text-primary' : 'text-gray-900'} truncate`}>
                              {cv.filename}
                            </p>
                            <p className="text-xs text-gray-500">
                              Uploaded: {formatDate(cv.uploadDate)}
                            </p>
                          </button>
                        </div>
                        <div className="ml-4 flex-shrink-0 flex">
                          <button
                            onClick={() => setShowDeleteConfirm(cv.id)}
                            className="text-gray-400 hover:text-red-500"
                            aria-label="Delete CV"
                          >
                            <span className="material-icons text-sm">delete</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          {!selectedCv ? (
            <Card>
              <CardContent className="text-center py-12">
                <span className="material-icons text-gray-400 text-4xl mb-2">description</span>
                <h3 className="text-lg font-medium text-gray-900">No CV Selected</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Select a CV from the list or upload a new one to view details and get AI analysis.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="details">
              <TabsList className="mb-4">
                <TabsTrigger value="details">CV Details</TabsTrigger>
                <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details">
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedCv.filename}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Upload Date</h4>
                        <p className="mt-1">{formatDate(selectedCv.uploadDate)}</p>
                      </div>
                      
                      {selectedCv.version && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-500">Version</h4>
                          <p className="mt-1">{selectedCv.version}</p>
                        </div>
                      )}
                      
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">File Type</h4>
                        <p className="mt-1">{selectedCv.filename.split('.').pop()?.toUpperCase()}</p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Preview</h4>
                        <div className="mt-2 p-4 bg-gray-50 rounded-md border border-gray-200 max-h-60 overflow-y-auto">
                          <p className="text-sm whitespace-pre-line">
                            {selectedCv.content ? (
                              selectedCv.content.substring(0, 300) + (selectedCv.content.length > 300 ? '...' : '')
                            ) : (
                              <span className="italic text-gray-500">No content available</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="analysis">
                <CvAnalysis cv={selectedCv} />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>

      {/* Upload CV Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload CV</DialogTitle>
          </DialogHeader>
          <CvUpload onSuccess={() => setIsUploadModalOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm !== null} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to delete this CV? This action cannot be undone.</p>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => showDeleteConfirm !== null && handleDelete(showDeleteConfirm)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CvManagement;
