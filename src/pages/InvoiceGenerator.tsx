import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Save,
  Download,
  Plus,
  Trash2,
  FileText,
  Calculator,
  Building,
  User,
  Phone,
  Mail,
  DollarSign,
  Calendar,
  Clock,
  MapPin,
  FileDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import localforage from 'localforage';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoiceJob {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

interface InvoiceData {
  jobName: string;
  invoiceNumber: string;
  invoiceDate: string;
  contactInfo: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
  billingSettings: {
    isBillingDaily: boolean;
    hourlyRate: number;
    dailyRate: number;
    billableDays: number;
    tripCharge: number;
    additionalCosts: number;
    additionalNotes: string;
  };
  jobEntries: Array<{
    date: string;
    dayNumber: number;
    state: string;
    comments: string;
  }>;
  hotelStays: Array<{
    hotelName: string;
    checkInDate: string;
    checkOutDate: string;
    hotelCost: number;
    hotelNotes: string;
  }>;
}

const InvoiceGenerator: React.FC = () => {
  const { user } = useAuth();
  const [currentJob, setCurrentJob] = useState('');
  const [showNewJob, setShowNewJob] = useState(false);
  const [newJobName, setNewJobName] = useState('');
  const [savedJobs, setSavedJobs] = useState<InvoiceJob[]>([]);
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    jobName: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    contactInfo: {
      name: '',
      address: '',
      phone: '',
      email: '',
    },
    billingSettings: {
      isBillingDaily: false,
      hourlyRate: 0,
      dailyRate: 350,
      billableDays: 0,
      tripCharge: 100,
      additionalCosts: 0,
      additionalNotes: '',
    },
    jobEntries: [],
    hotelStays: [],
  });

  const [showAddJobEntry, setShowAddJobEntry] = useState(false);
  const [showAddHotelStay, setShowAddHotelStay] = useState(false);
  const [newJobEntry, setNewJobEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    dayNumber: 1,
    state: '',
    comments: '',
  });
  const [newHotelStay, setNewHotelStay] = useState({
    hotelName: '',
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: new Date().toISOString().split('T')[0],
    hotelCost: 0,
    hotelNotes: '',
  });

  useEffect(() => {
    if (user) {
      loadJobs();
    }
  }, [user]);

  useEffect(() => {
    if (user && currentJob) {
      loadJobData();
    }
  }, [user, currentJob]);

  const loadJobs = async () => {
    if (!user) return;
    
    try {
      const jobs = await localforage.getItem<InvoiceJob[]>(`invoiceJobs_${user.id}`);
      if (jobs) {
        setSavedJobs(jobs);
      }
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const loadJobData = async () => {
    if (!user || !currentJob) return;
    
    try {
      const data = await localforage.getItem<InvoiceData>(`invoiceData_${user.id}_${currentJob}`);
      if (data) {
        setInvoiceData(data);
      } else {
        // Initialize with default data
        const defaultData: InvoiceData = {
          jobName: currentJob,
          invoiceNumber: `INV-${currentJob.replace(/\s+/g, '')}-${new Date().getFullYear()}`,
          invoiceDate: new Date().toISOString().split('T')[0],
          contactInfo: {
            name: '',
            address: '',
            phone: '',
            email: '',
          },
          billingSettings: {
            isBillingDaily: false,
            hourlyRate: 0,
            dailyRate: 350,
            billableDays: 0,
            tripCharge: 100,
            additionalCosts: 0,
            additionalNotes: '',
          },
          jobEntries: [],
          hotelStays: [],
        };
        setInvoiceData(defaultData);
      }
    } catch (error) {
      console.error('Error loading job data:', error);
    }
  };

  const saveJobData = async () => {
    if (!user || !currentJob) return;

    try {
      await localforage.setItem(`invoiceData_${user.id}_${currentJob}`, invoiceData);
      toast.success('Invoice data saved successfully');
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    }
  };

  const createNewJob = async () => {
    if (!newJobName.trim()) {
      toast.error('Please enter a job name');
      return;
    }

    if (savedJobs.some(job => job.name === newJobName.trim())) {
      toast.error('Job already exists');
      return;
    }

    const jobName = newJobName.trim();
    const newJob: InvoiceJob = {
      id: Date.now().toString(),
      name: jobName,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    try {
      const updatedJobs = [...savedJobs, newJob];
      await localforage.setItem(`invoiceJobs_${user?.id}`, updatedJobs);
      setSavedJobs(updatedJobs);
      setCurrentJob(jobName);
      setNewJobName('');
      setShowNewJob(false);
      
      // Initialize new job data
      const defaultData: InvoiceData = {
        jobName: jobName,
        invoiceNumber: `INV-${jobName.replace(/\s+/g, '')}-${new Date().getFullYear()}`,
        invoiceDate: new Date().toISOString().split('T')[0],
        contactInfo: {
          name: '',
          address: '',
          phone: '',
          email: '',
        },
        billingSettings: {
          isBillingDaily: false,
          hourlyRate: 0,
          dailyRate: 350,
          billableDays: 0,
          tripCharge: 100,
          additionalCosts: 0,
          additionalNotes: '',
        },
        jobEntries: [],
        hotelStays: [],
      };
      setInvoiceData(defaultData);
      
      toast.success(`New job "${jobName}" created`);
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Failed to create job');
    }
  };

  const selectJob = async (jobName: string) => {
    setCurrentJob(jobName);
    await loadJobData();
    toast.success(`Switched to job: ${jobName}`);
  };

  const deleteJob = async (jobName: string) => {
    if (!confirm(`Are you sure you want to delete the job "${jobName}" and all its data?`)) {
      return;
    }

    try {
      const updatedJobs = savedJobs.filter(job => job.name !== jobName);
      await localforage.setItem(`invoiceJobs_${user?.id}`, updatedJobs);
      setSavedJobs(updatedJobs);
      
      // Remove job data
      await localforage.removeItem(`invoiceData_${user?.id}_${jobName}`);
      
      if (currentJob === jobName) {
        setCurrentJob('');
        setInvoiceData({
          jobName: '',
          invoiceNumber: '',
          invoiceDate: new Date().toISOString().split('T')[0],
          contactInfo: { name: '', address: '', phone: '', email: '' },
          billingSettings: {
            isBillingDaily: false,
            hourlyRate: 0,
            dailyRate: 350,
            billableDays: 0,
            tripCharge: 100,
            additionalCosts: 0,
            additionalNotes: '',
          },
          jobEntries: [],
          hotelStays: [],
        });
      }
      
      toast.success(`Job "${jobName}" deleted`);
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
    }
  };

  const updateInvoiceData = (updates: Partial<InvoiceData>) => {
    setInvoiceData(prev => ({ ...prev, ...updates }));
  };

  const updateContactInfo = (updates: Partial<InvoiceData['contactInfo']>) => {
    setInvoiceData(prev => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, ...updates }
    }));
  };

  const updateBillingSettings = (updates: Partial<InvoiceData['billingSettings']>) => {
    setInvoiceData(prev => ({
      ...prev,
      billingSettings: { ...prev.billingSettings, ...updates }
    }));
  };

  const addJobEntry = () => {
    if (!newJobEntry.date) {
      toast.error('Date is required');
      return;
    }

    const entry = { ...newJobEntry };
    updateInvoiceData({
      jobEntries: [...invoiceData.jobEntries, entry]
    });
    
    setNewJobEntry({
      date: new Date().toISOString().split('T')[0],
      dayNumber: invoiceData.jobEntries.length + 1,
      state: '',
      comments: '',
    });
    setShowAddJobEntry(false);
    toast.success('Job entry added');
  };

  const removeJobEntry = (index: number) => {
    const updatedEntries = invoiceData.jobEntries.filter((_, i) => i !== index);
    updateInvoiceData({ jobEntries: updatedEntries });
    toast.success('Job entry removed');
  };

  const addHotelStay = () => {
    if (!newHotelStay.hotelName || !newHotelStay.checkInDate || !newHotelStay.checkOutDate) {
      toast.error('Hotel name, check-in date, and check-out date are required');
      return;
    }

    const stay = { ...newHotelStay };
    updateInvoiceData({
      hotelStays: [...invoiceData.hotelStays, stay]
    });
    
    setNewHotelStay({
      hotelName: '',
      checkInDate: new Date().toISOString().split('T')[0],
      checkOutDate: new Date().toISOString().split('T')[0],
      hotelCost: 0,
      hotelNotes: '',
    });
    setShowAddHotelStay(false);
    toast.success('Hotel stay added');
  };

  const removeHotelStay = (index: number) => {
    const updatedStays = invoiceData.hotelStays.filter((_, i) => i !== index);
    updateInvoiceData({ hotelStays: updatedStays });
    toast.success('Hotel stay removed');
  };

  const calculateTotals = () => {
    const totalDays = invoiceData.jobEntries.length;
    const totalHotelCosts = invoiceData.hotelStays.reduce((sum, stay) => sum + stay.hotelCost, 0);
    
    const laborCost = invoiceData.billingSettings.isBillingDaily
      ? invoiceData.billingSettings.billableDays * invoiceData.billingSettings.dailyRate
      : 0; // No hourly calculation since we removed hours
    
    const grandTotal = laborCost + 
      invoiceData.billingSettings.tripCharge + 
      totalHotelCosts + 
      invoiceData.billingSettings.additionalCosts;
    
    return {
      totalDays,
      totalHotelCosts,
      laborCost,
      grandTotal
    };
  };

  const generateInvoiceHTML = () => {
    const totals = calculateTotals();
    const { contactInfo, billingSettings } = invoiceData;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${invoiceData.jobName}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            color: #333; 
            line-height: 1.4;
            font-size: 12px;
          }
          .invoice-header { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 30px; 
            border-bottom: 2px solid #1e3a8a;
            padding-bottom: 15px;
          }
          .company-info { flex: 1; }
          .invoice-info { text-align: right; }
          .invoice-line { 
            display: flex; 
            justify-content: space-between; 
            padding: 6px 0; 
            border-bottom: 1px solid #eee; 
          }
          .invoice-total { 
            margin-top: 15px; 
            font-weight: bold; 
            font-size: 1.1em; 
            border-top: 2px solid #ddd; 
            padding-top: 10px; 
            display: flex;
            justify-content: space-between;
          }
          h1 { 
            color: #1e3a8a; 
            margin: 0 0 10px 0;
            font-size: 24px;
          }
          h2 { 
            color: #555; 
            margin-top: 25px; 
            margin-bottom: 15px;
            font-size: 16px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 15px 0; 
            font-size: 11px;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 6px; 
            text-align: left; 
          }
          th { 
            background-color: #f2f2f2; 
            font-weight: bold;
          }
          .company-info p {
            margin: 2px 0;
            font-size: 11px;
          }
          .invoice-info p {
            margin: 2px 0;
            font-size: 11px;
          }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div class="company-info">
            <h1>INVOICE</h1>
            <p>${contactInfo.name || 'Your Name'}</p>
            <p>${contactInfo.address || 'Your Address'}</p>
            <p>Phone: ${contactInfo.phone || 'Your Phone'}</p>
            <p>Email: ${contactInfo.email || 'Your Email'}</p>
          </div>
          <div class="invoice-info">
            <h2>Invoice Details</h2>
            <p><strong>Invoice #:</strong> ${invoiceData.invoiceNumber}</p>
            <p><strong>Date:</strong> ${invoiceData.invoiceDate}</p>
            <p><strong>Job/Property:</strong> ${invoiceData.jobName}</p>
          </div>
        </div>
        
        ${invoiceData.jobEntries.length > 0 ? `
        <h2>Job Log Entries</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Day #</th>
              <th>State</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            ${invoiceData.jobEntries.map(entry => {
              const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: '2-digit'
              });
              return `
                <tr>
                  <td>${formattedDate}</td>
                  <td>${entry.dayNumber}</td>
                  <td>${entry.state}</td>
                  <td>${entry.comments || ''}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
        ` : ''}
        
        <h2>Invoice Summary</h2>
        <div class="invoice-line">
          <div><strong>Billing Type:</strong></div>
          <div>${billingSettings.isBillingDaily ? 'Daily' : 'Hourly'}</div>
        </div>
        
        ${billingSettings.isBillingDaily ? `
        <div class="invoice-line">
          <div><strong>Daily Rate:</strong></div>
          <div>$${billingSettings.dailyRate.toFixed(2)}</div>
        </div>
        <div class="invoice-line">
          <div><strong>Billable Days:</strong></div>
          <div>${billingSettings.billableDays}</div>
        </div>
        ` : `
        <div class="invoice-line">
          <div><strong>Hourly Rate:</strong></div>
          <div>$${billingSettings.hourlyRate.toFixed(2)}</div>
        </div>
        `}
        
        <div class="invoice-line">
          <div><strong>Labor Cost:</strong></div>
          <div>$${totals.laborCost.toFixed(2)}</div>
        </div>
        
        <div class="invoice-line">
          <div><strong>Trip/Gas Charge:</strong></div>
          <div>$${billingSettings.tripCharge.toFixed(2)}</div>
        </div>
        
        ${totals.totalHotelCosts > 0 ? `
        <div class="invoice-line">
          <div><strong>Hotel Costs (${invoiceData.hotelStays.length} stays):</strong></div>
          <div>$${totals.totalHotelCosts.toFixed(2)}</div>
        </div>
        ` : ''}
        
        ${billingSettings.additionalCosts > 0 ? `
        <div class="invoice-line">
          <div><strong>Additional Costs:</strong></div>
          <div>$${billingSettings.additionalCosts.toFixed(2)}</div>
        </div>
        ` : ''}
        
        <div class="invoice-total">
          <div><strong>GRAND TOTAL:</strong></div>
          <div><strong>$${totals.grandTotal.toFixed(2)}</strong></div>
        </div>
        
        ${billingSettings.additionalNotes ? `
        <div style="margin-top: 20px;">
          <strong>Additional Notes:</strong>
          <p>${billingSettings.additionalNotes}</p>
        </div>
        ` : ''}
        
        <div style="margin-top: 60px; text-align: center; color: #777;">
          <p>Generated by Field-Tech Pro Suite</p>
        </div>
      </body>
      </html>
    `;
  };

  const exportInvoiceAsPDF = async () => {
    if (!currentJob) {
      toast.error('No job selected');
      return;
    }

    try {
      // Create a temporary div with the invoice content
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = generateInvoiceHTML();
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '-9999px';
      tempDiv.style.width = '210mm'; // A4 width
      tempDiv.style.padding = '20mm';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      document.body.appendChild(tempDiv);

      // Convert to canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save the PDF
      pdf.save(`Invoice_${currentJob.replace(/\s+/g, '_')}.pdf`);

      // Clean up
      document.body.removeChild(tempDiv);
      
      toast.success('Invoice exported as PDF successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to export PDF');
    }
  };

  const exportInvoiceAsHTML = () => {
    if (!currentJob) {
      toast.error('No job selected');
      return;
    }

    const invoiceHTML = generateInvoiceHTML();
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${currentJob.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('Invoice exported as HTML successfully');
  };

  const copyInvoiceToClipboard = () => {
    const invoiceHTML = generateInvoiceHTML();
    
    // Create temporary element for HTML copy
    const tempElement = document.createElement('div');
    tempElement.innerHTML = invoiceHTML;
    document.body.appendChild(tempElement);
    
    // Select the content
    const range = document.createRange();
    range.selectNodeContents(tempElement);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    
    // Copy to clipboard
    document.execCommand('copy');
    
    // Clean up
    selection?.removeAllRanges();
    document.body.removeChild(tempElement);
    
    toast.success('Invoice copied to clipboard!');
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Invoice Generator</h1>
          <p className="text-secondary-600 mt-1">Professional Invoice Creation & Management</p>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={saveJobData}
            className="btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Data
          </button>
          <button
            onClick={copyInvoiceToClipboard}
            className="btn-secondary flex items-center"
          >
            <FileText className="h-4 w-4 mr-2" />
            Copy Invoice
          </button>
          <button
            onClick={exportInvoiceAsPDF}
            className="btn-secondary flex items-center"
          >
            <FileDown className="h-4 w-4 mr-2" />
            Export PDF
          </button>
          <button
            onClick={exportInvoiceAsHTML}
            className="btn-secondary flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Export HTML
          </button>
        </div>
      </div>

      {/* Job Management */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Current Job</label>
              <select
                value={currentJob}
                onChange={(e) => selectJob(e.target.value)}
                className="input-field min-w-[200px]"
              >
                <option value="">Select Job</option>
                {savedJobs.map((job) => (
                  <option key={job.id} value={job.name}>
                    {job.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setShowNewJob(true)}
                className="btn-primary flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Job
              </button>
            </div>
          </div>
          {currentJob && (
            <div className="mt-4 sm:mt-0">
              <span className="text-sm text-secondary-600">
                Working on: <span className="font-medium text-primary-600">{currentJob}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {currentJob && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice Information */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4">Invoice Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => updateInvoiceData({ invoiceNumber: e.target.value })}
                    className="input-field"
                    placeholder="Enter invoice number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Invoice Date</label>
                  <input
                    type="date"
                    value={invoiceData.invoiceDate}
                    onChange={(e) => updateInvoiceData({ invoiceDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={invoiceData.contactInfo.name}
                    onChange={(e) => updateContactInfo({ name: e.target.value })}
                    className="input-field"
                    placeholder="Your name or company name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={invoiceData.contactInfo.phone}
                    onChange={(e) => updateContactInfo({ phone: e.target.value })}
                    className="input-field"
                    placeholder="Your phone number"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Address</label>
                  <textarea
                    value={invoiceData.contactInfo.address}
                    onChange={(e) => updateContactInfo({ address: e.target.value })}
                    className="input-field h-20 resize-none"
                    placeholder="Your address"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={invoiceData.contactInfo.email}
                    onChange={(e) => updateContactInfo({ email: e.target.value })}
                    className="input-field"
                    placeholder="Your email address"
                  />
                </div>
              </div>
            </div>

            {/* Billing Settings */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4 flex items-center">
                <Calculator className="h-5 w-5 mr-2" />
                Billing Settings
              </h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <label className="block text-sm font-medium text-secondary-700">Billing Type:</label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="billingType"
                      checked={!invoiceData.billingSettings.isBillingDaily}
                      onChange={() => updateBillingSettings({ isBillingDaily: false })}
                      className="mr-2"
                    />
                    Hourly
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="billingType"
                      checked={invoiceData.billingSettings.isBillingDaily}
                      onChange={() => updateBillingSettings({ isBillingDaily: true })}
                      className="mr-2"
                    />
                    Daily
                  </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {invoiceData.billingSettings.isBillingDaily ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Daily Rate ($)</label>
                        <input
                          type="number"
                          value={invoiceData.billingSettings.dailyRate}
                          onChange={(e) => updateBillingSettings({ dailyRate: parseFloat(e.target.value) || 0 })}
                          className="input-field"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-1">Billable Days</label>
                        <input
                          type="number"
                          value={invoiceData.billingSettings.billableDays}
                          onChange={(e) => updateBillingSettings({ billableDays: parseInt(e.target.value) || 0 })}
                          className="input-field"
                          min="0"
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-1">Hourly Rate ($)</label>
                      <input
                        type="number"
                        value={invoiceData.billingSettings.hourlyRate}
                        onChange={(e) => updateBillingSettings({ hourlyRate: parseFloat(e.target.value) || 0 })}
                        className="input-field"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Trip/Gas Charge ($)</label>
                    <input
                      type="number"
                      value={invoiceData.billingSettings.tripCharge}
                      onChange={(e) => updateBillingSettings({ tripCharge: parseFloat(e.target.value) || 0 })}
                      className="input-field"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Additional Costs ($)</label>
                    <input
                      type="number"
                      value={invoiceData.billingSettings.additionalCosts}
                      onChange={(e) => updateBillingSettings({ additionalCosts: parseFloat(e.target.value) || 0 })}
                      className="input-field"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Additional Notes</label>
                  <textarea
                    value={invoiceData.billingSettings.additionalNotes}
                    onChange={(e) => updateBillingSettings({ additionalNotes: e.target.value })}
                    className="input-field h-20 resize-none"
                    placeholder="Additional notes for the invoice"
                  />
                </div>
              </div>
            </div>

            {/* Job Entries */}
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-secondary-900 flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Job Log Entries
                </h2>
                <button
                  onClick={() => setShowAddJobEntry(true)}
                  className="btn-primary text-sm flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Entry
                </button>
              </div>
              <div className="space-y-3">
                {invoiceData.jobEntries.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-secondary-50 rounded-lg">
                    <div className="flex-1 grid grid-cols-4 gap-2 text-sm">
                      <div><strong>Date:</strong> {entry.date}</div>
                      <div><strong>Day:</strong> {entry.dayNumber}</div>
                      <div><strong>State:</strong> {entry.state}</div>
                      <div><strong>Comments:</strong> {entry.comments}</div>
                    </div>
                    <button
                      onClick={() => removeJobEntry(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {invoiceData.jobEntries.length === 0 && (
                  <p className="text-secondary-500 text-sm italic">No job entries added yet</p>
                )}
              </div>
            </div>

            {/* Hotel Stays */}
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-secondary-900 flex items-center">
                  <Building className="h-5 w-5 mr-2" />
                  Hotel Stays
                </h2>
                <button
                  onClick={() => setShowAddHotelStay(true)}
                  className="btn-primary text-sm flex items-center"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Stay
                </button>
              </div>
              <div className="space-y-3">
                {invoiceData.hotelStays.map((stay, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-secondary-50 rounded-lg">
                    <div className="flex-1 grid grid-cols-5 gap-2 text-sm">
                      <div><strong>Hotel:</strong> {stay.hotelName}</div>
                      <div><strong>Check-in:</strong> {stay.checkInDate}</div>
                      <div><strong>Check-out:</strong> {stay.checkOutDate}</div>
                      <div><strong>Cost:</strong> ${stay.hotelCost.toFixed(2)}</div>
                      <div><strong>Notes:</strong> {stay.hotelNotes}</div>
                    </div>
                    <button
                      onClick={() => removeHotelStay(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {invoiceData.hotelStays.length === 0 && (
                  <p className="text-secondary-500 text-sm italic">No hotel stays added yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Invoice Preview */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4">Invoice Preview</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Billing Type:</span>
                  <span className="font-medium">{invoiceData.billingSettings.isBillingDaily ? 'Daily' : 'Hourly'}</span>
                </div>
                {invoiceData.billingSettings.isBillingDaily ? (
                  <>
                    <div className="flex justify-between">
                      <span>Daily Rate:</span>
                      <span className="font-medium">${invoiceData.billingSettings.dailyRate.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Billable Days:</span>
                      <span className="font-medium">{invoiceData.billingSettings.billableDays}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <span>Hourly Rate:</span>
                    <span className="font-medium">${invoiceData.billingSettings.hourlyRate.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Labor Cost:</span>
                  <span className="font-medium">${totals.laborCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Trip/Gas Charge:</span>
                  <span className="font-medium">${invoiceData.billingSettings.tripCharge.toFixed(2)}</span>
                </div>
                {totals.totalHotelCosts > 0 && (
                  <div className="flex justify-between">
                    <span>Hotel Costs:</span>
                    <span className="font-medium">${totals.totalHotelCosts.toFixed(2)}</span>
                  </div>
                )}
                {invoiceData.billingSettings.additionalCosts > 0 && (
                  <div className="flex justify-between">
                    <span>Additional Costs:</span>
                    <span className="font-medium">${invoiceData.billingSettings.additionalCosts.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>GRAND TOTAL:</span>
                  <span className="text-primary-600">${totals.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Job Summary */}
            <div className="card">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4">Job Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Total Days:</span>
                  <span className="font-medium">{totals.totalDays}</span>
                </div>
                <div className="flex justify-between">
                  <span>Hotel Stays:</span>
                  <span className="font-medium">{invoiceData.hotelStays.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Hotel Costs:</span>
                  <span className="font-medium">${totals.totalHotelCosts.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Job Modal */}
      {showNewJob && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Create New Job</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Job Name</label>
                <input
                  type="text"
                  value={newJobName}
                  onChange={(e) => setNewJobName(e.target.value)}
                  className="input-field"
                  placeholder="Enter job name"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowNewJob(false);
                  setNewJobName('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={createNewJob}
                className="btn-primary"
              >
                Create Job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Job Entry Modal */}
      {showAddJobEntry && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Job Entry</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Date</label>
                <input
                  type="date"
                  value={newJobEntry.date}
                  onChange={(e) => setNewJobEntry(prev => ({ ...prev, date: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Day Number</label>
                <input
                  type="number"
                  value={newJobEntry.dayNumber}
                  onChange={(e) => setNewJobEntry(prev => ({ ...prev, dayNumber: parseInt(e.target.value) || 1 }))}
                  className="input-field"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">State</label>
                <input
                  type="text"
                  value={newJobEntry.state}
                  onChange={(e) => setNewJobEntry(prev => ({ ...prev, state: e.target.value }))}
                  className="input-field"
                  placeholder="Enter state"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Comments</label>
                <textarea
                  value={newJobEntry.comments}
                  onChange={(e) => setNewJobEntry(prev => ({ ...prev, comments: e.target.value }))}
                  className="input-field h-20 resize-none"
                  placeholder="Enter comments"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddJobEntry(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addJobEntry}
                className="btn-primary"
              >
                Add Entry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Hotel Stay Modal */}
      {showAddHotelStay && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Add Hotel Stay</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Hotel Name</label>
                <input
                  type="text"
                  value={newHotelStay.hotelName}
                  onChange={(e) => setNewHotelStay(prev => ({ ...prev, hotelName: e.target.value }))}
                  className="input-field"
                  placeholder="Enter hotel name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Check-in Date</label>
                <input
                  type="date"
                  value={newHotelStay.checkInDate}
                  onChange={(e) => setNewHotelStay(prev => ({ ...prev, checkInDate: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Check-out Date</label>
                <input
                  type="date"
                  value={newHotelStay.checkOutDate}
                  onChange={(e) => setNewHotelStay(prev => ({ ...prev, checkOutDate: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Cost ($)</label>
                <input
                  type="number"
                  value={newHotelStay.hotelCost}
                  onChange={(e) => setNewHotelStay(prev => ({ ...prev, hotelCost: parseFloat(e.target.value) || 0 }))}
                  className="input-field"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Notes</label>
                <textarea
                  value={newHotelStay.hotelNotes}
                  onChange={(e) => setNewHotelStay(prev => ({ ...prev, hotelNotes: e.target.value }))}
                  className="input-field h-20 resize-none"
                  placeholder="Enter notes"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddHotelStay(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addHotelStay}
                className="btn-primary"
              >
                Add Stay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceGenerator;
