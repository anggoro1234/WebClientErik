export type ProjectCategory = 'All' | 'Media Production' | 'Visual Arts' | 'Digital Marketing' | 'Safety & Health' | 'Communication';

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  client: string;
  summary: string;
  outcome: string;
  architecture: string;
  accentFrom: string;
  accentTo: string;
  image?: string;
  isPdf?: boolean;
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  focus: string;
}

// Import generated portfolio data
import portfolioGenerated from '../../portfolio-generated.json';

export const PORTFOLIO_PROJECTS: PortfolioProject[] = portfolioGenerated as PortfolioProject[];

// Legacy data (kept for reference but not used)
const LEGACY_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  // Media Production
  {
    id: 'film-production',
    title: 'Film Production — Laboratory Practicum',
    category: 'Media Production',
    year: '2024',
    client: 'Universitas Pasundan',
    summary:
      'Successfully completed comprehensive film production practicum with grade B. Developed skills in pre-production planning, cinematography, directing, and post-production editing techniques.',
    outcome: 'Achieved solid understanding of complete film production workflow from concept to final cut.',
    architecture: 'Pre-production · Cinematography · Directing · Post-production · Editing',
    accentFrom: '#f59e0b',
    accentTo: '#fb923c',
    image: '/src/assets/cert-film.jpeg',
  },
  {
    id: 'television-production',
    title: 'Television Production — Broadcasting Excellence',
    category: 'Media Production',
    year: '2025',
    client: 'Universitas Pasundan',
    summary:
      'Completed television production laboratory practicum with grade A. Mastered studio operations, live broadcasting, multi-camera production, and broadcast journalism techniques.',
    outcome: 'Demonstrated excellence in television production workflow and broadcasting standards.',
    architecture: 'Studio Operations · Multi-camera Setup · Live Broadcasting · News Production',
    accentFrom: '#fbbf24',
    accentTo: '#fde047',
    image: '/src/assets/cert-television.jpeg',
  },
  {
    id: 'radio-broadcasting',
    title: 'Radio Broadcasting — Audio Production',
    category: 'Media Production',
    year: '2025',
    client: 'Universitas Pasundan',
    summary:
      'Completed radio broadcasting practicum covering audio production, voice talent, program development, and broadcast operations for radio media.',
    outcome: 'Mastered radio production techniques and on-air broadcasting skills.',
    architecture: 'Audio Production · Voice Talent · Program Development · Broadcast Operations',
    accentFrom: '#f472b6',
    accentTo: '#ec4899',
    image: '/src/assets/cert-radio.jpeg',
  },
  
  // Visual Arts
  {
    id: 'photography-mastery',
    title: 'Photography — Visual Storytelling',
    category: 'Visual Arts',
    year: '2025',
    client: 'Universitas Pasundan',
    summary:
      'Successfully completed photography practicum with grade A. Developed expertise in lighting, composition, portrait photography, and digital photo editing techniques.',
    outcome: 'Achieved mastery in both technical photography skills and creative visual storytelling.',
    architecture: 'Lighting Techniques · Composition · Portrait Photography · Photo Editing · Digital Workflow',
    accentFrom: '#f97316',
    accentTo: '#ea580c',
    image: '/src/assets/cert-photography.jpeg',
  },
  {
    id: 'graphic-design',
    title: 'Graphic Design — Creative Visual Communication',
    category: 'Visual Arts',
    year: '2024',
    client: 'Universitas Pasundan',
    summary:
      'Successfully completed graphic design practicum with grade A. Mastered design principles, typography, branding, layout design, and professional design software for print and digital media.',
    outcome: 'Achieved excellence in visual design execution and creative problem-solving.',
    architecture: 'Design Principles · Typography · Branding · Layout Design · Adobe Creative Suite',
    accentFrom: '#06b6d4',
    accentTo: '#3b82f6',
    image: '/src/assets/cert-graphic-design.jpeg',
  },
  
  // Digital Marketing & Communication
  {
    id: 'digital-marketing',
    title: 'Digital Marketing — Strategic Communication',
    category: 'Digital Marketing',
    year: '2025',
    client: 'Universitas Pasundan',
    summary:
      'Completed digital marketing laboratory practicum with grade A. Developed comprehensive skills in social media marketing, content strategy, SEO, analytics, and digital advertising campaigns.',
    outcome: 'Demonstrated proficiency in modern digital marketing strategies and campaign execution.',
    architecture: 'Social Media Marketing · Content Strategy · SEO · Analytics · Campaign Management',
    accentFrom: '#8b5cf6',
    accentTo: '#ec4899',
    image: '/src/assets/cert-digital-marketing.jpeg',
  },
  {
    id: 'public-speaking',
    title: 'Public Speaking — Communication Skills',
    category: 'Communication',
    year: '2024',
    client: 'Universitas Pasundan',
    summary:
      'Completed public speaking training covering presentation skills, speech delivery, audience engagement, and effective verbal communication techniques.',
    outcome: 'Enhanced confidence and proficiency in public speaking and professional presentations.',
    architecture: 'Presentation Skills · Speech Delivery · Audience Engagement · Verbal Communication',
    accentFrom: '#a855f7',
    accentTo: '#c084fc',
    image: '/src/assets/cert-public-speaking.jpeg',
  },
  {
    id: 'communication-cert-6',
    title: 'Communication Competency Certificate',
    category: 'Communication',
    year: '2024',
    client: 'Professional Training',
    summary:
      'Professional communication certification demonstrating competency in interpersonal communication, organizational communication, and effective messaging.',
    outcome: 'Validated expertise in professional communication practices.',
    architecture: 'Interpersonal Communication · Organizational Communication · Effective Messaging',
    accentFrom: '#14b8a6',
    accentTo: '#06b6d4',
    image: '/src/assets/cert-6.jpeg',
  },
  {
    id: 'communication-cert-7',
    title: 'Advanced Communication Training',
    category: 'Communication',
    year: '2024',
    client: 'Professional Development',
    summary:
      'Advanced training in communication strategies, stakeholder engagement, and corporate communications.',
    outcome: 'Enhanced skills in strategic communication and professional engagement.',
    architecture: 'Strategic Communication · Stakeholder Engagement · Corporate Communications',
    accentFrom: '#0ea5e9',
    accentTo: '#3b82f6',
    image: '/src/assets/cert-7.jpeg',
  },
  {
    id: 'communication-cert-8',
    title: 'Professional Communication Excellence',
    category: 'Communication',
    year: '2024',
    client: 'Industry Training',
    summary:
      'Professional excellence certification in communication, covering business writing, presentation design, and communication planning.',
    outcome: 'Demonstrated mastery in professional communication across multiple channels.',
    architecture: 'Business Writing · Presentation Design · Communication Planning',
    accentFrom: '#6366f1',
    accentTo: '#8b5cf6',
    image: '/src/assets/cert-8.jpeg',
  },
  
  // Safety & Health (K3)
  {
    id: 'k3-certification',
    title: 'Ahli K3 Umum — Occupational Safety & Health Expert',
    category: 'Safety & Health',
    year: '2026',
    client: 'Kementerian Ketenagakerjaan RI',
    summary:
      'Certified as General Occupational Safety and Health Expert (Ahli K3 Umum) by the Ministry of Manpower of the Republic of Indonesia. Completed comprehensive training in workplace safety management, risk assessment, and health regulations.',
    outcome: 'Official certification (No. 5/414932/AS.01.03/XI/2026) as K3 expert candidate, qualified to supervise occupational safety and health programs.',
    architecture: 'Safety Management · Risk Assessment · Health Regulations · Workplace Inspection · K3 Standards',
    accentFrom: '#10b981',
    accentTo: '#059669',
    image: '/src/assets/cert-k3.jpeg',
  },
  {
    id: 'k3-smk3-audit',
    title: 'SMK3 Audit Technique (PP 50/2012)',
    category: 'Safety & Health',
    year: '2024',
    client: 'K3 Training Institute',
    summary:
      'Specialized training in audit techniques for Occupational Safety and Health Management System (SMK3) based on Government Regulation No. 50/2012.',
    outcome: 'Qualified to conduct SMK3 audits and system evaluations.',
    architecture: 'SMK3 Standards · Audit Techniques · Regulatory Compliance · System Evaluation',
    accentFrom: '#059669',
    accentTo: '#047857',
    image: '/certificates/Salinan TUBAGUS FARRY NUR RAMADHANA_Audit Technique of SMK3 (PP Nomor 50 Tahun 2012) Awareness.pdf',
    isPdf: true,
  },
  {
    id: 'k3-fire-fighting',
    title: 'Basic Fire Fighting',
    category: 'Safety & Health',
    year: '2024',
    client: 'Safety Training Center',
    summary:
      'Comprehensive training in fire prevention, firefighting techniques, fire extinguisher operation, and emergency response procedures.',
    outcome: 'Certified in basic fire fighting and emergency fire response.',
    architecture: 'Fire Prevention · Firefighting Techniques · Fire Extinguisher Operation · Emergency Response',
    accentFrom: '#dc2626',
    accentTo: '#ef4444',
    image: '/certificates/Salinan TUBAGUS FARRY NUR RAMADHANA_Basic Fire Fighting.pdf',
    isPdf: true,
  },
  {
    id: 'k3-first-aid',
    title: 'Basic First Aid',
    category: 'Safety & Health',
    year: '2024',
    client: 'Health & Safety Institute',
    summary:
      'First aid certification covering emergency medical response, CPR, wound care, and workplace injury management.',
    outcome: 'Qualified to provide basic first aid and emergency medical assistance.',
    architecture: 'Emergency Response · CPR · Wound Care · Injury Management',
    accentFrom: '#dc2626',
    accentTo: '#f87171',
    image: '/certificates/Salinan TUBAGUS FARRY NUR RAMADHANA_Basic First Aid.pdf',
    isPdf: true,
  },
  {
    id: 'k3-fall-protection',
    title: 'Fall Protection Technician',
    category: 'Safety & Health',
    year: '2024',
    client: 'Work Safety Academy',
    summary:
      'Specialized training in fall protection systems, harness usage, anchor points, and working at height safety procedures.',
    outcome: 'Certified in fall protection and working at height safety.',
    architecture: 'Fall Protection Systems · Harness Safety · Anchor Points · Height Safety',
    accentFrom: '#0891b2',
    accentTo: '#06b6d4',
  },
  {
    id: 'k3-hazmat',
    title: 'Hazardous & Toxic Materials Management',
    category: 'Safety & Health',
    year: '2024',
    client: 'Environmental Safety Institute',
    summary:
      'Training in handling, storage, and disposal of hazardous and toxic materials, including chemical safety and emergency procedures.',
    outcome: 'Qualified to manage hazardous materials and ensure chemical safety compliance.',
    architecture: 'Chemical Safety · Hazmat Handling · Storage Protocols · Emergency Procedures',
    accentFrom: '#ca8a04',
    accentTo: '#eab308',
  },
  {
    id: 'k3-hiperkes',
    title: 'Hiperkes & Occupational Safety Basics',
    category: 'Safety & Health',
    year: '2024',
    client: 'Occupational Health Center',
    summary:
      'Fundamentals of industrial hygiene (Hiperkes) and occupational safety, covering workplace health monitoring and industrial hygiene practices.',
    outcome: 'Understanding of occupational health and industrial hygiene principles.',
    architecture: 'Industrial Hygiene · Health Monitoring · Workplace Safety · Hiperkes',
    accentFrom: '#16a34a',
    accentTo: '#22c55e',
  },
  {
    id: 'k3-hospital',
    title: 'Hospital Occupational Health & Safety',
    category: 'Safety & Health',
    year: '2024',
    client: 'Healthcare Safety Institute',
    summary:
      'Specialized K3 training for healthcare settings, covering infection control, medical waste management, and hospital safety protocols.',
    outcome: 'Qualified in hospital-specific occupational safety and health management.',
    architecture: 'Infection Control · Medical Waste · Hospital Safety · Healthcare Protocols',
    accentFrom: '#0284c7',
    accentTo: '#0ea5e9',
  },
  {
    id: 'k3-amdal',
    title: 'AMDAL Implementation Basics',
    category: 'Safety & Health',
    year: '2024',
    client: 'Environmental Management Institute',
    summary:
      'Introduction to Environmental Impact Assessment (AMDAL) implementation, covering environmental regulations and impact evaluation.',
    outcome: 'Understanding of AMDAL processes and environmental compliance.',
    architecture: 'Environmental Assessment · Impact Evaluation · Regulatory Compliance · AMDAL',
    accentFrom: '#15803d',
    accentTo: '#16a34a',
  },
  {
    id: 'k3-mining',
    title: 'Mining Industry Safety & Health',
    category: 'Safety & Health',
    year: '2024',
    client: 'Mining Safety Council',
    summary:
      'Occupational safety and health specific to mining operations, including mine safety regulations, hazard control, and emergency response.',
    outcome: 'Specialized knowledge in mining industry safety management.',
    architecture: 'Mining Safety · Hazard Control · Mine Regulations · Emergency Response',
    accentFrom: '#78350f',
    accentTo: '#92400e',
  },
  {
    id: 'k3-oil-gas',
    title: 'Oil & Gas Industry Safety & Health',
    category: 'Safety & Health',
    year: '2024',
    client: 'Energy Safety Institute',
    summary:
      'K3 training for oil and gas sector, covering process safety, explosion prevention, and petroleum industry regulations.',
    outcome: 'Certified in oil and gas industry occupational safety and health.',
    architecture: 'Process Safety · Explosion Prevention · Petroleum Regulations · Energy Safety',
    accentFrom: '#713f12',
    accentTo: '#a16207',
  },
  {
    id: 'k3-rope-access',
    title: 'Rope Access Technician',
    category: 'Safety & Health',
    year: '2024',
    client: 'Height Safety Academy',
    summary:
      'Rope access techniques for working at height, including rope systems, rescue procedures, and vertical access safety.',
    outcome: 'Qualified rope access technician for specialized height work.',
    architecture: 'Rope Systems · Vertical Access · Rescue Procedures · Height Work Safety',
    accentFrom: '#0369a1',
    accentTo: '#0284c7',
  },
  {
    id: 'k3-ukl-upl',
    title: 'UKL & UPL Regulation Basics',
    category: 'Safety & Health',
    year: '2024',
    client: 'Environmental Compliance Center',
    summary:
      'Training on Environmental Management Effort (UKL) and Environmental Monitoring Effort (UPL) regulatory requirements.',
    outcome: 'Understanding of UKL/UPL compliance and environmental management.',
    architecture: 'UKL Standards · UPL Monitoring · Environmental Compliance · Regulatory Requirements',
    accentFrom: '#166534',
    accentTo: '#15803d',
  },
  {
    id: 'k3-confined-space',
    title: 'Confined Space Safety',
    category: 'Safety & Health',
    year: '2024',
    client: 'Industrial Safety Center',
    summary:
      'Safety procedures for working in confined spaces, including atmosphere testing, ventilation, and rescue operations.',
    outcome: 'Certified in confined space entry and safety management.',
    architecture: 'Confined Space Entry · Atmosphere Testing · Ventilation · Rescue Operations',
    accentFrom: '#4338ca',
    accentTo: '#6366f1',
  },
  {
    id: 'k3-csms',
    title: 'Contractor Safety Management System (CSMS)',
    category: 'Safety & Health',
    year: '2024',
    client: 'Contractor Safety Institute',
    summary:
      'CSMS training for managing contractor safety, covering safety compliance, contractor evaluation, and safety performance monitoring.',
    outcome: 'Qualified to implement and manage contractor safety systems.',
    architecture: 'Contractor Management · Safety Compliance · Performance Monitoring · CSMS Standards',
    accentFrom: '#0d9488',
    accentTo: '#14b8a6',
  },
  {
    id: 'k3-ergonomics',
    title: 'Ergonomic Safety',
    category: 'Safety & Health',
    year: '2024',
    client: 'Occupational Health Academy',
    summary:
      'Ergonomics training covering workplace design, posture assessment, musculoskeletal disorder prevention, and ergonomic interventions.',
    outcome: 'Expertise in ergonomic assessment and workplace safety optimization.',
    architecture: 'Workplace Ergonomics · Posture Assessment · MSD Prevention · Ergonomic Design',
    accentFrom: '#0c4a6e',
    accentTo: '#075985',
  },
  {
    id: 'k3-fatigue',
    title: 'Fatigue Management',
    category: 'Safety & Health',
    year: '2024',
    client: 'Workforce Safety Institute',
    summary:
      'Fatigue risk management training covering shift work, sleep hygiene, and fatigue mitigation strategies in the workplace.',
    outcome: 'Qualified to implement fatigue management programs.',
    architecture: 'Fatigue Risk · Shift Management · Sleep Hygiene · Mitigation Strategies',
    accentFrom: '#312e81',
    accentTo: '#4338ca',
  },
  {
    id: 'k3-fire-mining',
    title: 'Fire Prevention in Mining Industry',
    category: 'Safety & Health',
    year: '2024',
    client: 'Mining Fire Safety Council',
    summary:
      'Specialized fire prevention for mining operations, covering underground fire risks, firefighting equipment, and mine emergency response.',
    outcome: 'Specialized fire safety knowledge for mining environments.',
    architecture: 'Mine Fire Prevention · Underground Risks · Emergency Response · Mining Fire Safety',
    accentFrom: '#991b1b',
    accentTo: '#dc2626',
  },
  {
    id: 'k3-fire-oilgas',
    title: 'Fire Prevention in Oil & Gas Industry',
    category: 'Safety & Health',
    year: '2024',
    client: 'Petroleum Fire Safety Institute',
    summary:
      'Fire prevention specific to oil and gas facilities, including explosion prevention, flammable materials handling, and petroleum fire response.',
    outcome: 'Expert fire prevention knowledge for petroleum industry.',
    architecture: 'Explosion Prevention · Flammable Materials · Petroleum Fire Response · Industry Fire Safety',
    accentFrom: '#9a3412',
    accentTo: '#c2410c',
  },
  {
    id: 'k3-hirac',
    title: 'HIRAC — Hazard Identification & Risk Assessment',
    category: 'Safety & Health',
    year: '2024',
    client: 'Risk Management Academy',
    summary:
      'Comprehensive training in Hazard Identification, Risk Assessment, and Risk Control (HIRAC) methodologies for workplace safety.',
    outcome: 'Qualified to conduct HIRAC assessments and implement risk controls.',
    architecture: 'Hazard Identification · Risk Assessment · Risk Control · HIRAC Methodology',
    accentFrom: '#c2410c',
    accentTo: '#ea580c',
  },
  {
    id: 'k3-hse-plan',
    title: 'Health, Safety & Environment Plan (HSE Plan)',
    category: 'Safety & Health',
    year: '2024',
    client: 'HSE Management Institute',
    summary:
      'HSE planning and implementation training, covering safety management systems, environmental protection, and health programs.',
    outcome: 'Capable of developing and implementing comprehensive HSE plans.',
    architecture: 'HSE Planning · Safety Systems · Environmental Protection · Health Programs',
    accentFrom: '#047857',
    accentTo: '#10b981',
  },
  {
    id: 'k3-iso-14001',
    title: 'ISO 14001:2015 Awareness',
    category: 'Safety & Health',
    year: '2024',
    client: 'ISO Training Center',
    summary:
      'ISO 14001:2015 Environmental Management Systems awareness training, covering environmental standards and management requirements.',
    outcome: 'Understanding of ISO 14001 environmental management principles.',
    architecture: 'ISO 14001 · Environmental Management · Standards Compliance · EMS',
    accentFrom: '#15803d',
    accentTo: '#16a34a',
  },
  {
    id: 'k3-iso-45001',
    title: 'ISO 45001:2018 Awareness',
    category: 'Safety & Health',
    year: '2024',
    client: 'ISO Certification Academy',
    summary:
      'ISO 45001:2018 Occupational Health and Safety Management Systems awareness, covering OH&S standards and implementation.',
    outcome: 'Knowledge of ISO 45001 occupational health and safety standards.',
    architecture: 'ISO 45001 · OH&S Management · Safety Standards · OHSMS',
    accentFrom: '#0369a1',
    accentTo: '#0284c7',
  },
  {
    id: 'k3-iso-9001',
    title: 'ISO 9001:2026 Awareness',
    category: 'Safety & Health',
    year: '2024',
    client: 'Quality Management Institute',
    summary:
      'ISO 9001:2026 Quality Management Systems awareness training, covering quality principles and management requirements.',
    outcome: 'Understanding of ISO 9001 quality management standards.',
    architecture: 'ISO 9001 · Quality Management · QMS Standards · Quality Principles',
    accentFrom: '#1e40af',
    accentTo: '#3b82f6',
  },
  {
    id: 'k3-industrial-hygiene',
    title: 'Industrial Hygiene',
    category: 'Safety & Health',
    year: '2024',
    client: 'Hygiene & Safety Academy',
    summary:
      'Industrial hygiene training covering workplace exposure assessment, chemical hazards, biological hazards, and control measures.',
    outcome: 'Qualified in industrial hygiene assessment and control.',
    architecture: 'Exposure Assessment · Chemical Hazards · Biological Hazards · Control Measures',
    accentFrom: '#065f46',
    accentTo: '#047857',
  },
  {
    id: 'k3-iso-audit',
    title: 'Internal Audit Based on ISO 19011:2018',
    category: 'Safety & Health',
    year: '2024',
    client: 'Audit Training Center',
    summary:
      'Internal audit training based on ISO 19011:2018 guidelines for auditing management systems.',
    outcome: 'Qualified internal auditor for ISO-based management systems.',
    architecture: 'ISO 19011 · Internal Auditing · Management Systems · Audit Procedures',
    accentFrom: '#1e3a8a',
    accentTo: '#1e40af',
  },
  {
    id: 'k3-jsa',
    title: 'Job Safety Analysis (JSA)',
    category: 'Safety & Health',
    year: '2024',
    client: 'Work Safety Institute',
    summary:
      'Job Safety Analysis methodology training for identifying workplace hazards and developing safe work procedures.',
    outcome: 'Proficient in conducting JSA and creating safe work procedures.',
    architecture: 'Job Analysis · Hazard Identification · Safe Work Procedures · JSA Methodology',
    accentFrom: '#b91c1c',
    accentTo: '#dc2626',
  },
  {
    id: 'k3-loto',
    title: 'Lock Out Tag Out (LOTO)',
    category: 'Safety & Health',
    year: '2024',
    client: 'Energy Control Institute',
    summary:
      'LOTO procedures training for controlling hazardous energy during equipment maintenance and servicing.',
    outcome: 'Certified in LOTO procedures and energy control.',
    architecture: 'Energy Control · LOTO Procedures · Equipment Safety · Maintenance Safety',
    accentFrom: '#be123c',
    accentTo: '#e11d48',
  },
  {
    id: 'k3-mining-regulation',
    title: 'Mining Industry Safety Regulations',
    category: 'Safety & Health',
    year: '2024',
    client: 'Mining Regulatory Authority',
    summary:
      'Comprehensive training on occupational safety and health regulations specific to the mining industry.',
    outcome: 'Expert knowledge of mining safety regulations and compliance.',
    architecture: 'Mining Regulations · Safety Compliance · Regulatory Standards · Mine Safety Law',
    accentFrom: '#713f12',
    accentTo: '#854d0e',
  },
  {
    id: 'k3-oilgas-regulation',
    title: 'Oil & Gas Industry Safety Regulations',
    category: 'Safety & Health',
    year: '2024',
    client: 'Petroleum Safety Authority',
    summary:
      'Training on occupational safety and health regulations for the oil and gas industry.',
    outcome: 'Comprehensive understanding of petroleum industry safety regulations.',
    architecture: 'Petroleum Regulations · Industry Standards · Safety Compliance · Oil & Gas Law',
    accentFrom: '#78350f',
    accentTo: '#92400e',
  },
  {
    id: 'k3-permit-to-work',
    title: 'Permit to Work System',
    category: 'Safety & Health',
    year: '2024',
    client: 'Work Authorization Institute',
    summary:
      'Permit to Work system training for managing high-risk activities and ensuring work authorization procedures.',
    outcome: 'Qualified to implement and manage Permit to Work systems.',
    architecture: 'Work Permits · Authorization Procedures · High-Risk Activities · Work Control',
    accentFrom: '#0c4a6e',
    accentTo: '#0369a1',
  },
  {
    id: 'k3-smk3-awareness',
    title: 'SMK3 (PP 50/2012) Awareness',
    category: 'Safety & Health',
    year: '2024',
    client: 'K3 Compliance Center',
    summary:
      'Awareness training on Occupational Safety and Health Management System (SMK3) based on Government Regulation No. 50/2012.',
    outcome: 'Understanding of SMK3 requirements and implementation.',
    architecture: 'SMK3 Standards · Regulatory Awareness · Management Systems · PP 50/2012',
    accentFrom: '#059669',
    accentTo: '#10b981',
  },
  {
    id: 'k3-working-height',
    title: 'Working at Height Safety',
    category: 'Safety & Health',
    year: '2024',
    client: 'Height Safety Academy',
    summary:
      'Working at height safety training covering fall prevention, PPE usage, scaffolding safety, and height rescue procedures.',
    outcome: 'Certified in working at height safety and fall prevention.',
    architecture: 'Fall Prevention · Height Safety · PPE · Scaffolding Safety · Rescue Procedures',
    accentFrom: '#0369a1',
    accentTo: '#0ea5e9',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'Media Production',
    description:
      'Comprehensive expertise in film, television, and radio production from concept to final delivery. Skilled in cinematography, directing, editing, and broadcasting with hands-on experience in professional studio environments.',
    focus: 'Film · Television · Radio · Broadcasting · Video Editing',
  },
  {
    index: '02.',
    title: 'Visual Communication & Design',
    description:
      'Creative expertise in photography, graphic design, and visual storytelling. Specialized in branding, creating compelling visual content for digital and print media, and professional presentation design.',
    focus: 'Photography · Graphic Design · Branding · Visual Identity · Public Speaking',
  },
  {
    index: '03.',
    title: 'Digital Marketing & Communication',
    description:
      'Strategic digital marketing skills combined with professional communication expertise. Proficient in social media marketing, content strategy, SEO, and effective business communication across multiple channels.',
    focus: 'Digital Marketing · SEO · Social Media · Public Speaking · Business Communication',
  },
  {
    index: '04.',
    title: 'Occupational Safety & Health (K3)',
    description:
      'Certified Ahli K3 Umum with extensive training in workplace safety management, risk assessment, emergency response, and regulatory compliance. Specialized knowledge across multiple industries including mining, oil & gas, and healthcare.',
    focus: 'K3 Certification · Risk Assessment · Emergency Response · Safety Management · ISO Standards',
  },
];
