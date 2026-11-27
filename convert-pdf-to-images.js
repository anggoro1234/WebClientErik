import { createRequire } from 'module';
import { readdir, readFile, writeFile } from 'fs/promises';
import { join, basename } from 'path';
import { createCanvas } from 'canvas';

const require = createRequire(import.meta.url);
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

const SOURCE_DIR = 'D:\\CERTIFIKAT CLIENT ERIK';
const OUTPUT_DIR = './src/assets';

async function convertPdfToImage(pdfPath, outputPath) {
  try {
    const data = await readFile(pdfPath);
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = createCanvas(viewport.width, viewport.height);
    const context = canvas.getContext('2d');
    
    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;
    
    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 });
    await writeFile(outputPath, buffer);
    console.log(`✓ Converted: ${basename(pdfPath)}`);
    return true;
  } catch (error) {
    console.error(`✗ Error converting ${basename(pdfPath)}:`, error.message);
    return false;
  }
}

async function main() {
  console.log('Starting PDF to Image conversion...\n');
  
  const files = await readdir(SOURCE_DIR);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
  
  console.log(`Found ${pdfFiles.length} PDF files\n`);
  
  let successCount = 0;
  for (const pdfFile of pdfFiles) {
    const pdfPath = join(SOURCE_DIR, pdfFile);
    const imageName = pdfFile.replace(/\.pdf$/i, '.jpeg');
    const outputPath = join(OUTPUT_DIR, 'cert-' + imageName.toLowerCase().replace(/[^a-z0-9]/g, '-'));
    
    const success = await convertPdfToImage(pdfPath, outputPath);
    if (success) successCount++;
  }
  
  console.log(`\n✓ Conversion complete: ${successCount}/${pdfFiles.length} files`);
}

main().catch(console.error);
