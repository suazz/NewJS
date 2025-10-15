import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dataService, Job, JobFile, StructuredNotes, PasswordEntry, UserLogin, NetworkInfo, SystemInfo, CustomField } from '../services/DataService';
import { ArrowLeft, Save, Upload, File, Download, Trash2, Edit3, Key, Users, Network, Monitor, Plus, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const JobDetails: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'notes' | 'structured'>('notes');
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (user && jobId) {
      loadJob();
    }
  }, [user, jobId]);

  const loadJob = async () => {
    if (!user || !jobId) return;
    
    try {
      const jobs = await dataService.getJobs(user.id);
      const foundJob = jobs.find(j => j.id === jobId);
      
      if (foundJob) {
        setJob(foundJob);
        setNotes(foundJob.notes);
      } else {
        toast.error('Job not found');
        navigate('/');
      }
    } catch (error) {
      console.error('Error loading job:', error);
      toast.error('Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!user || !job || !jobId) return;

    try {
      const updatedJob = { ...job, notes };
      await dataService.saveJob(user.id, updatedJob);
      setJob(updatedJob);
      setIsEditingNotes(false);
      toast.success('Notes saved successfully');
    } catch (error) {
      console.error('Error saving notes:', error);
      toast.error('Failed to save notes');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !user || !jobId) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await dataService.addFileToJob(user.id, jobId, files[i]);
      }
      await loadJob(); // Reload job to get updated files
      toast.success(`${files.length} file(s) uploaded successfully`);
    } catch (error) {
      console.error('Error uploading files:', error);
      toast.error('Failed to upload files');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!user || !jobId) return;

    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      await dataService.removeFileFromJob(user.id, jobId, fileId);
      await loadJob(); // Reload job to get updated files
      toast.success('File deleted successfully');
    } catch (error) {
      console.error('Error deleting file:', error);
      toast.error('Failed to delete file');
    }
  };

  const handleDownloadFile = (file: JobFile) => {
    try {
      const blob = new Blob([file.data], { type: file.type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const handleSaveStructuredNotes = async (updatedNotes: StructuredNotes) => {
    if (!user || !job || !jobId) return;

    try {
      const updatedJob = { ...job, structuredNotes: updatedNotes };
      await dataService.saveJob(user.id, updatedJob);
      setJob(updatedJob);
      toast.success('Structured notes saved successfully');
    } catch (error) {
      console.error('Error saving structured notes:', error);
      toast.error('Failed to save structured notes');
    }
  };

  const addPassword = () => {
    if (!job) return;
    const newPassword: PasswordEntry = {
      id: Date.now().toString(),
      service: '',
      username: '',
      password: '',
      notes: '',
    };
    const updatedNotes = {
      ...job.structuredNotes,
      passwords: [...job.structuredNotes.passwords, newPassword],
    };
    handleSaveStructuredNotes(updatedNotes);
  };

  const updatePassword = (id: string, updates: Partial<PasswordEntry>) => {
    if (!job) return;
    const updatedNotes = {
      ...job.structuredNotes,
      passwords: job.structuredNotes.passwords.map(p => 
        p.id === id ? { ...p, ...updates } : p
      ),
    };
    handleSaveStructuredNotes(updatedNotes);
  };

  const deletePassword = (id: string) => {
    if (!job) return;
    const updatedNotes = {
      ...job.structuredNotes,
      passwords: job.structuredNotes.passwords.filter(p => p.id !== id),
    };
    handleSaveStructuredNotes(updatedNotes);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-secondary-900">Job not found</h2>
        <button
          onClick={() => navigate('/')}
          className="btn-primary mt-4"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="text-secondary-600 hover:text-secondary-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">{job.name}</h1>
            {job.clientName && (
              <p className="text-secondary-600">Client: {job.clientName}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notes Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('notes')}
                className={`px-3 py-1 rounded text-sm font-medium ${
                  activeTab === 'notes' 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                General Notes
              </button>
              <button
                onClick={() => setActiveTab('structured')}
                className={`px-3 py-1 rounded text-sm font-medium ${
                  activeTab === 'structured' 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                Structured Data
              </button>
            </div>
            {activeTab === 'notes' && !isEditingNotes && (
              <button
                onClick={() => setIsEditingNotes(true)}
                className="text-primary-600 hover:text-primary-700"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            )}
          </div>
          
          {activeTab === 'notes' ? (
            <>
              {isEditingNotes ? (
                <div className="space-y-4">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-64 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="Add notes about this job..."
                  />
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setNotes(job.notes);
                        setIsEditingNotes(false);
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveNotes}
                      className="btn-primary flex items-center"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Notes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="min-h-[200px] p-4 bg-secondary-50 rounded-lg">
                  {job.notes ? (
                    <p className="text-secondary-700 whitespace-pre-wrap">{job.notes}</p>
                  ) : (
                    <p className="text-secondary-500 italic">No notes added yet. Click the edit button to add notes.</p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              {/* Passwords Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-md font-medium text-secondary-900 flex items-center">
                    <Key className="h-4 w-4 mr-2" />
                    Passwords & Logins
                  </h3>
                  <button
                    onClick={addPassword}
                    className="btn-primary text-sm flex items-center"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Password
                  </button>
                </div>
                <div className="space-y-3">
                  {job.structuredNotes.passwords.map((password) => (
                    <div key={password.id} className="border border-secondary-200 rounded-lg p-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-secondary-700 mb-1">Service</label>
                          <input
                            type="text"
                            value={password.service}
                            onChange={(e) => updatePassword(password.id, { service: e.target.value })}
                            className="input-field text-sm"
                            placeholder="e.g., Admin Panel"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-secondary-700 mb-1">Username</label>
                          <input
                            type="text"
                            value={password.username}
                            onChange={(e) => updatePassword(password.id, { username: e.target.value })}
                            className="input-field text-sm"
                            placeholder="Username"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-secondary-700 mb-1">Password</label>
                          <div className="relative">
                            <input
                              type={showPasswords[password.id] ? 'text' : 'password'}
                              value={password.password}
                              onChange={(e) => updatePassword(password.id, { password: e.target.value })}
                              className="input-field text-sm pr-10"
                              placeholder="Password"
                            />
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(password.id)}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                            >
                              {showPasswords[password.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-end">
                          <button
                            onClick={() => deletePassword(password.id)}
                            className="text-red-600 hover:text-red-700 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      {password.notes && (
                        <div className="mt-2">
                          <label className="block text-xs font-medium text-secondary-700 mb-1">Notes</label>
                          <input
                            type="text"
                            value={password.notes}
                            onChange={(e) => updatePassword(password.id, { notes: e.target.value })}
                            className="input-field text-sm"
                            placeholder="Additional notes"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                  {job.structuredNotes.passwords.length === 0 && (
                    <p className="text-secondary-500 text-sm italic">No passwords stored yet. Click "Add Password" to get started.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Files Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Job Files</h2>
            <label className="btn-primary cursor-pointer flex items-center">
              <Upload className="h-4 w-4 mr-2" />
              Upload Files
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          {uploading && (
            <div className="mb-4 p-3 bg-primary-50 rounded-lg">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600 mr-2"></div>
                <span className="text-sm text-primary-700">Uploading files...</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {job.files.length === 0 ? (
              <div className="text-center py-8 text-secondary-500">
                <File className="mx-auto h-8 w-8 mb-2" />
                <p>No files uploaded yet</p>
                <p className="text-sm">Upload files to keep them organized with this job</p>
              </div>
            ) : (
              job.files.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <File className="h-5 w-5 text-secondary-400" />
                    <div>
                      <p className="text-sm font-medium text-secondary-900">{file.name}</p>
                      <p className="text-xs text-secondary-500">
                        {formatFileSize(file.size)} • {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDownloadFile(file)}
                      className="text-primary-600 hover:text-primary-700 p-1"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-red-600 hover:text-red-700 p-1"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Job Information */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Job Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-secondary-700">Created:</span>
            <span className="ml-2 text-secondary-600">
              {new Date(job.createdAt).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="font-medium text-secondary-700">Last Updated:</span>
            <span className="ml-2 text-secondary-600">
              {new Date(job.updatedAt).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="font-medium text-secondary-700">Files:</span>
            <span className="ml-2 text-secondary-600">
              {job.files.length} file{job.files.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div>
            <span className="font-medium text-secondary-700">Total Size:</span>
            <span className="ml-2 text-secondary-600">
              {formatFileSize(job.files.reduce((total, file) => total + file.size, 0))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
