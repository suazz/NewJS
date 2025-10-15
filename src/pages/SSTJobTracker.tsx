import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Save, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  BarChart3, 
  FileText,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  Server,
  Monitor,
  Network,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import localforage from 'localforage';

interface CustomField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'password' | 'email' | 'tel' | 'date' | 'number' | 'textarea';
}

interface JobData {
  propertyName: string;
  propertyBrand: string;
  startDate: string;
  expectedDuration: number;
  networkInfo: {
    serverIP: string;
    serverHostName: string;
    serverPassword: string;
    subnetMask: string;
    defaultGateway: string;
    componentUsername: string;
    componentPassword: string;
    pmsIntegration: boolean;
    demoT36: boolean;
    otherIntegrations: string[];
    encoders: Array<{ ip: string; firmware: string }>;
    workstations: Array<{ ip: string; hostName: string }>;
  };
  dailyLogs: Array<{
    date: string;
    dayNumber: number;
    comments: string;
  }>;
  checklist: Array<{ id: string; task: string; completed: boolean }>;
  completedTasks: string[];
  customFields: CustomField[];
  notes: string;
}

const SSTJobTracker: React.FC = () => {
  const { user } = useAuth();
  const [jobData, setJobData] = useState<JobData>({
    propertyName: '',
    propertyBrand: '',
    startDate: '',
    expectedDuration: 0,
    networkInfo: {
      serverIP: '',
      serverHostName: '',
      serverPassword: '',
      subnetMask: '',
      defaultGateway: '',
      componentUsername: '',
      componentPassword: '',
      pmsIntegration: false,
      demoT36: false,
      otherIntegrations: [],
      encoders: [],
      workstations: [],
    },
    dailyLogs: [],
    checklist: [],
    completedTasks: [],
    customFields: [],
    notes: '',
  });

  const [showAddEncoder, setShowAddEncoder] = useState(false);
  const [showAddWorkstation, setShowAddWorkstation] = useState(false);
  const [showAddCustomField, setShowAddCustomField] = useState(false);
  const [newEncoder, setNewEncoder] = useState({ ip: '', firmware: '' });
  const [newWorkstation, setNewWorkstation] = useState({ ip: '', hostName: '' });
  const [newIntegration, setNewIntegration] = useState('');
  const [newCustomField, setNewCustomField] = useState({ label: '', type: 'text' as const });
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [currentCustomer, setCurrentCustomer] = useState('');
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [savedCustomers, setSavedCustomers] = useState<string[]>([]);
  const [logEntry, setLogEntry] = useState({
    date: '',
    dayNumber: 0,
    comments: '',
  });

  useEffect(() => {
    if (user) {
      loadCustomers();
    }
  }, [user]);

  useEffect(() => {
    if (user && currentCustomer) {
      loadData();
    }
  }, [user, currentCustomer]);

  const loadCustomers = async () => {
    if (!user) return;
    
    try {
      const customers = await localforage.getItem<string[]>(`sstCustomers_${user.id}`);
      if (customers) {
        setSavedCustomers(customers);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadData = async () => {
    if (!user || !currentCustomer) return;
    
    try {
      const saved = await localforage.getItem<JobData>(`sstJobData_${user.id}_${currentCustomer}`);
      if (saved) {
        setJobData(saved);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    if (!user || !currentCustomer) return;

    try {
      await localforage.setItem(`sstJobData_${user.id}_${currentCustomer}`, jobData);
      toast.success('Data saved successfully');
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    }
  };

  const createNewCustomer = async () => {
    if (!newCustomerName.trim()) {
      toast.error('Please enter a customer name');
      return;
    }

    if (savedCustomers.includes(newCustomerName.trim())) {
      toast.error('Customer already exists');
      return;
    }

    const customerName = newCustomerName.trim();
    const updatedCustomers = [...savedCustomers, customerName];
    
    try {
      await localforage.setItem(`sstCustomers_${user?.id}`, updatedCustomers);
      setSavedCustomers(updatedCustomers);
      setCurrentCustomer(customerName);
      setNewCustomerName('');
      setShowNewCustomer(false);
      
      // Reset data for new customer
      const newJobData = {
        propertyName: '',
        propertyBrand: '',
        startDate: '',
        expectedDuration: 0,
        networkInfo: {
          serverIP: '',
          serverHostName: '',
          serverPassword: '',
          subnetMask: '',
          defaultGateway: '',
          componentUsername: '',
          componentPassword: '',
          pmsIntegration: false,
          demoT36: false,
          otherIntegrations: [],
          encoders: [],
          workstations: [],
        },
        dailyLogs: [],
        checklist: [],
        completedTasks: [],
        customFields: [],
        notes: '',
      };
      
      setJobData(newJobData);
      
      // Save the initial empty data for the new customer
      await localforage.setItem(`sstJobData_${user?.id}_${customerName}`, newJobData);
      
      toast.success(`New customer "${customerName}" created`);
    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Failed to create customer');
    }
  };

  const selectCustomer = async (customerName: string) => {
    setCurrentCustomer(customerName);
    await loadData();
    toast.success(`Switched to customer: ${customerName}`);
  };

  const updateJobData = (updates: Partial<JobData>) => {
    setJobData(prev => ({ ...prev, ...updates }));
  };

  const updateNetworkInfo = (updates: Partial<JobData['networkInfo']>) => {
    setJobData(prev => ({
      ...prev,
      networkInfo: { ...prev.networkInfo, ...updates }
    }));
  };

  const addEncoder = () => {
    if (!newEncoder.ip.trim() || !newEncoder.firmware.trim()) {
      toast.error('Please fill in both IP address and firmware version');
      return;
    }

    updateNetworkInfo({
      encoders: [...jobData.networkInfo.encoders, { ...newEncoder }]
    });

    setNewEncoder({ ip: '', firmware: '' });
    setShowAddEncoder(false);
    toast.success('Encoder added successfully');
  };

  const removeEncoder = (index: number) => {
    const updatedEncoders = jobData.networkInfo.encoders.filter((_, i) => i !== index);
    updateNetworkInfo({ encoders: updatedEncoders });
    toast.success('Encoder removed');
  };

  const addWorkstation = () => {
    if (!newWorkstation.ip.trim() || !newWorkstation.hostName.trim()) {
      toast.error('Please fill in both IP address and host name');
      return;
    }

    updateNetworkInfo({
      workstations: [...jobData.networkInfo.workstations, { ...newWorkstation }]
    });

    setNewWorkstation({ ip: '', hostName: '' });
    setShowAddWorkstation(false);
    toast.success('Workstation added successfully');
  };

  const removeWorkstation = (index: number) => {
    const updatedWorkstations = jobData.networkInfo.workstations.filter((_, i) => i !== index);
    updateNetworkInfo({ workstations: updatedWorkstations });
    toast.success('Workstation removed');
  };

  const addOtherIntegration = () => {
    if (!newIntegration.trim()) {
      toast.error('Please enter an integration name');
      return;
    }

    updateNetworkInfo({
      otherIntegrations: [...jobData.networkInfo.otherIntegrations, newIntegration.trim()]
    });

    setNewIntegration('');
    toast.success('Integration added');
  };

  const removeOtherIntegration = (integration: string) => {
    const updatedIntegrations = jobData.networkInfo.otherIntegrations.filter(i => i !== integration);
    updateNetworkInfo({ otherIntegrations: updatedIntegrations });
    toast.success('Integration removed');
  };

  const addLogEntry = () => {
    if (!logEntry.date || !logEntry.dayNumber || !logEntry.comments.trim()) {
      toast.error('Please fill in all log entry fields');
      return;
    }

    updateJobData({
      dailyLogs: [...jobData.dailyLogs, { ...logEntry }]
    });

    setLogEntry({ date: '', dayNumber: 0, comments: '' });
    toast.success('Log entry added');
  };

  const removeLogEntry = (index: number) => {
    const updatedLogs = jobData.dailyLogs.filter((_, i) => i !== index);
    updateJobData({ dailyLogs: updatedLogs });
    toast.success('Log entry removed');
  };

  const addCustomField = () => {
    if (!newCustomField.label.trim()) {
      toast.error('Please enter a field label');
      return;
    }

    const customField: CustomField = {
      id: Date.now().toString(),
      label: newCustomField.label.trim(),
      value: '',
      type: newCustomField.type,
    };

    updateJobData({
      customFields: [...jobData.customFields, customField]
    });

    setNewCustomField({ label: '', type: 'text' });
    setShowAddCustomField(false);
    toast.success('Custom field added');
  };

  const removeCustomField = (id: string) => {
    updateJobData({
      customFields: jobData.customFields.filter(field => field.id !== id)
    });
    toast.success('Custom field removed');
  };

  const updateCustomField = (id: string, value: string) => {
    updateJobData({
      customFields: jobData.customFields.map(field =>
        field.id === id ? { ...field, value } : field
      )
    });
  };

  const togglePasswordVisibility = (fieldId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [fieldId]: !prev[fieldId]
    }));
  };


  const calculateProgress = () => {
    const totalTasks = jobData.checklist.length;
    const completedTasks = jobData.completedTasks.length;
    return totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  };

  const generateReport = () => {
    const progress = calculateProgress();
    
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const logRows = jobData.dailyLogs
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(log => {
        const formattedDate = new Date(log.date).toLocaleDateString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: '2-digit'
        });
        
        return `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${formattedDate}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${log.dayNumber}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${log.comments}</td>
          </tr>
        `;
      }).join('');

    const encoderRows = jobData.networkInfo.encoders.map(encoder => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${encoder.ip}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${encoder.firmware}</td>
      </tr>
    `).join('');

    const workstationRows = jobData.networkInfo.workstations.map(ws => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${ws.hostName}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${ws.ip}</td>
      </tr>
    `).join('');

    const reportHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #1f2937;">
        <div style="background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
          <h1 style="margin: 0; font-size: 20px; font-weight: bold;">SST JOB REPORT</h1>
          <p style="margin: 5px 0 0; font-size: 14px;">System Setup & Training Management</p>
          <p style="margin: 5px 0 0; font-size: 12px;">${currentDate}</p>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">JOB INFORMATION</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
            <div><strong>Property Name:</strong> ${jobData.propertyName || 'N/A'}</div>
            <div><strong>Brand:</strong> ${jobData.propertyBrand || 'N/A'}</div>
            <div><strong>Start Date:</strong> ${jobData.startDate ? new Date(jobData.startDate).toLocaleDateString() : 'N/A'}</div>
            <div><strong>Expected Duration:</strong> ${jobData.expectedDuration || 'N/A'} days</div>
            <div><strong>Total Log Entries:</strong> ${jobData.dailyLogs.length}</div>
            <div><strong>Progress:</strong> ${progress}%</div>
          </div>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">NETWORK INFORMATION</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
            <div><strong>Server IP:</strong> ${jobData.networkInfo.serverIP || 'N/A'}</div>
            <div><strong>Server Host Name:</strong> ${jobData.networkInfo.serverHostName || 'N/A'}</div>
            <div><strong>Subnet Mask:</strong> ${jobData.networkInfo.subnetMask || 'N/A'}</div>
            <div><strong>Default Gateway:</strong> ${jobData.networkInfo.defaultGateway || 'N/A'}</div>
            <div><strong>Component Username:</strong> ${jobData.networkInfo.componentUsername || 'N/A'}</div>
            <div><strong>PMS Integration:</strong> ${jobData.networkInfo.pmsIntegration ? 'Yes' : 'No'}</div>
            <div><strong>DemoT36:</strong> ${jobData.networkInfo.demoT36 ? 'Yes' : 'No'}</div>
            <div><strong>Other Integrations:</strong> ${jobData.networkInfo.otherIntegrations.join(', ') || 'None'}</div>
          </div>
        </div>

        ${jobData.networkInfo.encoders.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">ENCODERS</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">IP Address</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Firmware Version</th>
              </tr>
            </thead>
            <tbody>
              ${encoderRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${jobData.networkInfo.workstations.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">FRONT DESK WORKSTATIONS</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Host Name</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">IP Address</th>
              </tr>
            </thead>
            <tbody>
              ${workstationRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${jobData.dailyLogs.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">DAILY WORK LOG</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Date</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">Day #</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Comments</th>
              </tr>
            </thead>
            <tbody>
              ${logRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; padding-top: 10px; border-top: 1px solid #e5e7eb;">
          This report was generated automatically by the SST Job Tracker.<br>
          For questions, please contact the project manager.
        </div>
      </div>
    `;

    // Open report in new window
    const reportWindow = window.open('', '_blank');
    if (reportWindow) {
      reportWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>SST Job Report</title>
          <style>
            body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
          </style>
        </head>
        <body>
          ${reportHTML}
        </body>
        </html>
      `);
      reportWindow.document.close();
    }
  };

  const copyReportToClipboard = () => {
    const progress = calculateProgress();
    
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const logRows = jobData.dailyLogs
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(log => {
        const formattedDate = new Date(log.date).toLocaleDateString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: '2-digit'
        });
        
        return `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${formattedDate}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${log.dayNumber}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${log.comments}</td>
          </tr>
        `;
      }).join('');

    const encoderRows = jobData.networkInfo.encoders.map(encoder => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${encoder.ip}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${encoder.firmware}</td>
      </tr>
    `).join('');

    const workstationRows = jobData.networkInfo.workstations.map(ws => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${ws.hostName}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${ws.ip}</td>
      </tr>
    `).join('');

    const reportHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #1f2937;">
        <div style="background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
          <h1 style="margin: 0; font-size: 20px; font-weight: bold;">SST JOB REPORT</h1>
          <p style="margin: 5px 0 0; font-size: 14px;">System Setup & Training Management</p>
          <p style="margin: 5px 0 0; font-size: 12px;">${currentDate}</p>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">JOB INFORMATION</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
            <div><strong>Property Name:</strong> ${jobData.propertyName || 'N/A'}</div>
            <div><strong>Brand:</strong> ${jobData.propertyBrand || 'N/A'}</div>
            <div><strong>Start Date:</strong> ${jobData.startDate ? new Date(jobData.startDate).toLocaleDateString() : 'N/A'}</div>
            <div><strong>Expected Duration:</strong> ${jobData.expectedDuration || 'N/A'} days</div>
            <div><strong>Total Log Entries:</strong> ${jobData.dailyLogs.length}</div>
            <div><strong>Progress:</strong> ${progress}%</div>
          </div>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">NETWORK INFORMATION</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
            <div><strong>Server IP:</strong> ${jobData.networkInfo.serverIP || 'N/A'}</div>
            <div><strong>Server Host Name:</strong> ${jobData.networkInfo.serverHostName || 'N/A'}</div>
            <div><strong>Subnet Mask:</strong> ${jobData.networkInfo.subnetMask || 'N/A'}</div>
            <div><strong>Default Gateway:</strong> ${jobData.networkInfo.defaultGateway || 'N/A'}</div>
            <div><strong>Component Username:</strong> ${jobData.networkInfo.componentUsername || 'N/A'}</div>
            <div><strong>PMS Integration:</strong> ${jobData.networkInfo.pmsIntegration ? 'Yes' : 'No'}</div>
            <div><strong>DemoT36:</strong> ${jobData.networkInfo.demoT36 ? 'Yes' : 'No'}</div>
            <div><strong>Other Integrations:</strong> ${jobData.networkInfo.otherIntegrations.join(', ') || 'None'}</div>
          </div>
        </div>

        ${jobData.networkInfo.encoders.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">ENCODERS</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">IP Address</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Firmware Version</th>
              </tr>
            </thead>
            <tbody>
              ${encoderRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${jobData.networkInfo.workstations.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">FRONT DESK WORKSTATIONS</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Host Name</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">IP Address</th>
              </tr>
            </thead>
            <tbody>
              ${workstationRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">DAILY WORK LOG</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Date</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">Day #</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Comments</th>
              </tr>
            </thead>
            <tbody>
              ${logRows}
            </tbody>
          </table>
        </div>

        ${jobData.notes ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">NOTES</h2>
          <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.5;">${jobData.notes}</div>
        </div>
        ` : ''}
      </div>
    `;
    
    // Create temporary element for HTML copy
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = reportHTML;
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    document.body.appendChild(tempDiv);
    
    // Select all content
    const range = document.createRange();
    range.selectNodeContents(tempDiv);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    
    try {
      // Copy to clipboard
      const successful = document.execCommand('copy');
      if (successful) {
        toast.success('Report copied to clipboard!');
      } else {
        // Fallback: copy as plain text
        const textContent = tempDiv.textContent || tempDiv.innerText || '';
        navigator.clipboard.writeText(textContent).then(() => {
          toast.success('Report copied to clipboard as text!');
        }).catch(() => {
          toast.error('Failed to copy report');
        });
      }
    } catch (err) {
      // Fallback: copy as plain text
      const textContent = tempDiv.textContent || tempDiv.innerText || '';
      navigator.clipboard.writeText(textContent).then(() => {
        toast.success('Report copied to clipboard as text!');
      }).catch(() => {
        toast.error('Failed to copy report');
      });
    } finally {
      // Clean up
      document.body.removeChild(tempDiv);
      selection?.removeAllRanges();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">SST Job Tracker</h1>
          <p className="text-secondary-600 mt-1">System Setup & Training Management</p>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={saveData}
            className="btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Data
          </button>
          <button
            onClick={copyReportToClipboard}
            className="btn-secondary flex items-center"
          >
            <FileText className="h-4 w-4 mr-2" />
            Copy Report
          </button>
        </div>
      </div>

      {/* Customer Management */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Current Customer</label>
              <select
                value={currentCustomer}
                onChange={(e) => selectCustomer(e.target.value)}
                className="input-field min-w-[200px]"
              >
                <option value="">Select Customer</option>
                {savedCustomers.map((customer) => (
                  <option key={customer} value={customer}>
                    {customer}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setShowNewCustomer(true)}
                className="btn-primary flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Customer
              </button>
            </div>
          </div>
          {currentCustomer && (
            <div className="mt-4 sm:mt-0">
              <span className="text-sm text-secondary-600">
                Working on: <span className="font-medium text-primary-600">{currentCustomer}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Job Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Property Name</label>
                <input
                  type="text"
                  value={jobData.propertyName}
                  onChange={(e) => updateJobData({ propertyName: e.target.value })}
                  className="input-field"
                  placeholder="Enter property name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Brand</label>
                <select
                  value={jobData.propertyBrand}
                  onChange={(e) => updateJobData({ propertyBrand: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Brand</option>
                  <option value="hilton">Hilton</option>
                  <option value="marriott">Marriott</option>
                  <option value="ihg">IHG</option>
                  <option value="hyatt">Hyatt</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={jobData.startDate}
                  onChange={(e) => updateJobData({ startDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Expected Duration (days)</label>
                <input
                  type="number"
                  value={jobData.expectedDuration}
                  onChange={(e) => updateJobData({ expectedDuration: parseInt(e.target.value) || 0 })}
                  className="input-field"
                  placeholder="Enter duration"
                />
              </div>
            </div>
          </div>

          {/* Network Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Network Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Server IP</label>
                <input
                  type="text"
                  value={jobData.networkInfo.serverIP}
                  onChange={(e) => updateNetworkInfo({ serverIP: e.target.value })}
                  className="input-field"
                  placeholder="Enter server IP"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Server Host Name</label>
                <input
                  type="text"
                  value={jobData.networkInfo.serverHostName}
                  onChange={(e) => updateNetworkInfo({ serverHostName: e.target.value })}
                  className="input-field"
                  placeholder="Enter host name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Server Password</label>
                <div className="relative">
                  <input
                    type={showPasswords['serverPassword'] ? 'text' : 'password'}
                    value={jobData.networkInfo.serverPassword}
                    onChange={(e) => updateNetworkInfo({ serverPassword: e.target.value })}
                    className="input-field pr-10"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('serverPassword')}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                  >
                    {showPasswords['serverPassword'] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Subnet Mask</label>
                <input
                  type="text"
                  value={jobData.networkInfo.subnetMask}
                  onChange={(e) => updateNetworkInfo({ subnetMask: e.target.value })}
                  className="input-field"
                  placeholder="Enter subnet mask"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Default Gateway</label>
                <input
                  type="text"
                  value={jobData.networkInfo.defaultGateway}
                  onChange={(e) => updateNetworkInfo({ defaultGateway: e.target.value })}
                  className="input-field"
                  placeholder="Enter gateway"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Component Username</label>
                <input
                  type="text"
                  value={jobData.networkInfo.componentUsername}
                  onChange={(e) => updateNetworkInfo({ componentUsername: e.target.value })}
                  className="input-field"
                  placeholder="Enter username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Component Password</label>
                <div className="relative">
                  <input
                    type={showPasswords['componentPassword'] ? 'text' : 'password'}
                    value={jobData.networkInfo.componentPassword}
                    onChange={(e) => updateNetworkInfo({ componentPassword: e.target.value })}
                    className="input-field pr-10"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('componentPassword')}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                  >
                    {showPasswords['componentPassword'] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* PMS Integration */}
            <div className="mt-6">
              <h3 className="text-lg font-medium text-secondary-700 mb-3">PMS Integration</h3>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={jobData.networkInfo.pmsIntegration}
                    onChange={(e) => updateNetworkInfo({ pmsIntegration: e.target.checked })}
                    className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-secondary-700">PMS Integration</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={jobData.networkInfo.demoT36}
                    onChange={(e) => updateNetworkInfo({ demoT36: e.target.checked })}
                    className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-secondary-700">DemoT36</span>
                </label>
                <div className="flex items-center mt-2">
                  <input
                    type="text"
                    value={newIntegration}
                    onChange={(e) => setNewIntegration(e.target.value)}
                    className="input-field flex-grow"
                    placeholder="Other integration..."
                  />
                  <button
                    onClick={addOtherIntegration}
                    className="btn-primary ml-2"
                  >
                    Add
                  </button>
                </div>
                {jobData.networkInfo.otherIntegrations.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {jobData.networkInfo.otherIntegrations.map((integration, index) => (
                      <div key={index} className="flex items-center justify-between bg-secondary-50 p-2 rounded">
                        <span className="text-secondary-700">{integration}</span>
                        <button
                          onClick={() => removeOtherIntegration(integration)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Encoders */}
            <div className="mt-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-medium text-secondary-700">Encoders</h3>
                <button
                  onClick={() => setShowAddEncoder(true)}
                  className="btn-primary text-sm flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Encoder
                </button>
              </div>
              <div className="space-y-2">
                {jobData.networkInfo.encoders.map((encoder, index) => (
                  <div key={index} className="flex items-center justify-between bg-secondary-50 p-3 rounded">
                    <div>
                      <div className="font-medium text-secondary-700">IP: {encoder.ip}</div>
                      <div className="text-sm text-secondary-500">Firmware: {encoder.firmware}</div>
                    </div>
                    <button
                      onClick={() => removeEncoder(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {jobData.networkInfo.encoders.length === 0 && (
                  <p className="text-secondary-500 text-sm italic">No encoders added yet</p>
                )}
              </div>
            </div>

            {/* Workstations */}
            <div className="mt-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-medium text-secondary-700">Front Desk Workstations</h3>
                <button
                  onClick={() => setShowAddWorkstation(true)}
                  className="btn-primary text-sm flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Workstation
                </button>
              </div>
              <div className="space-y-2">
                {jobData.networkInfo.workstations.map((workstation, index) => (
                  <div key={index} className="flex items-center justify-between bg-secondary-50 p-3 rounded">
                    <div>
                      <div className="font-medium text-secondary-700">{workstation.hostName}</div>
                      <div className="text-sm text-secondary-500">IP: {workstation.ip}</div>
                    </div>
                    <button
                      onClick={() => removeWorkstation(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {jobData.networkInfo.workstations.length === 0 && (
                  <p className="text-secondary-500 text-sm italic">No workstations added yet</p>
                )}
              </div>
            </div>

            {/* Custom Fields */}
            <div className="mt-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-medium text-secondary-700">Custom Fields</h3>
                <button
                  onClick={() => setShowAddCustomField(true)}
                  className="btn-primary text-sm flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Custom Field
                </button>
              </div>
              <div className="space-y-3">
                {jobData.customFields.map((field) => (
                  <div key={field.id} className="flex items-center space-x-3">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-secondary-700 mb-1">
                        {field.label}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={field.value}
                          onChange={(e) => updateCustomField(field.id, e.target.value)}
                          className="input-field h-20 resize-none"
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                        />
                      ) : field.type === 'password' ? (
                        <div className="relative">
                          <input
                            type={showPasswords[field.id] ? 'text' : 'password'}
                            value={field.value}
                            onChange={(e) => updateCustomField(field.id, e.target.value)}
                            className="input-field pr-10"
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(field.id)}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                          >
                            {showPasswords[field.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      ) : (
                        <input
                          type={field.type}
                          value={field.value}
                          onChange={(e) => updateCustomField(field.id, e.target.value)}
                          className="input-field"
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                        />
                      )}
                    </div>
                    <button
                      onClick={() => removeCustomField(field.id)}
                      className="text-red-500 hover:text-red-700 mt-6"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {jobData.customFields.length === 0 && (
                  <p className="text-secondary-500 text-sm italic">No custom fields added yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Daily Work Log */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Daily Work Log</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Date</label>
                <input
                  type="date"
                  value={logEntry.date}
                  onChange={(e) => setLogEntry(prev => ({ ...prev, date: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Day #</label>
                <input
                  type="number"
                  value={logEntry.dayNumber}
                  onChange={(e) => setLogEntry(prev => ({ ...prev, dayNumber: parseInt(e.target.value) || 0 }))}
                  className="input-field"
                  placeholder="Day number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Comments</label>
                <input
                  type="text"
                  value={logEntry.comments}
                  onChange={(e) => setLogEntry(prev => ({ ...prev, comments: e.target.value }))}
                  className="input-field"
                  placeholder="Work comments"
                />
              </div>
            </div>
            <div className="flex justify-end mb-4">
              <button
                onClick={addLogEntry}
                className="btn-primary flex items-center"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Log Entry
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-secondary-100 text-secondary-600 uppercase text-sm leading-normal">
                    <th className="py-3 px-4 text-left">Date</th>
                    <th className="py-3 px-4 text-left">Day #</th>
                    <th className="py-3 px-4 text-left">Comments</th>
                    <th className="py-3 px-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-secondary-600 text-sm">
                  {jobData.dailyLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 px-4 text-center text-secondary-500">
                        No log entries yet
                      </td>
                    </tr>
                  ) : (
                    jobData.dailyLogs
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((log, index) => {
                        const formattedDate = new Date(log.date).toLocaleDateString('en-US', {
                          month: '2-digit',
                          day: '2-digit',
                          year: '2-digit'
                        });
                        
                        return (
                          <tr key={index} className="border-b border-secondary-100 hover:bg-secondary-50">
                            <td className="py-2 px-4">{formattedDate}</td>
                            <td className="py-2 px-4">{log.dayNumber}</td>
                            <td className="py-2 px-4">{log.comments}</td>
                            <td className="py-2 px-4">
                              <button
                                onClick={() => removeLogEntry(index)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">

          {/* Progress */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Job Progress</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-secondary-700">Overall Progress</span>
                  <span className="text-sm font-medium text-secondary-600">{calculateProgress()}%</span>
                </div>
                <div className="w-full bg-secondary-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${calculateProgress()}%` }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 text-center">
                <div className="bg-secondary-50 p-3 rounded-lg">
                  <div className="text-xl font-bold text-green-600">{jobData.dailyLogs.length}</div>
                  <div className="text-sm text-secondary-600">Log Entries</div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4">Notes</h2>
              <textarea
                value={jobData.notes}
                onChange={(e) => updateJobData({ notes: e.target.value })}
                className="w-full h-32 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                placeholder="Add your notes here... You can copy and paste anything to save in the tracker."
              />
            </div>
          </div>
        </div>
      </div>

      {/* New Customer Modal */}
      {showNewCustomer && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Create New Customer</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="input-field"
                  placeholder="Enter customer name"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowNewCustomer(false);
                  setNewCustomerName('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={createNewCustomer}
                className="btn-primary"
              >
                Create Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Encoder Modal */}
      {showAddEncoder && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Encoder</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">IP Address</label>
                <input
                  type="text"
                  value={newEncoder.ip}
                  onChange={(e) => setNewEncoder(prev => ({ ...prev, ip: e.target.value }))}
                  className="input-field"
                  placeholder="Enter IP address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Firmware Version</label>
                <input
                  type="text"
                  value={newEncoder.firmware}
                  onChange={(e) => setNewEncoder(prev => ({ ...prev, firmware: e.target.value }))}
                  className="input-field"
                  placeholder="Enter firmware version"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddEncoder(false);
                  setNewEncoder({ ip: '', firmware: '' });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addEncoder}
                className="btn-primary"
              >
                Add Encoder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Field Modal */}
      {showAddCustomField && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Custom Field</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Field Label</label>
                <input
                  type="text"
                  value={newCustomField.label}
                  onChange={(e) => setNewCustomField(prev => ({ ...prev, label: e.target.value }))}
                  className="input-field"
                  placeholder="Enter field label"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Field Type</label>
                <select
                  value={newCustomField.type}
                  onChange={(e) => setNewCustomField(prev => ({ ...prev, type: e.target.value as any }))}
                  className="input-field"
                >
                  <option value="text">Text</option>
                  <option value="password">Password</option>
                  <option value="email">Email</option>
                  <option value="tel">Phone</option>
                  <option value="date">Date</option>
                  <option value="number">Number</option>
                  <option value="textarea">Text Area</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddCustomField(false);
                  setNewCustomField({ label: '', type: 'text' });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addCustomField}
                className="btn-primary"
              >
                Add Field
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Workstation Modal */}
      {showAddWorkstation && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Workstation</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">IP Address</label>
                <input
                  type="text"
                  value={newWorkstation.ip}
                  onChange={(e) => setNewWorkstation(prev => ({ ...prev, ip: e.target.value }))}
                  className="input-field"
                  placeholder="Enter IP address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Host Name</label>
                <input
                  type="text"
                  value={newWorkstation.hostName}
                  onChange={(e) => setNewWorkstation(prev => ({ ...prev, hostName: e.target.value }))}
                  className="input-field"
                  placeholder="Enter host name"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddWorkstation(false);
                  setNewWorkstation({ ip: '', hostName: '' });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addWorkstation}
                className="btn-primary"
              >
                Add Workstation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SSTJobTracker;
