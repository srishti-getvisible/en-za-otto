const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);
const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const copyFile = promisify(fs.copyFile);

const sourceDir = path.join(__dirname, 'en-au');
const targetDir = path.join(__dirname, 'en-za');

// Australian to South African English replacements
const replacements = [
  // URL and language tags
  { from: '/en-au', to: '/en-za' },
  { from: 'en-au', to: 'en-za' },
  { from: 'en_AU', to: 'en_ZA' },
  { from: 'en-AU', to: 'en-ZA' },
  { from: 'en-au-', to: 'en-za-' }, // For any prefixed classes or IDs
  
  // Currency and number formats (South Africa uses R for Rand, with comma as decimal separator)
  { from: 'A\\$', to: 'R' }, // Australian Dollar to South African Rand
  { from: 'AUD', to: 'ZAR' },
  
  // Phone numbers (if any specific formats are used)
  { from: '\\+61', to: '+27' }, // Country code
  
  // Date formats (South Africa typically uses YYYY/MM/DD or DD/MM/YYYY)
  // { from: 'DD/MM/YYYY', to: 'YYYY/MM/DD' }, // Uncomment if needed
  
  // Address formats (if any specific addresses are mentioned)
  { from: 'Australia', to: 'South Africa' },
  { from: 'Australian', to: 'South African' },
  
  // Legal/regulatory references (if any)
  { from: 'ATO', to: 'SARS' }, // Australian Tax Office to South African Revenue Service
  { from: 'GST', to: 'VAT' }, // Goods and Services Tax to Value-Added Tax
  { from: 'Australian Business Number', to: 'South African Revenue Service Number' },
  
  // Measurement units (if any specific ones are used)
  // South Africa uses metric system like Australia, so likely no changes needed
];

async function copyDirectory(source, target) {
  try {
    await mkdir(target, { recursive: true });
    const entries = await readdir(source, { withFileTypes: true });

    for (const entry of entries) {
      const sourcePath = path.join(source, entry.name);
      const targetPath = path.join(target, entry.name);

      if (entry.isDirectory()) {
        await copyDirectory(sourcePath, targetPath);
      } else {
        await copyFile(sourcePath, targetPath);
      }
    }
  } catch (error) {
    console.error(`Error copying directory ${source} to ${target}:`, error);
  }
}

async function processFile(filePath) {
  try {
    let content = await readFile(filePath, 'utf8');
    let updated = false;

    for (const { from, to } of replacements) {
      const regex = new RegExp(from, 'g');
      if (regex.test(content)) {
        content = content.replace(regex, to);
        updated = true;
      }
    }

    if (updated) {
      await writeFile(filePath, content, 'utf8');
      console.log(`Updated: ${filePath}`);
    }
  } catch (error) {
    console.error(`Error processing file ${filePath}:`, error);
  }
}

async function processDirectory(directory) {
  try {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        await processDirectory(fullPath);
      } else if (
        entry.name.endsWith('.html') || 
        entry.name.endsWith('.js') || 
        entry.name.endsWith('.css') ||
        entry.name.endsWith('.json') ||
        entry.name.endsWith('.md')
      ) {
        await processFile(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error processing directory ${directory}:`, error);
  }
}

async function main() {
  try {
    console.log('Starting conversion from en-AU to en-ZA...');
    
    // First, copy the entire directory
    console.log('Copying files...');
    await copyDirectory(sourceDir, targetDir);
    
    // Then process all files in the new directory
    console.log('Processing files...');
    await processDirectory(targetDir);
    
    console.log('Conversion completed successfully!');
    console.log(`Your en-ZA version is ready at: ${targetDir}`);
    
    // Update package.json scripts if it exists
    try {
      const packagePath = path.join(__dirname, 'package.json');
      if (fs.existsSync(packagePath)) {
        const pkg = JSON.parse(await readFile(packagePath, 'utf8'));
        
        // Add or update scripts for en-za
        if (!pkg.scripts) pkg.scripts = {};
        pkg.scripts['start:za'] = 'node server.js en-za';
        pkg.scripts['build:za'] = 'node build.js en-za';
        
        await writeFile(packagePath, JSON.stringify(pkg, null, 2), 'utf8');
        console.log('Updated package.json with en-ZA scripts');
      }
    } catch (error) {
      console.warn('Could not update package.json:', error.message);
    }
    
  } catch (error) {
    console.error('Error during conversion:', error);
    process.exit(1);
  }
}

main();
