# PDF Label Printer Desktop Application

A Windows desktop application for automatically processing PDF files and generating barcode labels using the Avery 5160 template format.

## Features

- **Automatic PDF Monitoring**: Watches a specified folder for new PDF files
- **Barcode Generation**: Extracts content from PDFs and generates Code 39 barcodes
- **Label Printing**: Creates printable labels using Avery 5160 template (3×10 labels per sheet)
- **Desktop Integration**: Native Windows application with file system access
- **Print Management**: Direct printer integration and PDF export options

## Installation

### For End Users

1. Download the latest release from the releases page
2. Run the installer (`PDF-Label-Printer-Setup.exe`)
3. Follow the installation wizard
4. Launch the application from the Start Menu or Desktop shortcut

### For Developers

1. Clone the repository:
```bash
git clone <repository-url>
cd pdf-label-printer
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run electron-dev
```

## Building the Application

### Build for Windows

```bash
# Build the web application and create Windows installer
npm run dist-win
```

This will create:
- `dist-electron/PDF Label Printer Setup.exe` - Windows installer
- `dist-electron/win-unpacked/` - Unpacked application files

### Development Build

```bash
# Build web application only
npm run build

# Build and package for Electron (all platforms)
npm run build-electron
```

## Usage

1. **Configure Settings**:
   - Click the "Settings" button in the top-right corner
   - Select a folder to monitor for PDF files
   - Choose your default printer
   - Configure label template (currently supports Avery 5160)

2. **Process PDF Files**:
   - Drop PDF files into the monitored folder
   - The application will automatically detect and process them
   - Barcode content will be extracted and displayed

3. **Print Labels**:
   - Set the starting position (row and column)
   - Choose the number of labels to print
   - Click "Print Labels" to send to printer or "Save PDF" to export

## Technical Details

### Supported Formats
- **Input**: PDF files with text content
- **Barcode**: Code 39 format
- **Output**: Avery 5160 label sheets (3 columns × 10 rows)

### System Requirements
- Windows 10 or later
- .NET Framework (automatically installed if needed)
- PDF-compatible printer for label printing

### File Structure
```
pdf-label-printer/
├── src/                    # React application source
├── electron/              # Electron main process files
├── dist/                  # Built web application
├── dist-electron/         # Built desktop application
└── public/               # Static assets
```

## Development

### Available Scripts

- `npm run dev` - Start Vite development server
- `npm run electron-dev` - Start Electron with hot reload
- `npm run build` - Build web application
- `npm run dist-win` - Build Windows desktop application
- `npm run lint` - Run ESLint

### Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Desktop**: Electron for native Windows integration
- **PDF Processing**: PDF.js for content extraction
- **Barcode Generation**: JsBarcode library
- **Label Creation**: PDF-lib for generating printable PDFs

## Troubleshooting

### Common Issues

1. **Application won't start**:
   - Ensure Windows Defender isn't blocking the application
   - Run as administrator if needed

2. **Folder monitoring not working**:
   - Check folder permissions
   - Ensure the folder path exists
   - Try selecting a different folder

3. **Printing issues**:
   - Verify printer is connected and online
   - Check printer supports PDF printing
   - Try "Save PDF" first to test label generation

### Support

For technical support or bug reports, please create an issue in the project repository.

## License

This project is licensed under the MIT License - see the LICENSE file for details.