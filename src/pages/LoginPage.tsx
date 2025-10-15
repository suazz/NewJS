import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User as UserIcon, Mail, LogIn, Plus, ArrowLeft, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/ApiService';

interface UserData {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [existingUsers, setExistingUsers] = useState<UserData[]>([]);
  const { login } = useAuth();

  useEffect(() => {
    loadExistingUsers();
  }, []);

  const loadExistingUsers = async () => {
    try {
      const response = await apiService.getUsers();
      setExistingUsers(response.users || []);
    } catch (error: any) {
      console.error('Error loading users:', error);
      // Only show error if it's not an API availability issue
      if (error.message !== 'API_NOT_AVAILABLE') {
        toast.error('Failed to load users from server.');
      } else {
        console.warn('Running in local storage mode (API not available)');
      }
    }
  };

  const handleUserSelect = (user: UserData) => {
    setSelectedUser(user);
    setShowPinModal(true);
    setPin('');
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser || !pin) return;
    
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      toast.error('PIN must be exactly 4 digits');
      return;
    }

    setIsLoading(true);
    try {
      await login(selectedUser.username, selectedUser.email, pin);
      toast.success(`Welcome back, ${selectedUser.username}!`);
      setShowPinModal(false);
      setPin('');
    } catch (error: any) {
      console.error('Error logging in:', error);
      if (error.message?.includes('Invalid PIN')) {
        toast.error('Invalid PIN. Please try again.');
      } else {
        toast.error('Failed to log in. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!username.trim() || !email.trim() || !pin.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      toast.error('PIN must be exactly 4 digits');
      return;
    }

    setIsLoading(true);
    try {
      await login(username.trim(), email.trim(), pin);
      toast.success('Welcome to Field-Tech Pro Suite!');
      setShowCreateForm(false);
      setUsername('');
      setEmail('');
      setPin('');
      await loadExistingUsers();
    } catch (error: any) {
      console.error('Error creating account:', error);
      if (error.message?.includes('already exists')) {
        toast.error('Username already exists. Please choose another.');
      } else {
        toast.error('Failed to create account. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="card">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mb-4">
              <UserIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              Field-Tech Pro Suite
            </h1>
            <p className="text-secondary-600">
              Professional field-based IT and administrative work tool
            </p>
          </div>

          {!showCreateForm ? (
            <div className="space-y-6">
              {existingUsers.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-secondary-700 mb-3">Existing Users</h3>
                  <div className="space-y-2">
                    {existingUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => handleUserSelect(user)}
                        className="w-full p-3 text-left border border-secondary-200 rounded-lg hover:bg-secondary-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <UserIcon className="h-5 w-5 text-secondary-400 mr-3" />
                          <div>
                            <p className="font-medium text-secondary-900">{user.username}</p>
                            <p className="text-sm text-secondary-600">{user.email}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <button
                onClick={() => setShowCreateForm(true)}
                className="w-full btn-primary flex items-center justify-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New Account
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center mb-4">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-secondary-600 hover:text-secondary-900 mr-2"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h3 className="text-lg font-semibold text-secondary-900">Create New Account</h3>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-secondary-700 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-secondary-400" />
                    </div>
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Enter your username"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-secondary-400" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Enter your email"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pin" className="block text-sm font-medium text-secondary-700 mb-2">
                    Create 4-Digit PIN
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-secondary-400" />
                    </div>
                    <input
                      id="pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setPin(value);
                      }}
                      className="input-field pl-10 text-center text-2xl tracking-widest"
                      placeholder="••••"
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-1 text-xs text-secondary-500">
                    Enter a 4-digit PIN to secure your account
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating Account...
                    </div>
                  ) : (
                    'Create Account & Continue'
                  )}
                </button>
              </form>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-secondary-500">
              Your data is stored locally and securely on your device
            </p>
          </div>
        </div>

        {/* PIN Entry Modal */}
        {showPinModal && selectedUser && (
          <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 text-center">
                Enter Your PIN
              </h2>
              <p className="text-sm text-secondary-600 mb-4 text-center">
                Welcome back, <span className="font-medium">{selectedUser.username}</span>
              </p>
              
              <form onSubmit={handlePinSubmit} className="space-y-4">
                <div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-secondary-400" />
                    </div>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setPin(value);
                      }}
                      className="input-field pl-10 text-center text-3xl tracking-widest"
                      placeholder="••••"
                      autoFocus
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-2 text-xs text-secondary-500 text-center">
                    Enter your 4-digit PIN
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinModal(false);
                      setPin('');
                      setSelectedUser(null);
                    }}
                    className="flex-1 btn-secondary"
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || pin.length !== 4}
                    className="flex-1 btn-primary"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      </div>
                    ) : (
                      'Login'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
