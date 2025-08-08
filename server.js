const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Default to en-ZA if no language specified
const DEFAULT_LANG = 'en-za';
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  let filePath = decodeURIComponent(url.parse(req.url).pathname);
  
  // If root path, redirect to default language without trailing slash
  if (filePath === '/') {
    res.writeHead(302, { 'Location': `/${DEFAULT_LANG}` });
    res.end();
    return;
  }
  
  // Redirect URLs with trailing slashes to URLs without them
  if (filePath.endsWith('/') && filePath !== '/') {
    res.writeHead(301, { 'Location': filePath.slice(0, -1) });
    res.end();
    return;
  }
  
  // Check if the path starts with the default language code
  const langMatch = filePath.match(/^\/en-za(\/|$)/);
  
  // If no language specified or not en-za, redirect to default language
  if (!langMatch) {
    // If there's a language code that's not en-za, remove it
    if (filePath.match(/^\/[^\/]+/)) {
      filePath = filePath.replace(/^\/[^\/]+/, '');
    }
    res.writeHead(302, { 'Location': `/${DEFAULT_LANG}${filePath}` });
    res.end();
    return;
  }
  
  const lang = 'en-za';
  
  // Remove language prefix for file lookup but keep track of language
  const basePath = lang ? `/${lang}` : '';
  filePath = filePath.replace(/^\/[^\/]+/, '');
  
  // Handle root path for language
  if (filePath === '') {
    filePath = '/index.html';
  }
  
  // Handle root path
  if (filePath === '/') {
    filePath = '/index.html';
  }
  
  // If the path doesn't end with .html, try to serve the .html file
  if (!filePath.endsWith('.html') && !filePath.includes('.')) {
    // Check if the file exists with .html extension
    const htmlPath = filePath + '.html';
    const fullPath = path.join(__dirname, basePath, htmlPath.startsWith('/') ? htmlPath.slice(1) : htmlPath);
    
    if (fs.existsSync(fullPath)) {
      filePath = htmlPath;
    }
  }
  
  // If it's a directory, try to serve index.html
  if (!filePath.includes('.')) {
    const indexPath = filePath + '/index.html';
    const fullIndexPath = path.join(__dirname, basePath, indexPath.startsWith('/') ? indexPath.slice(1) : indexPath);
    
    if (fs.existsSync(fullIndexPath)) {
      filePath = indexPath;
    }
  }
  
  // Construct the full path to the file
  const fullPath = path.join(__dirname, basePath, filePath.startsWith('/') ? filePath.slice(1) : filePath);
  
  // Check if file exists
  if (!fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - File Not Found</h1>');
    return;
  }
  
  // Get file extension for content type
  const ext = path.extname(fullPath);
  let contentType = 'text/html';
  
  switch (ext) {
    case '.js':
      contentType = 'text/javascript';
      break;
    case '.css':
      contentType = 'text/css';
      break;
    case '.json':
      contentType = 'application/json';
      break;
    case '.png':
      contentType = 'image/png';
      break;
    case '.jpg':
      contentType = 'image/jpg';
      break;
    case '.svg':
      contentType = 'image/svg+xml';
      break;
    case '.webp':
      contentType = 'image/webp';
      break;
    case '.woff2':
      contentType = 'font/woff2';
      break;
  }
  
  // Read and serve the file
  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end('<h1>500 - Internal Server Error</h1>');
      return;
    }
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

// Remove the duplicate PORT declaration and update the server startup message
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log('You can now access:');
  console.log(`- http://localhost:${PORT}/en-za/`);
  console.log(`- http://localhost:${PORT}/en-za/invoicing`);
  console.log(`- http://localhost:${PORT}/en-za/bookkeeping`);
  console.log(`- http://localhost:${PORT}/en-za/accounting`);
  console.log(`- http://localhost:${PORT}/en-za/tax`);
  console.log(`- http://localhost:${PORT}/en-za/contract`);
});