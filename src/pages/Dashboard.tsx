import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dataService, Job } from '../services/DataService';
import { Plus, FileText, Calendar, User, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newJobName, setNewJobName] = useState('');
  const [newClientName, setNewClientName] = useState('');

  useEffect(() => {
    if (user) {
      loadJobs();
    }
  }, [user]);

  const loadJobs = async () => {
    if (!user) return;
    
    try {
      console.log('📋 Dashboard: Loading jobs for user:', user);
      const userJobs = await dataService.getJobs(user.id);
      console.log('📋 Dashboard: Loaded jobs:', userJobs);
      setJobs(userJobs);
      
      if (userJobs.length === 0) {
        console.warn('⚠️ Dashboard: No jobs found for this user');
      }
    } catch (error: any) {
      console.error('❌ Dashboard: Error loading jobs:', error);
      toast.error(`Failed to load jobs: ${error.message || 'Unknown error'}`);
      // Still show empty state even on error
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newJobName.trim()) {
      toast.error('Job name is required');
      return;
    }

    if (!user) return;

    try {
      const newJob = await dataService.createJob(
        user.id,
        newJobName.trim(),
        newClientName.trim() || undefined
      );
      
      setJobs(prev => [newJob, ...prev]);
      setNewJobName('');
      setNewClientName('');
      setShowCreateForm(false);
      toast.success('Job created successfully');
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Failed to create job');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!user) return;
    
    if (!window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }

    try {
      await dataService.deleteJob(user.id, jobId);
      setJobs(prev => prev.filter(job => job.id !== jobId));
      toast.success('Job deleted successfully');
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.clientName && job.clientName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Job Dashboard</h1>
          <p className="text-secondary-600 mt-1">Manage your field work and IT projects</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Job
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-secondary-400" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-10"
          placeholder="Search jobs by name or client..."
        />
      </div>

      {/* Create Job Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Create New Job</h2>
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label htmlFor="jobName" className="block text-sm font-medium text-secondary-700 mb-2">
                  Job Name *
                </label>
                <input
                  id="jobName"
                  type="text"
                  value={newJobName}
                  onChange={(e) => setNewJobName(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Office Network Setup"
                  required
                />
              </div>
              <div>
                <label htmlFor="clientName" className="block text-sm font-medium text-secondary-700 mb-2">
                  Client Name
                </label>
                <input
                  id="clientName"
                  type="text"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="input-field"
                  placeholder="e.g., ABC Corporation"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No jobs found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating a new job.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateForm(true)}
                className="btn-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create your first job
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-secondary-900 mb-1">
                    {job.name}
                  </h3>
                  {job.clientName && (
                    <div className="flex items-center text-sm text-secondary-600 mb-2">
                      <User className="h-4 w-4 mr-1" />
                      {job.clientName}
                    </div>
                  )}
                </div>
                <div className="flex space-x-1">
                  <Link
                    to={`/job/${job.id}`}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleDeleteJob(job.id)}
                    className="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-secondary-600">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Created {new Date(job.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  {job.files.length} file{job.files.length !== 1 ? 's' : ''}
                </div>
                {job.notes && (
                  <div className="mt-3 p-2 bg-secondary-50 rounded text-xs">
                    {job.notes.length > 100 
                      ? `${job.notes.substring(0, 100)}...` 
                      : job.notes
                    }
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
