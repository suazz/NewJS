import { v4 as uuidv4 } from 'uuid';
import apiService from './ApiService';
import localforage from 'localforage';

export interface Job {
  id: string;
  name: string;
  clientName?: string;
  notes: string;
  structuredNotes: StructuredNotes;
  files: JobFile[];
  createdAt: Date;
  updatedAt: Date;
}

export interface StructuredNotes {
  passwords: PasswordEntry[];
  userLogins: UserLogin[];
  networkInfo: NetworkInfo[];
  systemInfo: SystemInfo[];
  customFields: CustomField[];
}

export interface PasswordEntry {
  id: string;
  service: string;
  username: string;
  password: string;
  notes?: string;
}

export interface UserLogin {
  id: string;
  system: string;
  username: string;
  role?: string;
  accessLevel?: string;
  notes?: string;
}

export interface NetworkInfo {
  id: string;
  device: string;
  ipAddress: string;
  hostname: string;
  macAddress?: string;
  subnet?: string;
  gateway?: string;
  dns?: string[];
  notes?: string;
}

export interface SystemInfo {
  id: string;
  system: string;
  model?: string;
  serialNumber?: string;
  version?: string;
  location?: string;
  notes?: string;
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'number' | 'date' | 'url' | 'email';
}

export interface JobFile {
  id: string;
  name: string;
  type: string;
  size: number;
  data: ArrayBuffer;
  uploadedAt: Date;
}

export interface PDFTemplate {
  id: string;
  name: string;
  originalPdf: ArrayBuffer;
  fields: PDFField[];
  createdAt: Date;
}

export interface PDFField {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
  type: 'text' | 'number' | 'date';
}

export interface SetupGuide {
  id: string;
  title: string;
  steps: GuideStep[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GuideStep {
  id: string;
  number: number;
  title: string;
  description: string;
  attachments: string[]; // File IDs from job files
}

class DataService {
  private getStorageKey(userId: string, type: string): string {
    return `${userId}_${type}`;
  }

  // Job Management
  async getJobs(userId: string | number): Promise<Job[]> {
    try {
      const numericUserId = typeof userId === 'string' ? parseInt(userId) : userId;
      console.log('🔍 DataService: Fetching jobs for user ID:', numericUserId);
      
      const response = await apiService.getJobs(numericUserId);
      console.log('✅ DataService: Got API response:', response);
      
      // Map API response (which uses 'title') to frontend Job interface (which uses 'name')
      const jobs = (response.jobs || []).map((apiJob: any) => ({
        id: apiJob.id,
        name: apiJob.title || apiJob.name || '', // Support both title and name
        clientName: apiJob.client_name || apiJob.clientName,
        notes: apiJob.description || '',
        structuredNotes: {
          passwords: [],
          userLogins: [],
          networkInfo: [],
          systemInfo: [],
          customFields: [],
        },
        files: [],
        createdAt: new Date(apiJob.created_at),
        updatedAt: new Date(apiJob.updated_at),
      }));
      
      console.log(`✅ DataService: Mapped ${jobs.length} jobs`);
      return jobs;
    } catch (error) {
      console.error('❌ Error getting jobs:', error);
      // Re-throw the error so Dashboard can show it to the user
      throw error;
    }
  }

  async saveJob(userId: string | number, job: Job): Promise<void> {
    try {
      const numericUserId = typeof userId === 'string' ? parseInt(userId) : userId;
      const jobData = {
        ...job,
        user_id: numericUserId,
        title: job.name,
        description: job.notes || '',
        clientName: job.clientName,
        notes: job.notes,
        structuredNotes: job.structuredNotes
      };
      
      await apiService.updateJob(jobData);
    } catch (error) {
      console.error('Error saving job:', error);
      throw error;
    }
  }

  async deleteJob(userId: string | number, jobId: string): Promise<void> {
    try {
      const numericUserId = typeof userId === 'string' ? parseInt(userId) : userId;
      await apiService.deleteJob(jobId, numericUserId);
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  }

  async createJob(userId: string | number, name: string, clientName?: string): Promise<Job> {
    const numericUserId = typeof userId === 'string' ? parseInt(userId) : userId;
    const jobId = uuidv4();
    
    console.log('➕ DataService: Creating job:', { jobId, userId: numericUserId, name, clientName });
    
    const job: Job = {
      id: jobId,
      name,
      clientName,
      notes: '',
      structuredNotes: {
        passwords: [],
        userLogins: [],
        networkInfo: [],
        systemInfo: [],
        customFields: [],
      },
      files: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create job via API
    const response = await apiService.createJob({
      id: jobId,
      user_id: numericUserId,
      title: name,
      description: '',
      clientName: clientName || ''
    });
    
    console.log('✅ DataService: Job created successfully:', response);

    return job;
  }

  // File Management
  async addFileToJob(userId: string | number, jobId: string, file: File): Promise<JobFile> {
    try {
      const jobs = await this.getJobs(userId);
      const job = jobs.find(j => j.id === jobId);
      
      if (!job) {
        throw new Error('Job not found');
      }

      const jobFile: JobFile = {
        id: uuidv4(),
        name: file.name,
        type: file.type,
        size: file.size,
        data: await file.arrayBuffer(),
        uploadedAt: new Date(),
      };

      job.files.push(jobFile);
      job.updatedAt = new Date();
      
      await this.saveJob(userId, job);
      return jobFile;
    } catch (error) {
      console.error('Error adding file to job:', error);
      throw error;
    }
  }

  async removeFileFromJob(userId: string | number, jobId: string, fileId: string): Promise<void> {
    try {
      const jobs = await this.getJobs(userId);
      const job = jobs.find(j => j.id === jobId);
      
      if (!job) {
        throw new Error('Job not found');
      }

      job.files = job.files.filter(f => f.id !== fileId);
      job.updatedAt = new Date();
      
      await this.saveJob(userId, job);
    } catch (error) {
      console.error('Error removing file from job:', error);
      throw error;
    }
  }

  // PDF Template Management
  async getPDFTemplates(userId: string): Promise<PDFTemplate[]> {
    try {
      const templates = await localforage.getItem<PDFTemplate[]>(this.getStorageKey(userId, 'pdfTemplates'));
      return templates || [];
    } catch (error) {
      console.error('Error getting PDF templates:', error);
      return [];
    }
  }

  async savePDFTemplate(userId: string, template: PDFTemplate): Promise<void> {
    try {
      const templates = await this.getPDFTemplates(userId);
      const existingIndex = templates.findIndex(t => t.id === template.id);
      
      if (existingIndex >= 0) {
        templates[existingIndex] = template;
      } else {
        templates.push(template);
      }
      
      await localforage.setItem(this.getStorageKey(userId, 'pdfTemplates'), templates);
    } catch (error) {
      console.error('Error saving PDF template:', error);
      throw error;
    }
  }

  async deletePDFTemplate(userId: string, templateId: string): Promise<void> {
    try {
      const templates = await this.getPDFTemplates(userId);
      const filteredTemplates = templates.filter(t => t.id !== templateId);
      await localforage.setItem(this.getStorageKey(userId, 'pdfTemplates'), filteredTemplates);
    } catch (error) {
      console.error('Error deleting PDF template:', error);
      throw error;
    }
  }

  // Setup Guide Management
  async getSetupGuides(userId: string): Promise<SetupGuide[]> {
    try {
      const guides = await localforage.getItem<SetupGuide[]>(this.getStorageKey(userId, 'setupGuides'));
      return guides || [];
    } catch (error) {
      console.error('Error getting setup guides:', error);
      return [];
    }
  }

  async saveSetupGuide(userId: string, guide: SetupGuide): Promise<void> {
    try {
      const guides = await this.getSetupGuides(userId);
      const existingIndex = guides.findIndex(g => g.id === guide.id);
      
      if (existingIndex >= 0) {
        guides[existingIndex] = { ...guide, updatedAt: new Date() };
      } else {
        guides.push(guide);
      }
      
      await localforage.setItem(this.getStorageKey(userId, 'setupGuides'), guides);
    } catch (error) {
      console.error('Error saving setup guide:', error);
      throw error;
    }
  }

  async deleteSetupGuide(userId: string, guideId: string): Promise<void> {
    try {
      const guides = await this.getSetupGuides(userId);
      const filteredGuides = guides.filter(g => g.id !== guideId);
      await localforage.setItem(this.getStorageKey(userId, 'setupGuides'), filteredGuides);
    } catch (error) {
      console.error('Error deleting setup guide:', error);
      throw error;
    }
  }
}

export const dataService = new DataService();
