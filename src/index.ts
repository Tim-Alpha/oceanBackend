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

// File serve API - returns apps with external asset URLs
app.get('/api/v1/store/apps', (req: Request, res: Response) => {
  const appsStorePath = path.join(__dirname, '..', 'miniAppsStore');
  const ASSETS_BASE_URL = 'https://assets.socialverseapp.com';
  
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
          
          // Map files to external asset URLs
          const fileUrls = files.map(file => ({
            name: file,
            url: `${ASSETS_BASE_URL}/${file}`
          }));
          
          apps.push({
            ...manifest,
            files: fileUrls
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

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/v1/health`);
  console.log(`Apps store: http://localhost:${PORT}/api/v1/store/apps`);
});

