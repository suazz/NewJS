import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dataService, PDFTemplate, PDFField } from '../services/DataService';
import { Copy, Check, Save, FileText, RefreshCw, Plus, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import localforage from 'localforage';

const PDFTemplates: React.FC = () => {
  const { user } = useAuth();
  const [fieldData, setFieldData] = useState<Record<string, string>>({
    property_address: '',
    installation_date: '',
    technician_name: '',
    client_name: '',
    installer_name: '',
    installer_company: '',
    client_contact: '',
    client_phone: '',
    client_email: '',
    project_manager: '',
    system_model: '',
    serial_number: '',
    firmware_version: '',
    ip_address: '',
    hostname: '',
    mac_address: '',
    wifi_ssid: '',
    wifi_password: '',
    admin_username: '',
    admin_password: '',
    location_notes: '',
    installation_notes: '',
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [savedData, setSavedData] = useState<Record<string, string>>({});
  const [selectedPDFs, setSelectedPDFs] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<Array<{id: string, key: string, label: string, type: string}>>([]);
  const [standardFields, setStandardFields] = useState<Array<{id: string, key: string, label: string, type: string}>>([]);
  const [showAddField, setShowAddField] = useState(false);
  const [newField, setNewField] = useState({key: '', label: '', type: 'text'});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [addingFieldType, setAddingFieldType] = useState<'standard' | 'custom'>('custom');

  useEffect(() => {
    if (user) {
      loadSavedData();
    }
  }, [user]);

  const loadSavedData = async () => {
    if (!user) return;
    
    try {
      const saved = await localforage.getItem<Record<string, string>>(`pdfData_${user.id}`);
      if (saved) {
        setFieldData(prev => ({ ...prev, ...saved }));
        setSavedData(saved);
      }

      const custom = await localforage.getItem<Array<{id: string, key: string, label: string, type: string}>>(`customFields_${user.id}`);
      if (custom) {
        setCustomFields(custom);
      }

      const standard = await localforage.getItem<Array<{id: string, key: string, label: string, type: string}>>(`standardFields_${user.id}`);
      if (standard) {
        setStandardFields(standard);
      } else {
        // Initialize with default standard fields if none exist
        const defaultStandardFields = Object.entries(fieldLabels).map(([key, label]) => ({
          id: key,
          key,
          label,
          type: key.includes('notes') ? 'textarea' : 
                key.includes('password') ? 'password' : 
                key.includes('email') ? 'email' : 
                key.includes('date') ? 'date' : 
                key.includes('phone') ? 'tel' : 'text'
        }));
        setStandardFields(defaultStandardFields);
      }

      const pdfs = await localforage.getItem<string[]>(`selectedPDFs_${user.id}`);
      if (pdfs) {
        setSelectedPDFs(pdfs);
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
  };

  const handleSaveData = async () => {
    if (!user) return;

    try {
      await localforage.setItem(`pdfData_${user.id}`, fieldData);
      await localforage.setItem(`customFields_${user.id}`, customFields);
      await localforage.setItem(`standardFields_${user.id}`, standardFields);
      await localforage.setItem(`selectedPDFs_${user.id}`, selectedPDFs);
      setSavedData(fieldData);
      toast.success('Data saved successfully');
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    }
  };

  const handleCopyToClipboard = async (value: string, fieldKey: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all data?')) {
      const clearedData = Object.keys(fieldData).reduce((acc, key) => {
        acc[key] = '';
        return acc;
      }, {} as Record<string, string>);
      setFieldData(clearedData);
      toast.success('All data cleared');
    }
  };

  const handleAddCustomField = () => {
    if (!newField.key.trim() || !newField.label.trim()) {
      toast.error('Please enter both field key and label');
      return;
    }

    if (standardFields.some(f => f.key === newField.key) || customFields.some(f => f.key === newField.key)) {
      toast.error('Field key already exists');
      return;
    }

    const field = {
      id: Date.now().toString(),
      key: newField.key,
      label: newField.label,
      type: newField.type
    };

    setCustomFields(prev => [...prev, field]);
    setFieldData(prev => ({ ...prev, [newField.key]: '' }));
    setNewField({key: '', label: '', type: 'text'});
    setShowAddField(false);
    toast.success('Custom field added');
  };

  const handleAddStandardField = () => {
    if (!newField.key.trim() || !newField.label.trim()) {
      toast.error('Please enter both field key and label');
      return;
    }

    if (standardFields.some(f => f.key === newField.key) || customFields.some(f => f.key === newField.key)) {
      toast.error('Field key already exists');
      return;
    }

    const field = {
      id: Date.now().toString(),
      key: newField.key,
      label: newField.label,
      type: newField.type
    };

    setStandardFields(prev => [...prev, field]);
    setFieldData(prev => ({ ...prev, [newField.key]: '' }));
    setNewField({key: '', label: '', type: 'text'});
    setShowAddField(false);
    toast.success('Standard field added');
  };

  const handleRemoveCustomField = (fieldId: string) => {
    const field = customFields.find(f => f.id === fieldId);
    if (field) {
      setCustomFields(prev => prev.filter(f => f.id !== fieldId));
      setFieldData(prev => {
        const newData = { ...prev };
        delete newData[field.key];
        return newData;
      });
      toast.success('Custom field removed');
    }
  };

  const handleRemoveStandardField = (fieldId: string) => {
    const field = standardFields.find(f => f.id === fieldId);
    if (field) {
      setStandardFields(prev => prev.filter(f => f.id !== fieldId));
      setFieldData(prev => {
        const newData = { ...prev };
        delete newData[field.key];
        return newData;
      });
      toast.success('Standard field removed');
    }
  };

  const handleTogglePDF = (pdfName: string) => {
    setSelectedPDFs(prev => 
      prev.includes(pdfName) 
        ? prev.filter(name => name !== pdfName)
        : [...prev, pdfName]
    );
  };

  const handleOpenPDF = (pdfName: string) => {
    // Open PDF from the PDFS folder
    const pdfPath = `./PDFS/${pdfName}`;
    window.open(pdfPath, '_blank');
    toast.success(`Opening ${pdfName} from PDFS folder`);
  };

  const togglePasswordVisibility = (fieldKey: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [fieldKey]: !prev[fieldKey]
    }));
  };

  const fieldLabels: Record<string, string> = {
    property_address: 'Property Address',
    installation_date: 'Installation Date',
    technician_name: 'Technician Name',
    client_name: 'Client Name',
    installer_name: 'Installer Name',
    installer_company: 'Installer Company',
    client_contact: 'Client Contact',
    client_phone: 'Client Phone',
    client_email: 'Client Email',
    project_manager: 'Project Manager',
    system_model: 'System Model',
    serial_number: 'Serial Number',
    firmware_version: 'Firmware Version',
    ip_address: 'IP Address',
    hostname: 'Hostname',
    mac_address: 'MAC Address',
    wifi_ssid: 'WiFi SSID',
    wifi_password: 'WiFi Password',
    admin_username: 'Admin Username',
    admin_password: 'Admin Password',
    location_notes: 'Location Notes',
    installation_notes: 'Installation Notes',
  };

  const availablePDFs = [
    '1 - PDF Digital Signoff - Android Guide 240501.pdf',
    '1 - PDF Digital Signoff - Apple Guide 240501.pdf',
    '1 - Vingcard Sign off List Matrix - 240501.pdf',
    'Acceptance of Product Installation Signoff - 240501.pdf',
    'Additional Notes Signoff - 240501.pdf',
    'BLE Installation Hilton Signoff - 240501.pdf',
    'BLE Installation Marriott Signoff - 240501.pdf',
    'BLE Installation Universal Signoff - 240501.pdf',
    'Elevator Controller Completion Signoff - 240501.pdf',
    'Elevator Controller Wiring Signoff - 240501.pdf',
    'ElSafe Commissioning Completion - 240501.pdf',
    'ElSafe System Completion and Training Signoff - 240501 Rev 2.pdf',
    'Intergration Reader Wiring Signoff - 240501.pdf',
    'Inventory Beginning, Shipment Signoff - 240501.pdf',
    'Inventory Ending, RMA, Spares Signoff - 240501.pdf',
    'Lock Hardware Access Control Installation Signoff - 240501.pdf',
    'Lock Site Survey Signoff - 240501.pdf',
    'Onsite Lock Survey Previsit Signoff - 240501.pdf',
    'Onsite Service General Activities Signoff - 240501.pdf',
    'Onsite System Healthcheck Signoff - 240501.pdf',
    'Progressive Lock Hardware Installation Signoff - 240501.pdf',
    'Remote Controller Wiring Signoff - 240501.pdf',
    'RF Commissioning Visionline Signoff - 240501.pdf',
    'RF Online Setup and Training Completion Visionline Signoff -240501.pdf',
    'RF Zigbee Onsite Survey - 240501.pdf',
    'RF Zigbee Onsite Survey Measurement Chart - 240501.pdf',
    'Self-Installation Certification - 240501.pdf',
    'Training ASSA Mobile Access Attendees - 240501.pdf',
    'Training RF Online Attendees - 240501.pdf',
    'Training SST Administrator Attendees - 240501.pdf',
    'Training SST Elsafe Attendees - 240501.pdf',
    'Training SST Engineering Attendees - 240501.pdf',
    'Training SST Front Desk Attendees - 240501.pdf',
    'Training SST IT Attendees - 240501.pdf',
    'Training SST Security Attendees - 240501.pdf',
    'Vendor Early Payment Request Form - 240501.pdf',
    'Visionline System Setup and Training Completion Signoff - 240501 - Rev 3.pdf',
    'Vostio Location Solutions Sign Off Packet 240501.pdf',
    'Vostio System Setup and Training Completion Signoff - 240501 - Rev 3.pdf',
    'Vostio System Setup and Training Completion Signoff - 240501.pdf',
    'Work Stoppage Authorization Form - 240501.pdf',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">PDF Data Clipboard</h1>
          <p className="text-secondary-600 mt-1">Store and copy data for manual PDF filling</p>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={handleSaveData}
            className="btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Data
          </button>
          <button
            onClick={handleClearAll}
            className="btn-secondary flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Clear All
          </button>
        </div>
      </div>

      {/* PDF Selection */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-secondary-900">Select PDF Templates</h2>
          <span className="text-sm text-secondary-600">{selectedPDFs.length} selected</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto border border-secondary-200 rounded-lg p-4">
          {availablePDFs.map((pdfName) => (
            <div key={pdfName} className="flex items-center space-x-2 p-2 hover:bg-secondary-50 rounded">
              <input
                type="checkbox"
                checked={selectedPDFs.includes(pdfName)}
                onChange={() => handleTogglePDF(pdfName)}
                className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
              />
              <FileText className="h-4 w-4 text-secondary-400 flex-shrink-0" />
              <span className="text-sm text-secondary-700 truncate flex-1" title={pdfName}>
                {pdfName}
              </span>
              <button
                onClick={() => handleOpenPDF(pdfName)}
                className="text-primary-600 hover:text-primary-700 p-1"
                title="Open PDF"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">How to use:</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Select the PDFs you want to work with from the list above</li>
          <li>Fill in the data fields below with your common information</li>
          <li>Add custom fields if needed using the "Add Custom Field" button</li>
          <li>Click "Save Data" to store your information</li>
          <li>Click the "Open" button next to any PDF to open it in your PDF viewer</li>
          <li>Click the copy button next to any field to copy the data</li>
          <li>Paste the data into the PDF form fields</li>
        </ol>
      </div>

      {/* Data Fields */}
      <div className="space-y-6">
        {/* Standard Fields */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Standard Fields</h2>
            <button
              onClick={() => {
                setAddingFieldType('standard');
                setShowAddField(true);
              }}
              className="btn-primary text-sm flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Standard Field
            </button>
          </div>
          
          {standardFields.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {standardFields.map((field) => (
                <div key={field.id} className="card">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-secondary-700">
                      {field.label}
                    </label>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyToClipboard(fieldData[field.key], field.key)}
                        disabled={!fieldData[field.key]}
                        className="text-secondary-400 hover:text-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy to clipboard"
                      >
                        {copiedField === field.key ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleRemoveStandardField(field.id)}
                        className="text-red-400 hover:text-red-600"
                        title="Remove field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {field.type === 'textarea' ? (
                    <textarea
                      value={fieldData[field.key] || ''}
                      onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full h-20 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  ) : field.type === 'password' ? (
                    <div className="relative">
                      <input
                        type={showPasswords[field.key] ? 'text' : 'password'}
                        value={fieldData[field.key] || ''}
                        onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                        className="input-field pr-10"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(field.key)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                      >
                        {showPasswords[field.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  ) : (
                    <input
                      type={field.type}
                      value={fieldData[field.key] || ''}
                      onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="input-field"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-secondary-500">
              <FileText className="mx-auto h-12 w-12 text-secondary-300 mb-2" />
              <p>No standard fields added yet. Click "Add Standard Field" to create your own fields.</p>
            </div>
          )}
        </div>

        {/* Custom Fields */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Custom Fields</h2>
            <button
              onClick={() => {
                setAddingFieldType('custom');
                setShowAddField(true);
              }}
              className="btn-primary text-sm flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Custom Field
            </button>
          </div>
          
          {customFields.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {customFields.map((field) => (
                <div key={field.id} className="card">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-secondary-700">
                      {field.label}
                    </label>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyToClipboard(fieldData[field.key], field.key)}
                        disabled={!fieldData[field.key]}
                        className="text-secondary-400 hover:text-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy to clipboard"
                      >
                        {copiedField === field.key ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleRemoveCustomField(field.id)}
                        className="text-red-400 hover:text-red-600"
                        title="Remove field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {field.type === 'textarea' ? (
                    <textarea
                      value={fieldData[field.key] || ''}
                      onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full h-20 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  ) : field.type === 'password' ? (
                    <div className="relative">
                      <input
                        type={showPasswords[field.key] ? 'text' : 'password'}
                        value={fieldData[field.key] || ''}
                        onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                        className="input-field pr-10"
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(field.key)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                      >
                        {showPasswords[field.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  ) : (
                    <input
                      type={field.type}
                      value={fieldData[field.key] || ''}
                      onChange={(e) => setFieldData(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="input-field"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-secondary-500">
              <FileText className="mx-auto h-12 w-12 text-secondary-300 mb-2" />
              <p>No custom fields added yet. Click "Add Custom Field" to create your own fields.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Field Modal */}
      {showAddField && (
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              Add {addingFieldType === 'standard' ? 'Standard' : 'Custom'} Field
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Field Key (unique identifier)
                </label>
                <input
                  type="text"
                  value={newField.key}
                  onChange={(e) => setNewField(prev => ({ ...prev, key: e.target.value }))}
                  className="input-field"
                  placeholder="e.g., custom_field_1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Field Label (display name)
                </label>
                <input
                  type="text"
                  value={newField.label}
                  onChange={(e) => setNewField(prev => ({ ...prev, label: e.target.value }))}
                  className="input-field"
                  placeholder="e.g., Custom Field Name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Field Type
                </label>
                <select
                  value={newField.type}
                  onChange={(e) => setNewField(prev => ({ ...prev, type: e.target.value }))}
                  className="input-field"
                >
                  <option value="text">Text</option>
                  <option value="email">Email</option>
                  <option value="tel">Phone</option>
                  <option value="date">Date</option>
                  <option value="number">Number</option>
                  <option value="password">Password</option>
                  <option value="textarea">Text Area</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddField(false);
                  setNewField({key: '', label: '', type: 'text'});
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addingFieldType === 'standard' ? handleAddStandardField : handleAddCustomField}
                className="btn-primary"
              >
                Add {addingFieldType === 'standard' ? 'Standard' : 'Custom'} Field
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PDFTemplates;
