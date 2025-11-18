# Ocean Backend

A simple Node.js and TypeScript backend server with Express for serving MiniApps.

## Author
Sachin Kinha

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript code:
```bash
npm run build
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Health Check
- **URL**: `http://localhost:9010/api/v1/health`
- **Method**: GET
- **Response**: Server status and timestamp

### Apps Store
- **URL**: `http://localhost:9010/api/v1/store/apps`
- **Method**: GET
- **Response**: List of all available apps with their manifests and file information

### Serve App Files
- **URL**: `http://localhost:9010/api/v1/store/apps/:appId/:filename`
- **Method**: GET
- **Response**: Serves individual files from the miniAppsStore directory

## Project Structure

```
oceanBackend/
├── src/
│   └── index.ts          # Main server file
├── miniAppsStore/        # Directory containing mini apps
│   ├── com.todo.mini/
│   └── com.movie.mini/
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Port
Server runs on port **9010**

