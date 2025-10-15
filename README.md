# Field-Tech Pro Suite

A professional, cross-platform desktop and web application designed to streamline mobile/field-based IT and administrative work.

## Features

### 🔐 User Authentication & Data Isolation
- Simple account creation with username and email
- Local data storage ensuring privacy and professional separation
- Modern, clean interface with professional UX standards

### 📋 Job & File Management
- Create and manage jobs with client information
- Store long-form notes for each job
- Upload and organize files (logs, screenshots, configs)
- Centralized file access and management

### 📄 PDF Bulk Data Entry
- Upload master PDFs to create templates
- Visual GUI for placing input fields on PDF pages
- Bulk data entry workflow for multiple PDFs
- Export completed PDFs individually or as ZIP files

### 📚 Step-by-Step Guides
- Create custom setup guides with numbered steps
- Attach images and files to individual steps
- Link guides to specific jobs for quick reference
- Professional documentation for field work

### 🌐 Network Troubleshooting Tools
- Comprehensive command reference for network diagnostics
- IPCONFIG, PING, NSLOOKUP, NETSTAT, and TRACERT commands
- Copy-to-clipboard functionality for quick command access
- Troubleshooting tips and common IP addresses

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom professional theme
- **Desktop**: Electron for cross-platform desktop support
- **Storage**: LocalForage for local data persistence
- **PDF Processing**: pdf-lib for PDF manipulation
- **Icons**: Lucide React for consistent iconography

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd field-tech-pro-suite
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. For desktop development:
```bash
npm run electron-dev
```

### Building for Production

#### Web Application
```bash
npm run build
```

#### Desktop Application
```bash
npm run electron-pack
```

## Usage

### Creating Your Account
1. Launch the application
2. Enter your username and email address
3. Click "Create Account & Continue"

### Managing Jobs
1. From the dashboard, click "New Job"
2. Enter job name and optional client name
3. Access job details to add notes and files
4. Upload files by clicking "Upload Files" in the job details

### PDF Templates
1. Navigate to "PDF Templates"
2. Click "New Template" and upload a master PDF
3. Use bulk processing to fill multiple PDFs with common data
4. Download completed PDFs individually or as a ZIP file

### Setup Guides
1. Go to "Setup Guides" and create a new guide
2. Add numbered steps with detailed instructions
3. Attach files from your job storage to specific steps
4. View guides during field work for quick reference

### Network Tools
1. Access "Network Tools" for command reference
2. Copy commands to clipboard for quick use
3. Follow troubleshooting tips for common network issues

## Data Storage

All data is stored locally on your device using LocalForage, ensuring:
- Complete privacy and data control
- No cloud dependencies
- Professional separation of work data
- Offline functionality

## Cross-Platform Support

- **Web**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Desktop**: Windows, macOS, and Linux via Electron
- **Mobile**: Responsive design for tablet use

## Professional Features

- Clean, modern interface following professional UX standards
- Consistent color scheme and typography
- Intuitive navigation and user flows
- Comprehensive error handling and user feedback
- Keyboard shortcuts and accessibility features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and feature requests, please open an issue in the repository.
