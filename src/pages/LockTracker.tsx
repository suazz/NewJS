import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Save, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  BarChart3, 
  Calculator,
  FileText,
  Download,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import localforage from 'localforage';

interface LockType {
  id: string;
  name: string;
  total: number;
  installed: number;
  todayInstall: number;
}

interface InstallationRecord {
  id: string;
  date: string;
  displayDate: string;
  lockType: string;
  quantity: number;
}

const LockTracker: React.FC = () => {
  const { user } = useAuth();
  const [lockData, setLockData] = useState<LockType[]>([
    { id: '1', name: 'Left Hand (LH)', total: 0, installed: 0, todayInstall: 0 },
    { id: '2', name: 'Right Hand (RH)', total: 0, installed: 0, todayInstall: 0 },
    { id: '3', name: 'Left Hand Reverse (LHR)', total: 0, installed: 0, todayInstall: 0 },
    { id: '4', name: 'Right Hand Reverse (RHR)', total: 0, installed: 0, todayInstall: 0 },
    { id: '5', name: 'Panic Bar LHR', total: 0, installed: 0, todayInstall: 0 },
    { id: '6', name: 'Panic Bar RHR', total: 0, installed: 0, todayInstall: 0 },
    { id: '7', name: 'Remote Controller', total: 0, installed: 0, todayInstall: 0 },
  ]);
  const [installationHistory, setInstallationHistory] = useState<InstallationRecord[]>([]);
  const [notes, setNotes] = useState('');
  const [showAddLock, setShowAddLock] = useState(false);
  const [newLockName, setNewLockName] = useState('');
  const [calculatorDisplay, setCalculatorDisplay] = useState('0');
  const [calculatorState, setCalculatorState] = useState({
    displayValue: '0',
    firstOperand: null as number | null,
    waitingForSecondOperand: false,
    operator: null as string | null,
  });
  const [currentCustomer, setCurrentCustomer] = useState('');
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [savedCustomers, setSavedCustomers] = useState<string[]>([]);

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
      const customers = await localforage.getItem<string[]>(`lockCustomers_${user.id}`);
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
      const saved = await localforage.getItem<LockType[]>(`lockData_${user.id}_${currentCustomer}`);
      if (saved) {
        setLockData(saved);
      }

      const history = await localforage.getItem<InstallationRecord[]>(`installationHistory_${user.id}_${currentCustomer}`);
      if (history) {
        setInstallationHistory(history);
      }

      const savedNotes = await localforage.getItem<string>(`lockNotes_${user.id}_${currentCustomer}`);
      if (savedNotes) {
        setNotes(savedNotes);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    if (!user || !currentCustomer) return;

    try {
      await localforage.setItem(`lockData_${user.id}_${currentCustomer}`, lockData);
      await localforage.setItem(`installationHistory_${user.id}_${currentCustomer}`, installationHistory);
      await localforage.setItem(`lockNotes_${user.id}_${currentCustomer}`, notes);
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
      await localforage.setItem(`lockCustomers_${user?.id}`, updatedCustomers);
      setSavedCustomers(updatedCustomers);
      setCurrentCustomer(customerName);
      setNewCustomerName('');
      setShowNewCustomer(false);
      
      // Reset data for new customer
      setLockData([
        { id: '1', name: 'Left Hand (LH)', total: 0, installed: 0, todayInstall: 0 },
        { id: '2', name: 'Right Hand (RH)', total: 0, installed: 0, todayInstall: 0 },
        { id: '3', name: 'Left Hand Reverse (LHR)', total: 0, installed: 0, todayInstall: 0 },
        { id: '4', name: 'Right Hand Reverse (RHR)', total: 0, installed: 0, todayInstall: 0 },
        { id: '5', name: 'Panic Bar LHR', total: 0, installed: 0, todayInstall: 0 },
        { id: '6', name: 'Panic Bar RHR', total: 0, installed: 0, todayInstall: 0 },
        { id: '7', name: 'Remote Controller', total: 0, installed: 0, todayInstall: 0 },
      ]);
      setInstallationHistory([]);
      setNotes('');
      
      // Save the initial empty data for the new customer
      await localforage.setItem(`lockData_${user?.id}_${customerName}`, [
        { id: '1', name: 'Left Hand (LH)', total: 0, installed: 0, todayInstall: 0 },
        { id: '2', name: 'Right Hand (RH)', total: 0, installed: 0, todayInstall: 0 },
        { id: '3', name: 'Left Hand Reverse (LHR)', total: 0, installed: 0, todayInstall: 0 },
        { id: '4', name: 'Right Hand Reverse (RHR)', total: 0, installed: 0, todayInstall: 0 },
        { id: '5', name: 'Panic Bar LHR', total: 0, installed: 0, todayInstall: 0 },
        { id: '6', name: 'Panic Bar RHR', total: 0, installed: 0, todayInstall: 0 },
        { id: '7', name: 'Remote Controller', total: 0, installed: 0, todayInstall: 0 },
      ]);
      await localforage.setItem(`installationHistory_${user?.id}_${customerName}`, []);
      await localforage.setItem(`lockNotes_${user?.id}_${customerName}`, '');
      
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

  const updateLockTotal = (id: string, value: number) => {
    setLockData(prev => prev.map(lock => 
      lock.id === id ? { ...lock, total: Math.max(0, value) } : lock
    ));
  };

  const updateLockInstalled = (id: string, value: number) => {
    setLockData(prev => prev.map(lock => {
      if (lock.id === id) {
        const installed = Math.min(Math.max(0, value), lock.total);
        return { ...lock, installed };
      }
      return lock;
    }));
  };

  const updateTodayInstall = (id: string, value: number) => {
    setLockData(prev => prev.map(lock => {
      if (lock.id === id) {
        const maxAllowed = lock.total - lock.installed;
        const todayInstall = Math.min(Math.max(0, value), maxAllowed);
        return { ...lock, todayInstall };
      }
      return lock;
    }));
  };

  const addCustomLock = () => {
    if (!newLockName.trim()) {
      toast.error('Please enter a lock type name');
      return;
    }

    const newLock: LockType = {
      id: Date.now().toString(),
      name: newLockName.trim(),
      total: 0,
      installed: 0,
      todayInstall: 0,
    };

    setLockData(prev => [...prev, newLock]);
    setNewLockName('');
    setShowAddLock(false);
    toast.success('Custom lock type added');
  };

  const removeLockType = (id: string) => {
    const lock = lockData.find(l => l.id === id);
    if (!lock) return;

    if (window.confirm(`Are you sure you want to remove "${lock.name}"?`)) {
      setLockData(prev => prev.filter(l => l.id !== id));
      setInstallationHistory(prev => prev.filter(record => record.lockType !== lock.name));
      toast.success('Lock type removed');
    }
  };

  const recordAllInstalls = () => {
    const hasInstallations = lockData.some(lock => lock.todayInstall > 0);
    
    if (!hasInstallations) {
      toast.error("No installations to record. Please add today's installations first.");
      return;
    }
    
    if (window.confirm("Record all installations? This will update the installed counts and add to installation history.")) {
      const today = new Date();
      const installDate = today.toLocaleDateString();
      
      const newRecords: InstallationRecord[] = [];
      
      setLockData(prev => prev.map(lock => {
        if (lock.todayInstall > 0) {
          newRecords.push({
            id: Date.now().toString() + Math.random(),
            date: today.toISOString(),
            displayDate: installDate,
            lockType: lock.name,
            quantity: lock.todayInstall,
          });
          
          return {
            ...lock,
            installed: lock.installed + lock.todayInstall,
            todayInstall: 0,
          };
        }
        return lock;
      }));

      setInstallationHistory(prev => [...newRecords, ...prev]);
      toast.success(`Installations recorded for ${installDate}`);
    }
  };

  const removeInstallationRecord = (id: string) => {
    if (window.confirm('Are you sure you want to remove this installation record?')) {
      const record = installationHistory.find(r => r.id === id);
      if (record) {
        setInstallationHistory(prev => prev.filter(r => r.id !== id));
        
        // Update the lock data to reflect the removal
        setLockData(prev => prev.map(lock => {
          if (lock.name === record.lockType) {
            return {
              ...lock,
              installed: Math.max(0, lock.installed - record.quantity),
            };
          }
          return lock;
        }));
        
        toast.success('Installation record removed');
      }
    }
  };

  const calculateOverallProgress = () => {
    const totalLocks = lockData.reduce((sum, lock) => sum + lock.total, 0);
    const installedLocks = lockData.reduce((sum, lock) => sum + lock.installed, 0);
    return totalLocks > 0 ? Math.round((installedLocks / totalLocks) * 100) : 0;
  };

  const calculateTotalHours = () => {
    return installationHistory.reduce((sum, record) => sum + record.quantity, 0);
  };

  // Calculator functions
  const handleCalculatorInput = (input: string) => {
    const { displayValue, firstOperand, waitingForSecondOperand, operator } = calculatorState;
    
    if (input === 'clear') {
      setCalculatorState({
        displayValue: '0',
        firstOperand: null,
        waitingForSecondOperand: false,
        operator: null,
      });
      setCalculatorDisplay('0');
    } else if (input === 'backspace') {
      const newValue = displayValue.slice(0, -1) || '0';
      setCalculatorState(prev => ({ ...prev, displayValue: newValue }));
      setCalculatorDisplay(newValue);
    } else if (input === 'percent') {
      const newValue = (parseFloat(displayValue) / 100).toString();
      setCalculatorState(prev => ({ ...prev, displayValue: newValue }));
      setCalculatorDisplay(newValue);
    } else if (['+', '-', '*', '/'].includes(input)) {
      if (firstOperand === null) {
        setCalculatorState(prev => ({
          ...prev,
          firstOperand: parseFloat(displayValue),
          waitingForSecondOperand: true,
          operator: input,
        }));
      } else if (operator && !waitingForSecondOperand) {
        const result = calculate(firstOperand, parseFloat(displayValue), operator);
        setCalculatorState(prev => ({
          ...prev,
          displayValue: result.toString(),
          firstOperand: result,
          waitingForSecondOperand: true,
          operator: input,
        }));
        setCalculatorDisplay(result.toString());
      }
    } else if (input === '=') {
      if (firstOperand !== null && operator) {
        const result = calculate(firstOperand, parseFloat(displayValue), operator);
        setCalculatorState({
          displayValue: result.toString(),
          firstOperand: result,
          waitingForSecondOperand: false,
          operator: null,
        });
        setCalculatorDisplay(result.toString());
      }
    } else if (input === 'copy') {
      navigator.clipboard.writeText(displayValue)
        .then(() => toast.success('Value copied to clipboard'))
        .catch(() => toast.error('Failed to copy value'));
    } else {
      // Number input
      if (waitingForSecondOperand) {
        setCalculatorState(prev => ({
          ...prev,
          displayValue: input,
          waitingForSecondOperand: false,
        }));
        setCalculatorDisplay(input);
      } else {
        const newValue = displayValue === '0' ? input : displayValue + input;
        setCalculatorState(prev => ({ ...prev, displayValue: newValue }));
        setCalculatorDisplay(newValue);
      }
    }
  };

  const calculate = (first: number, second: number, operator: string): number => {
    switch (operator) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return second !== 0 ? first / second : 0;
      default: return second;
    }
  };

  const copyReportToClipboard = () => {
    const totalLocks = lockData.reduce((sum, lock) => sum + lock.total, 0);
    const installedLocks = lockData.reduce((sum, lock) => sum + lock.installed, 0);
    const percentage = calculateOverallProgress();
    const totalHours = calculateTotalHours();
    
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const lockRows = lockData.map(lock => {
      const lockPercentage = lock.total > 0 ? Math.round((lock.installed/lock.total)*100) : 0;
      const status = lockPercentage === 100 ? '✓' : 
                     lockPercentage >= 75 ? '◔' :
                     lockPercentage >= 50 ? '◑' :
                     lockPercentage >= 25 ? '◕' : '○';
      
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${lock.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lock.installed}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lock.total}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lockPercentage}%</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 1.2em;">${status}</td>
        </tr>
      `;
    }).join('');

    const recentHistory = installationHistory.slice(0, 10);
    const historyRows = recentHistory.map(record => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${record.displayDate}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${record.lockType}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${record.quantity}</td>
      </tr>
    `).join('');

    const reportHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #1f2937;">
        <div style="background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
          <h1 style="margin: 0; font-size: 20px; font-weight: bold;">LOCK INSTALLATION REPORT</h1>
          <p style="margin: 5px 0 0; font-size: 14px;">${currentDate}</p>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">PROJECT STATUS SUMMARY</h2>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; text-align: center;">
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${percentage}%</div>
              <div style="color: #6b7280; font-size: 12px;">COMPLETION</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${totalLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">TOTAL LOCKS</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${installedLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">INSTALLED</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${totalLocks - installedLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">REMAINING</div>
            </div>
          </div>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">DETAILED BREAKDOWN BY LOCK TYPE</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">LOCK TYPE</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">INSTALLED</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">TOTAL</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">COMPLETION</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">STATUS</th>
              </tr>
            </thead>
            <tbody>
              ${lockRows}
            </tbody>
          </table>
        </div>

        ${installationHistory.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">RECENT INSTALLATION ACTIVITY</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">DATE</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">LOCK TYPE</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">QUANTITY</th>
              </tr>
            </thead>
            <tbody>
              ${historyRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${notes ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">NOTES</h2>
          <p style="white-space: pre-line; color: #4b5563; line-height: 1.5; font-size: 14px;">${notes}</p>
        </div>
        ` : ''}

        <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; padding-top: 10px; border-top: 1px solid #e5e7eb;">
          This report was generated automatically by the Lock Installation Tracker.<br>
          For questions, please contact the project manager.
        </div>
      </div>
    `;

    // Create a temporary div with the HTML content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = reportHTML;
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    document.body.appendChild(tempDiv);

    // Select all the content
    const range = document.createRange();
    range.selectNodeContents(tempDiv);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);

    // Copy to clipboard
    try {
      document.execCommand('copy');
      toast.success('Formatted report copied to clipboard!');
    } catch (err) {
      // Fallback to plain text if HTML copy fails
      const textContent = tempDiv.textContent || tempDiv.innerText || '';
      navigator.clipboard.writeText(textContent)
        .then(() => toast.success('Report copied to clipboard!'))
        .catch(() => toast.error('Failed to copy report'));
    }

    // Clean up
    document.body.removeChild(tempDiv);
    selection?.removeAllRanges();
  };

  const generateReport = () => {
    const totalLocks = lockData.reduce((sum, lock) => sum + lock.total, 0);
    const installedLocks = lockData.reduce((sum, lock) => sum + lock.installed, 0);
    const percentage = calculateOverallProgress();
    const totalHours = calculateTotalHours();
    
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const lockRows = lockData.map(lock => {
      const lockPercentage = lock.total > 0 ? Math.round((lock.installed/lock.total)*100) : 0;
      const status = lockPercentage === 100 ? '✓' : 
                     lockPercentage >= 75 ? '◔' :
                     lockPercentage >= 50 ? '◑' :
                     lockPercentage >= 25 ? '◕' : '○';
      
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${lock.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lock.installed}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lock.total}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${lockPercentage}%</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 1.2em;">${status}</td>
        </tr>
      `;
    }).join('');

    const recentHistory = installationHistory.slice(0, 10);
    const historyRows = recentHistory.map(record => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${record.displayDate}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${record.lockType}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${record.quantity}</td>
      </tr>
    `).join('');

    const reportHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #1f2937;">
        <div style="background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
          <h1 style="margin: 0; font-size: 20px; font-weight: bold;">LOCK INSTALLATION REPORT</h1>
          <p style="margin: 5px 0 0; font-size: 14px;">${currentDate}</p>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">PROJECT STATUS SUMMARY</h2>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; text-align: center;">
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${percentage}%</div>
              <div style="color: #6b7280; font-size: 12px;">COMPLETION</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${totalLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">TOTAL LOCKS</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${installedLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">INSTALLED</div>
            </div>
            <div style="padding: 10px;">
              <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${totalLocks - installedLocks}</div>
              <div style="color: #6b7280; font-size: 12px;">REMAINING</div>
            </div>
          </div>
        </div>

        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">DETAILED BREAKDOWN BY LOCK TYPE</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">LOCK TYPE</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">INSTALLED</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">TOTAL</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">COMPLETION</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">STATUS</th>
              </tr>
            </thead>
            <tbody>
              ${lockRows}
            </tbody>
          </table>
        </div>

        ${installationHistory.length > 0 ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">RECENT INSTALLATION ACTIVITY</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">DATE</th>
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">LOCK TYPE</th>
                <th style="padding: 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">QUANTITY</th>
              </tr>
            </thead>
            <tbody>
              ${historyRows}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${notes ? `
        <div style="background-color: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-top: 0; font-size: 16px;">NOTES</h2>
          <p style="white-space: pre-line; color: #4b5563; line-height: 1.5; font-size: 14px;">${notes}</p>
        </div>
        ` : ''}

        <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; padding-top: 10px; border-top: 1px solid #e5e7eb;">
          This report was generated automatically by the Lock Installation Tracker.<br>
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
          <title>Lock Installation Report</title>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Lock Installation Tracker</h1>
          <p className="text-secondary-600 mt-1">Professional Lock Management System</p>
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
          <button
            onClick={generateReport}
            className="btn-secondary flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Generate Report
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
        {/* Main Lock Tracking Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lock Inventory */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-secondary-900">Lock Inventory</h2>
              <div className="flex items-center space-x-3">
                <div className="text-sm text-secondary-600">
                  <span className="font-medium">Today:</span> {new Date().toLocaleDateString()}
                </div>
                <button
                  onClick={recordAllInstalls}
                  className="btn-primary text-sm flex items-center"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Record All Installations
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4 border-b pb-2">
                <div className="font-semibold text-secondary-700">Lock Type</div>
                <div className="font-semibold text-secondary-700">Total Quantity</div>
                <div className="font-semibold text-secondary-700">Installed</div>
                <div className="font-semibold text-secondary-700">Today's Install</div>
                <div className="font-semibold text-secondary-700">Remaining</div>
              </div>
              
              {lockData.map((lock) => {
                const remaining = lock.total - lock.installed;
                return (
                  <div key={lock.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 py-3 border-b items-center">
                    <div className="flex items-center">
                      <span className="text-secondary-700">{lock.name}</span>
                      {!['1', '2', '3', '4', '5', '6', '7'].includes(lock.id) && (
                        <button
                          onClick={() => removeLockType(lock.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        value={lock.total}
                        onChange={(e) => updateLockTotal(lock.id, parseInt(e.target.value) || 0)}
                        className="input-field w-full"
                      />
                    </div>
                    <div className="flex items-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max={lock.total}
                        value={lock.installed}
                        onChange={(e) => updateLockInstalled(lock.id, parseInt(e.target.value) || 0)}
                        className="input-field w-full"
                      />
                    </div>
                    <div className="flex items-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max={remaining}
                        value={lock.todayInstall}
                        onChange={(e) => updateTodayInstall(lock.id, parseInt(e.target.value) || 0)}
                        className="input-field w-full bg-yellow-50 border-yellow-200"
                      />
                    </div>
                    <div className={`font-medium ${remaining > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                      {remaining}
                    </div>
                  </div>
                );
              })}
              
              <div className="flex space-x-3 mt-4">
                <button
                  onClick={() => setShowAddLock(true)}
                  className="btn-primary flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Custom Lock Type
                </button>
              </div>
            </div>
          </div>

          {/* Installation History */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Installation History</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-secondary-100 text-secondary-600 uppercase text-sm leading-normal">
                    <th className="py-3 px-4 text-left">Date</th>
                    <th className="py-3 px-4 text-left">Lock Type</th>
                    <th className="py-3 px-4 text-left">Quantity</th>
                    <th className="py-3 px-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-secondary-600 text-sm">
                  {installationHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 px-4 text-center text-secondary-500">
                        No installation records yet
                      </td>
                    </tr>
                  ) : (
                    installationHistory.map((record) => (
                      <tr key={record.id} className="border-b border-secondary-100 hover:bg-secondary-50">
                        <td className="py-2 px-4">{record.displayDate}</td>
                        <td className="py-2 px-4">{record.lockType}</td>
                        <td className="py-2 px-4">{record.quantity}</td>
                        <td className="py-2 px-4">
                          <button
                            onClick={() => removeInstallationRecord(record.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Dashboard Section */}
        <div className="lg:col-span-1 space-y-6">
          {/* Progress Dashboard */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Progress Dashboard</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-lg text-secondary-700">Overall Completion</h3>
                <div className="w-full bg-secondary-200 rounded-full h-4 mt-2">
                  <div 
                    className="bg-primary-600 h-4 rounded-full transition-all duration-300" 
                    style={{ width: `${calculateOverallProgress()}%` }}
                  ></div>
                </div>
                <p className="text-right mt-1 text-sm font-medium text-secondary-600">
                  {calculateOverallProgress()}%
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-secondary-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-primary-600">
                    {lockData.reduce((sum, lock) => sum + lock.total, 0)}
                  </div>
                  <div className="text-sm text-secondary-600">Total Locks</div>
                </div>
                <div className="bg-secondary-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {lockData.reduce((sum, lock) => sum + lock.installed, 0)}
                  </div>
                  <div className="text-sm text-secondary-600">Installed</div>
                </div>
              </div>
            </div>
          </div>

          {/* Calculator */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Calculator</h2>
            <div className="bg-secondary-800 rounded-lg overflow-hidden">
              <div className="bg-secondary-900 text-white text-right p-4 text-xl font-mono">
                {calculatorDisplay}
              </div>
              <div className="grid grid-cols-4 gap-1 p-2">
                {[
                  { label: 'C', action: 'clear', className: 'bg-red-600 hover:bg-red-700' },
                  { label: '⌫', action: 'backspace', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '%', action: 'percent', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '÷', action: '/', className: 'bg-primary-600 hover:bg-primary-700' },
                  { label: '7', action: '7', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '8', action: '8', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '9', action: '9', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '×', action: '*', className: 'bg-primary-600 hover:bg-primary-700' },
                  { label: '4', action: '4', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '5', action: '5', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '6', action: '6', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '−', action: '-', className: 'bg-primary-600 hover:bg-primary-700' },
                  { label: '1', action: '1', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '2', action: '2', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '3', action: '3', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '+', action: '+', className: 'bg-primary-600 hover:bg-primary-700' },
                  { label: '0', action: '0', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '.', action: '.', className: 'bg-secondary-600 hover:bg-secondary-700' },
                  { label: '=', action: '=', className: 'bg-green-600 hover:bg-green-700' },
                  { label: '📋', action: 'copy', className: 'bg-secondary-600 hover:bg-secondary-700' },
                ].map((button) => (
                  <button
                    key={button.action}
                    onClick={() => handleCalculatorInput(button.action)}
                    className={`text-white font-bold py-3 text-lg transition-colors ${button.className}`}
                  >
                    {button.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Notes</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-32 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              placeholder="Add your notes here..."
            />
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

      {/* Add Custom Lock Modal */}
      {showAddLock && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Custom Lock Type</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Lock Type Name
                </label>
                <input
                  type="text"
                  value={newLockName}
                  onChange={(e) => setNewLockName(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Custom Lock Type"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddLock(false);
                  setNewLockName('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addCustomLock}
                className="btn-primary"
              >
                Add Lock Type
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LockTracker;
