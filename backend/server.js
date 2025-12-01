const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const os = require('os');
const path = require('path');
const { URL } = require('url');

// Load .env from root directory (cloud-security-lab/) or current directory
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config(); // Fallback to current directory .env if exists

const app = express();
const PORT = process.env.PORT || 5000;

// Metadata / SSRF config (giúp demo AWS-like SSRF với LocalStack EC2)
const METADATA_REWRITE_ENABLED = process.env.METADATA_REWRITE_ENABLED !== 'false';
const METADATA_PROXY_ORIGIN =
  process.env.METADATA_PROXY_ORIGIN || 'http://metadata-service';
const METADATA_HOSTNAMES = (process.env.METADATA_HOSTNAMES ||
  '169.254.169.254,metadata,metadata.internal')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Multer config cho file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Database connection với retry logic
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'security_lab',
  port: process.env.DB_PORT || 3306,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000
});

// Retry connection logic
let dbConnected = false;
const connectDB = () => {
  db.connect((err) => {
    if (err) {
      console.error('Database connection failed:', err.message);
      console.log('Retrying database connection in 5 seconds...');
      setTimeout(connectDB, 5000);
    } else {
      console.log('Connected to MySQL database');
      dbConnected = true;
    }
  });
};

connectDB();

// ==================== VULNERABLE ENDPOINTS ====================

// 1. SSRF Vulnerability - Không validate URL
app.get('/api/fetch', async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'URL parameter is required' });
  }

  let targetUrl = url;
  let rewritten = false;

  // Logic rewrite metadata → LocalStack / metadata-service
  if (METADATA_REWRITE_ENABLED) {
    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.toLowerCase();

      if (METADATA_HOSTNAMES.includes(hostname)) {
        const proxyOrigin = new URL(METADATA_PROXY_ORIGIN);

        // Ghi log để học tập
        console.log(
          `[SSRF] Metadata host detected (${hostname}) -> rewriting to ${proxyOrigin.origin}`,
        );

        parsed.protocol = proxyOrigin.protocol;
        parsed.hostname = proxyOrigin.hostname;
        parsed.port = proxyOrigin.port;

        targetUrl = parsed.toString();
        rewritten = true;
      }
    } catch (e) {
      console.log('[SSRF] Failed to parse URL for rewrite:', e.message);
    }
  }

  console.log(`[SSRF] Attempting to fetch: ${url} (final: ${targetUrl})`);

  try {
    const response = await fetch(targetUrl, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Cloud-Security-Lab/1.0'
      }
    });
    
    const data = await response.text();
    
    res.json({
      url: url,
      finalUrl: targetUrl,
      rewritten: rewritten,
      status: response.status,
      data: data,
      headers: Object.fromEntries(response.headers.entries())
    });
  } catch (error) {
    console.log(`[SSRF] Error fetching ${targetUrl}:`, error.message);
    res.status(500).json({ 
      error: error.message,
      url: url,
      finalUrl: targetUrl,
      rewritten: rewritten
    });
  }
});

// 2. SQL Injection Vulnerability - Không sanitize input
app.get('/api/search', (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    return res.status(400).json({ error: 'Query parameter is required' });
  }

  if (!dbConnected) {
    return res.status(503).json({ error: 'Database not connected yet. Please wait...' });
  }

  console.log(`[SQL Injection] Query: ${q}`);
  
  // Lỗ hổng: Trực tiếp concatenate vào query
  const query = `SELECT * FROM users WHERE name LIKE '%${q}%' OR email LIKE '%${q}%'`;
  
  db.query(query, (err, results) => {
    if (err) {
      console.log(`[SQL Injection] Error:`, err.message);
      return res.status(500).json({ error: err.message, query: query });
    }
    
    res.json({
      query: query,
      results: results,
      count: results.length
    });
  });
});

// 3. Command Execution Vulnerability - Không validate command
app.post('/api/execute', (req, res) => {
  const { command } = req.body;
  
  if (!command) {
    return res.status(400).json({ error: 'Command is required' });
  }

  console.log(`[Command Execution] Executing: ${command}`);
  
  try {
    // Lỗ hổng: Trực tiếp execute command
    exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
      res.json({
        command: command,
        output: stdout || '',
        error: stderr || '',
        success: !error,
        exitCode: error ? error.code : 0
      });
    });
  } catch (err) {
    console.error(`[Command Execution] Error:`, err.message);
    res.status(500).json({ 
      error: err.message,
      command: command 
    });
  }
});

// 4. File Upload Vulnerability - Không validate file type
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  console.log(`[File Upload] File uploaded: ${req.file.filename}`);
  
  res.json({
    message: 'File uploaded successfully',
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    path: req.file.path
  });
});

// 5. System Information - Để test container escape
app.get('/api/system-info', (req, res) => {
  console.log('[System Info] Requested system information');
  
  try {
    res.json({
      platform: os.platform(),
      arch: os.arch(),
      uptime: os.uptime(),
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem()
      },
      cpus: os.cpus().length,
      hostname: os.hostname(),
      user: os.userInfo(),
      pid: process.pid,
      version: process.version,
      // Environment variables (có thể chứa secrets)
      env: {
        NODE_ENV: process.env.NODE_ENV,
        DB_HOST: process.env.DB_HOST,
        DB_USER: process.env.DB_USER,
        // Không expose password trong response
        PORT: process.env.PORT
      },
      // Process arguments
      argv: process.argv,
      // Working directory
      cwd: process.cwd(),
      // Database connection status
      dbConnected: dbConnected
    });
  } catch (error) {
    console.error('[System Info] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 6. Database Info - Để test database enumeration
app.get('/api/db-info', (req, res) => {
  console.log('[DB Info] Requested database information');
  
  if (!dbConnected) {
    return res.status(503).json({ error: 'Database not connected yet. Please wait...' });
  }
  
  const queries = [
    'SHOW DATABASES',
    'SHOW TABLES',
    'SELECT VERSION() as version',
    'SELECT USER() as current_user',
    'SHOW PROCESSLIST'
  ];
  
  const results = {};
  let completed = 0;
  
  queries.forEach((query, index) => {
    db.query(query, (err, result) => {
      if (err) {
        results[query] = { error: err.message };
      } else {
        results[query] = result;
      }
      
      completed++;
      if (completed === queries.length) {
        res.json(results);
      }
    });
  });
});

// ==================== NORMAL ENDPOINTS ====================

// Get all users
app.get('/api/users', (req, res) => {
  if (!dbConnected) {
    return res.status(503).json({ error: 'Database not connected yet. Please wait...' });
  }
  
  db.query('SELECT id, name, email, role FROM users', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get user by ID
app.get('/api/users/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT id, name, email, role FROM users WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(results[0]);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Cloud Security Lab API',
    version: '1.0.0',
    endpoints: {
      vulnerable: [
        'GET /api/fetch?url=<target> - SSRF',
        'GET /api/search?q=<query> - SQL Injection',
        'POST /api/execute - Command Execution',
        'POST /api/upload - File Upload',
        'GET /api/system-info - System Info',
        'GET /api/db-info - Database Info'
      ],
      normal: [
        'GET /api/users - Get all users',
        'GET /api/users/:id - Get user by ID',
        'GET /api/health - Health check'
      ]
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(` Cloud Security Lab API running on port ${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
  console.log(` API docs: http://localhost:${PORT}/`);
  console.log(` WARNING: This server contains intentional vulnerabilities for learning purposes!`);
});

module.exports = app;
