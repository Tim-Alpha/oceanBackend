import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = 9010;

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// File serve API - serves apps from miniAppsStore
app.get('/api/v1/store/apps', (req: Request, res: Response) => {
  const appsStorePath = path.join(__dirname, '..', 'miniAppsStore');
  
  try {
    // Check if directory exists
    if (!fs.existsSync(appsStorePath)) {
      return res.status(404).json({
        error: 'Apps store directory not found'
      });
    }

    // Read all directories in miniAppsStore
    const appDirs = fs.readdirSync(appsStorePath, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    const apps = [];

    // Read manifest.json from each app directory
    for (const appDir of appDirs) {
      const manifestPath = path.join(appsStorePath, appDir, 'manifest.json');
      
      if (fs.existsSync(manifestPath)) {
        try {
          const manifestContent = fs.readFileSync(manifestPath, 'utf-8');
          const manifest = JSON.parse(manifestContent);
          
          // Get all files in the app directory
          const appPath = path.join(appsStorePath, appDir);
          const files = fs.readdirSync(appPath);
          
          apps.push({
            ...manifest,
            files: files.map(file => ({
              name: file,
              url: `/api/v1/store/apps/${appDir}/${file}`
            }))
          });
        } catch (error) {
          console.error(`Error reading manifest for ${appDir}:`, error);
        }
      }
    }

    res.status(200).json({
      apps,
      count: apps.length
    });
  } catch (error) {
    console.error('Error reading apps store:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Serve individual files from miniAppsStore
app.get('/api/v1/store/apps/:appId/:filename', (req: Request, res: Response) => {
  const { appId, filename } = req.params;
  const filePath = path.join(__dirname, '..', 'miniAppsStore', appId, filename);

  try {
    // Security check: prevent directory traversal
    const resolvedPath = path.resolve(filePath);
    const appsStorePath = path.resolve(__dirname, '..', 'miniAppsStore');
    
    if (!resolvedPath.startsWith(appsStorePath)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    // Determine content type based on file extension
    const ext = path.extname(filename).toLowerCase();
    const contentTypes: { [key: string]: string } = {
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.html': 'text/html',
      '.css': 'text/css',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml'
    };

    const contentType = contentTypes[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    
    // Send file
    res.sendFile(filePath);
  } catch (error) {
    console.error('Error serving file:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/v1/health`);
  console.log(`Apps store: http://localhost:${PORT}/api/v1/store/apps`);
});

