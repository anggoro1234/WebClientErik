import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function rotateCertificate() {
  const certPath = path.join(__dirname, 'public', 'certificates', 'SERTIFIKAT 7.jpeg');
  const tempPath = path.join(__dirname, 'public', 'certificates', 'SERTIFIKAT 7_rotated.jpeg');
  
  console.log('Rotating SERTIFIKAT 7.jpeg (Piagam Universitas Pasundan) 180 degrees...');
  
  try {
    // Rotate 180 degrees
    await sharp(certPath)
      .rotate(180)
      .jpeg({ quality: 95 })
      .toFile(tempPath);
    
    // Replace original with rotated version
    fs.unlinkSync(certPath);
    fs.renameSync(tempPath, certPath);
    
    console.log('✓ Successfully rotated SERTIFIKAT 7.jpeg!');
    console.log('✓ The certificate is now right-side up.');
  } catch (error) {
    console.error('✗ Error rotating certificate:', error.message);
    process.exit(1);
  }
}

rotateCertificate();
