import { readdir } from 'fs/promises';
import { writeFile } from 'fs/promises';

const CERTS_DIR = './public/certificates';

// Mapping file names to categories
const categorizeCert = (filename) => {
  const lower = filename.toLowerCase();
  
  if (lower.includes('film')) return { category: 'Media Production', year: '2024' };
  if (lower.includes('telev')) return { category: 'Media Production', year: '2025' };
  if (lower.includes('radio')) return { category: 'Media Production', year: '2025' };
  if (lower.includes('fotografi') || lower.includes('photography')) return { category: 'Visual Arts', year: '2025' };
  if (lower.includes('desain grafis') || lower.includes('graphic')) return { category: 'Visual Arts', year: '2024' };
  if (lower.includes('digital marketing')) return { category: 'Digital Marketing', year: '2025' };
  if (lower.includes('public speaking') || lower.includes('humas')) return { category: 'Communication', year: '2024' };
  if (lower.includes('sertifikat 6') || lower.includes('sertifikat 7') || lower.includes('sertifikat 8')) {
    return { category: 'Communication', year: '2024' };
  }
  if (lower.includes('ahli k3') || lower.includes('smk3') || lower.includes('k3') || 
      lower.includes('safety') || lower.includes('fire') || lower.includes('first aid') ||
      lower.includes('iso') || lower.includes('hazard') || lower.includes('hirac') ||
      lower.includes('jsa') || lower.includes('loto') || lower.includes('mining') ||
      lower.includes('oil') || lower.includes('amdal') || lower.includes('confined') ||
      lower.includes('csms') || lower.includes('ergonomic') || lower.includes('fatigue') ||
      lower.includes('hiperkes') || lower.includes('hospital') || lower.includes('rope') ||
      lower.includes('fall protection') || lower.includes('ukl') || lower.includes('upl') ||
      lower.includes('permit to work') || lower.includes('working') || lower.includes('height') ||
      lower.includes('hygiene') || lower.includes('audit') || lower.includes('hse')) {
    return { category: 'Safety & Health', year: '2024' };
  }
  
  return { category: 'Safety & Health', year: '2024' };
};

const extractTitle = (filename) => {
  // Remove extension
  let title = filename.replace(/\.(pdf|jpeg|jpg|png)$/i, '');
  
  // Remove "Salinan TUBAGUS FARRY NUR RAMADHANA_"
  title = title.replace(/^Salinan TUBAGUS FARRY NUR RAMADHANA_/i, '');
  title = title.replace(/^TUBAGUS FARRY NUR RAMADHANA_/i, '');
  title = title.replace(/^SERTIFIKAT \d+\s*/i, '');
  
  // Replace underscores with spaces
  title = title.replace(/_/g, ' ');
  
  // Capitalize properly
  return title.trim();
};

const generateId = (title) => {
  return title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

async function main() {
  const files = await readdir(CERTS_DIR);
  const certFiles = files.filter(f => 
    f.match(/\.(pdf|jpeg|jpg|png)$/i) && 
    !f.includes('NEW PORTOFOLIO')
  );
  
  console.log(`Found ${certFiles.length} certificate files`);
  
  const projects = certFiles.map((filename, index) => {
    const title = extractTitle(filename);
    const id = generateId(title);
    const { category, year } = categorizeCert(filename);
    const isPdf = filename.toLowerCase().endsWith('.pdf');
    const path = `/certificates/${encodeURIComponent(filename)}`;
    
    // Generate colors based on category
    let accentFrom, accentTo;
    if (category === 'Media Production') {
      accentFrom = ['#f59e0b', '#fbbf24', '#f472b6'][index % 3];
      accentTo = ['#fb923c', '#fde047', '#ec4899'][index % 3];
    } else if (category === 'Visual Arts') {
      accentFrom = ['#f97316', '#06b6d4'][index % 2];
      accentTo = ['#ea580c', '#3b82f6'][index % 2];
    } else if (category === 'Digital Marketing') {
      accentFrom = '#8b5cf6';
      accentTo = '#ec4899';
    } else if (category === 'Communication') {
      accentFrom = ['#a855f7', '#14b8a6', '#0ea5e9', '#6366f1'][index % 4];
      accentTo = ['#c084fc', '#06b6d4', '#3b82f6', '#8b5cf6'][index % 4];
    } else {
      // Safety & Health - various greens, blues, reds
      const colors = [
        ['#10b981', '#059669'], ['#059669', '#047857'], ['#dc2626', '#ef4444'],
        ['#0891b2', '#06b6d4'], ['#ca8a04', '#eab308'], ['#16a34a', '#22c55e'],
        ['#0284c7', '#0ea5e9'], ['#15803d', '#16a34a'], ['#78350f', '#92400e'],
        ['#713f12', '#a16207'], ['#0369a1', '#0284c7'], ['#166534', '#15803d'],
        ['#4338ca', '#6366f1'], ['#0d9488', '#14b8a6'], ['#0c4a6e', '#075985'],
        ['#312e81', '#4338ca'], ['#991b1b', '#dc2626'], ['#9a3412', '#c2410c'],
        ['#c2410c', '#ea580c'], ['#047857', '#10b981'], ['#1e40af', '#3b82f6'],
        ['#065f46', '#047857'], ['#1e3a8a', '#1e40af'], ['#b91c1c', '#dc2626'],
        ['#be123c', '#e11d48'], ['#713f12', '#854d0e'], ['#78350f', '#92400e'],
        ['#0c4a6e', '#0369a1'], ['#059669', '#10b981'], ['#0369a1', '#0ea5e9'],
      ];
      [accentFrom, accentTo] = colors[index % colors.length];
    }
    
    return {
      id,
      title,
      category,
      year,
      client: category === 'Safety & Health' ? 'K3 Training Institute' : 
              category === 'Communication' ? 'Professional Training' : 'Universitas Pasundan',
      summary: `Professional certification in ${title.toLowerCase()}.`,
      outcome: `Successfully completed and certified.`,
      architecture: title.split(' ').slice(0, 4).join(' · '),
      accentFrom,
      accentTo,
      image: path,
      isPdf
    };
  });
  
  console.log(`Generated ${projects.length} projects`);
  console.log('Writing to portfolio-generated.json...');
  
  await writeFile('portfolio-generated.json', JSON.stringify(projects, null, 2));
  
  console.log('✓ Done! Check portfolio-generated.json');
}

main().catch(console.error);
