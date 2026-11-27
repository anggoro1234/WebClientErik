export type ProjectCategory = 'All' | 'Residential' | 'Commercial' | 'Renovation' | 'Remodeling';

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
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  focus: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'oakridge-residence',
    title: 'Oakridge Residence — Custom Home Build',
    category: 'Residential',
    year: '2026',
    client: 'Daniel & Sarah Mitchell',
    summary:
      'Full custom 4,200 sq ft single-family residence with open-concept living, chef\'s kitchen, and finished basement. Built with sustainable materials and energy-efficient systems throughout.',
    outcome: 'Completed 3 weeks ahead of schedule with zero change orders and LEED Silver certification.',
    architecture: 'Custom framing · SIPs insulation · Anderson windows · Radiant floor heating',
    accentFrom: '#f59e0b',
    accentTo: '#fb923c',
  },
  {
    id: 'meridian-office',
    title: 'Meridian Plaza — Commercial Office Fit-out',
    category: 'Commercial',
    year: '2026',
    client: 'Meridian Financial Group',
    summary:
      '12,000 sq ft commercial office renovation including demo, new partitions, HVAC upgrades, lighting, and complete IT infrastructure for a growing financial services firm.',
    outcome: 'Delivered on tight 8-week timeline to meet lease commencement date. Client realized 20% energy cost reduction.',
    architecture: 'Steel stud framing · Commercial HVAC · LED lighting · Low-voltage cabling',
    accentFrom: '#fbbf24',
    accentTo: '#fde047',
  },
  {
    id: 'downtown-loft',
    title: 'Downtown Loft — Historic Renovation',
    category: 'Renovation',
    year: '2025',
    client: 'Riverfront Development LLC',
    summary:
      'Adaptive reuse of a 1920s warehouse into luxury residential lofts. Preserved original brick walls and timber beams while modernizing all mechanical, electrical, and plumbing systems.',
    outcome: 'Preserved 90% of original historic fabric. All 8 loft units pre-leased before certificate of occupancy.',
    architecture: 'Historic preservation · Structural reinforcement · MEP modernization · Period-appropriate finishes',
    accentFrom: '#f97316',
    accentTo: '#ea580c',
  },
  {
    id: 'suburban-remodel',
    title: 'Maple Street — Whole-House Remodel',
    category: 'Remodeling',
    year: '2025',
    client: 'Jennifer & Mark Thompson',
    summary:
      'Complete gut renovation of a 1970s ranch home including new kitchen, bathrooms, flooring, windows, and exterior siding. Opened floor plan for modern living.',
    outcome: 'Increased home appraised value by 35%. Family now enjoys open-concept living with indoor-outdoor flow.',
    architecture: 'Load-bearing wall removal · New kitchen & baths · Hardwood floors · Anderson 400 Series windows',
    accentFrom: '#f59e0b',
    accentTo: '#ec4899',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'New Home Construction',
    description:
      'Custom-built residential homes from foundation to finish. We work with architects and homeowners to create durable, energy-efficient homes tailored to your lifestyle and budget.',
    focus: 'Custom Homes · Site Prep · Framing · Finishes',
  },
  {
    index: '02.',
    title: 'Commercial Construction',
    description:
      'Office fit-outs, retail build-outs, and light commercial projects delivered on schedule and within budget. Experienced with local permitting and code compliance.',
    focus: 'Office Fit-outs · Retail · Light Commercial · Permitting',
  },
  {
    index: '03.',
    title: 'Renovation & Remodeling',
    description:
      'Whole-house remodels, kitchen and bath renovations, basement finishing, and historic restorations that add real value to your property.',
    focus: 'Kitchens · Baths · Basements · Historic Preservation',
  },
];
