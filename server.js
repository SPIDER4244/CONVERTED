const express = require('express');
const multer = require('multer');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const port = 3000;

// CORS enable karo laptop se access ke liye
app.use(cors());
app.use(express.json());

// File upload setup
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Termux Conversion Server Running!', status: 'active' });
});

// Conversion API endpoint
app.post('/convert', upload.single('file'), (req, res) => {
  const { format } = req.body;
  const inputFile = req.file.path;
  const fileName = Date.now();
  const outputFile = `./output/${fileName}.${format}`;
  
  console.log(`Converting ${inputFile} to ${format}`);
  
  try {
    // Different conversion commands
    switch(format.toLowerCase()) {
      case 'pdf':
        execSync(`magick "${inputFile}" "${outputFile}"`);
        break;
      case 'jpg':
      case 'jpeg':
        execSync(`magick "${inputFile}" "${outputFile}"`);
        break;
      case 'png':
        execSync(`magick "${inputFile}" "${outputFile}"`);
        break;
      case 'webp':
        execSync(`magick "${inputFile}" "${outputFile}"`);
        break;
      case 'mp4':
        execSync(`ffmpeg -i "${inputFile}" -c:v libx264 "${outputFile}"`);
        break;
      case 'mp3':
        execSync(`ffmpeg -i "${inputFile}" "${outputFile}"`);
        break;
      case 'avi':
        execSync(`ffmpeg -i "${inputFile}" "${outputFile}"`);
        break;
      default:
        throw new Error('Unsupported format');
    }
    
    // File download karne ke liye bhejo
    res.download(outputFile, `converted.${format}`, (err) => {
      if (!err) {
        // Cleanup files after download
        setTimeout(() => {
          try {
            fs.unlinkSync(inputFile);
            fs.unlinkSync(outputFile);
          } catch(e) {
            console.log('Cleanup error:', e.message);
          }
        }, 5000);
      }
    });
    
  } catch (error) {
    console.error('Conversion error:', error.message);
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
    
    // Cleanup input file on error
    try {
      fs.unlinkSync(inputFile);
    } catch(e) {}
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Termux conversion server running on port ${port}`);
  console.log(`📱 Access from laptop: http://[YOUR_PHONE_IP]:${port}`);
});
