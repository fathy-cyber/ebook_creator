import { AdvancedDesignState, ColorPalette, FontPairing, AnyElement, TextElement } from './types';

export type TemplateCategory = 
  | 'modern' 
  | 'classic' 
  | 'academic' 
  | 'creative' 
  | 'business' 
  | 'fiction' 
  | 'technical' 
  | 'magazine';

export interface TemplateDefinition {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  colorPalette: ColorPalette;
  fontPairing: FontPairing;
  backgroundColor: string;
  sampleElements: AnyElement[];
  previewImage?: string;
  useCase: string;
}

// Helper function to create a text element
function createTextElement(
  id: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontFamily: string,
  fontSize: number,
  color: string,
  headingLevel: 'h1' | 'h2' | 'h3' | 'body' = 'body',
  alignment: 'left' | 'center' | 'right' | 'justify' = 'left',
  bold: boolean = false
): TextElement {
  return {
    id,
    type: 'text',
    content,
    position: { x, y },
    size: { width, height },
    zIndex: 1,
    fontFamily,
    fontSize,
    color,
    bold,
    italic: false,
    underline: false,
    strikethrough: false,
    alignment,
    lineHeight: 1.6,
    headingLevel,
    indentLeft: 0,
    indentRight: 0,
  };
}

// Template Library
export const templateLibrary: TemplateDefinition[] = [
  // MODERN PROFESSIONAL
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    category: 'modern',
    description: 'Clean, minimalist design with modern typography and ample white space',
    useCase: 'Perfect for contemporary non-fiction, self-help books, and modern business content',
    backgroundColor: '#ffffff',
    colorPalette: {
      primary: '#2563eb',
      secondary: '#64748b',
      accent: '#3b82f6',
      background: '#ffffff',
      text: '#1e293b',
    },
    fontPairing: {
      title: 'Inter',
      body: 'Inter',
      displayName: 'Modern Sans',
    },
    sampleElements: [
      createTextElement('template-title', 'Chapter Title', 24, 60, 402, 50, 'Inter', 32, '#2563eb', 'h1', 'left', true),
      createTextElement('template-body', 'Your content will appear here with clean, modern styling perfect for contemporary publications.', 24, 130, 402, 400, 'Inter', 14, '#1e293b', 'body', 'left', false),
    ],
  },
  
  // MODERN BOLD
  {
    id: 'modern-bold',
    name: 'Modern Bold',
    category: 'modern',
    description: 'Bold typography with vibrant colors and strong visual hierarchy',
    useCase: 'Ideal for motivational books, entrepreneurship guides, and impactful content',
    backgroundColor: '#0f172a',
    colorPalette: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      accent: '#f97316',
      background: '#0f172a',
      text: '#f8fafc',
    },
    fontPairing: {
      title: 'Poppins',
      body: 'Open Sans',
      displayName: 'Bold Impact',
    },
    sampleElements: [
      createTextElement('template-title', 'CHAPTER TITLE', 24, 80, 402, 60, 'Poppins', 36, '#f59e0b', 'h1', 'center', true),
      createTextElement('template-body', 'This bold design commands attention and delivers powerful messages with impact.', 24, 160, 402, 380, 'Open Sans', 14, '#f8fafc', 'body', 'left', false),
    ],
  },

  // CLASSIC ELEGANCE
  {
    id: 'classic-elegant',
    name: 'Classic Elegant',
    category: 'classic',
    description: 'Timeless elegance with traditional serif fonts and refined spacing',
    useCase: 'Best for literary fiction, memoirs, and traditional narratives',
    backgroundColor: '#fefce8',
    colorPalette: {
      primary: '#78350f',
      secondary: '#a16207',
      accent: '#ca8a04',
      background: '#fefce8',
      text: '#422006',
    },
    fontPairing: {
      title: 'Playfair Display',
      body: 'Lora',
      displayName: 'Classic Elegance',
    },
    sampleElements: [
      createTextElement('template-title', 'Chapter One', 24, 100, 402, 50, 'Playfair Display', 28, '#78350f', 'h1', 'center', false),
      createTextElement('template-body', 'In a time long past, stories were told with elegance and grace. This classic design honors that tradition.', 24, 170, 402, 370, 'Lora', 13, '#422006', 'body', 'justify', false),
    ],
  },

  // CLASSIC TRADITIONAL
  {
    id: 'classic-traditional',
    name: 'Classic Traditional',
    category: 'classic',
    description: 'Traditional book layout with centered titles and justified text',
    useCase: 'Perfect for classic literature, history books, and formal publications',
    backgroundColor: '#fffbeb',
    colorPalette: {
      primary: '#1e3a8a',
      secondary: '#334155',
      accent: '#3b82f6',
      background: '#fffbeb',
      text: '#1e293b',
    },
    fontPairing: {
      title: 'Merriweather',
      body: 'Merriweather',
      displayName: 'Traditional Serif',
    },
    sampleElements: [
      createTextElement('template-title', 'Chapter Title', 24, 120, 402, 40, 'Merriweather', 24, '#1e3a8a', 'h1', 'center', true),
      createTextElement('template-body', 'The traditional approach to book design never goes out of style. With justified alignment and classic serifs, your content will have timeless appeal.', 24, 180, 402, 360, 'Merriweather', 13, '#1e293b', 'body', 'justify', false),
    ],
  },

  // ACADEMIC FORMAL
  {
    id: 'academic-formal',
    name: 'Academic Formal',
    category: 'academic',
    description: 'Professional academic layout with structured hierarchy',
    useCase: 'Designed for textbooks, research papers, and educational materials',
    backgroundColor: '#f8fafc',
    colorPalette: {
      primary: '#0f172a',
      secondary: '#475569',
      accent: '#1e40af',
      background: '#f8fafc',
      text: '#1e293b',
    },
    fontPairing: {
      title: 'Roboto',
      body: 'Roboto',
      displayName: 'Academic Clean',
    },
    sampleElements: [
      createTextElement('template-title', '1. Introduction', 24, 80, 402, 40, 'Roboto', 26, '#0f172a', 'h1', 'left', true),
      createTextElement('template-body', 'Academic content requires clarity and structure. This template provides professional formatting ideal for educational and research materials.', 24, 140, 402, 400, 'Roboto', 13, '#1e293b', 'body', 'justify', false),
    ],
  },

  // ACADEMIC RESEARCH
  {
    id: 'academic-research',
    name: 'Academic Research',
    category: 'academic',
    description: 'Structured layout optimized for technical and research content',
    useCase: 'Perfect for dissertations, technical papers, and scholarly works',
    backgroundColor: '#ffffff',
    colorPalette: {
      primary: '#0c4a6e',
      secondary: '#64748b',
      accent: '#0284c7',
      background: '#ffffff',
      text: '#0f172a',
    },
    fontPairing: {
      title: 'Source Sans Pro',
      body: 'Source Serif Pro',
      displayName: 'Research Professional',
    },
    sampleElements: [
      createTextElement('template-title', 'Chapter 1: Research Methods', 24, 70, 402, 50, 'Source Sans Pro', 24, '#0c4a6e', 'h1', 'left', true),
      createTextElement('template-body', 'This structured approach presents research findings with clarity and academic rigor. Ideal for technical and scholarly publications.', 24, 140, 402, 400, 'Source Serif Pro', 13, '#0f172a', 'body', 'left', false),
    ],
  },

  // CREATIVE ARTISTIC
  {
    id: 'creative-artistic',
    name: 'Creative Artistic',
    category: 'creative',
    description: 'Bold, artistic design with creative typography and vibrant colors',
    useCase: 'Great for creative non-fiction, art books, and innovative content',
    backgroundColor: '#fdf2f8',
    colorPalette: {
      primary: '#be185d',
      secondary: '#e879f9',
      accent: '#d946ef',
      background: '#fdf2f8',
      text: '#831843',
    },
    fontPairing: {
      title: 'Montserrat',
      body: 'Nunito',
      displayName: 'Creative Flow',
    },
    sampleElements: [
      createTextElement('template-title', 'CREATIVE CHAPTER', 24, 70, 402, 60, 'Montserrat', 32, '#be185d', 'h1', 'left', true),
      createTextElement('template-body', 'Express your creativity with this bold, artistic design that breaks conventions and captures attention.', 24, 150, 402, 390, 'Nunito', 14, '#831843', 'body', 'left', false),
    ],
  },

  // BUSINESS PROFESSIONAL
  {
    id: 'business-professional',
    name: 'Business Professional',
    category: 'business',
    description: 'Corporate-friendly design with professional aesthetics',
    useCase: 'Ideal for business books, corporate reports, and professional guides',
    backgroundColor: '#f0f9ff',
    colorPalette: {
      primary: '#0369a1',
      secondary: '#475569',
      accent: '#0891b2',
      background: '#f0f9ff',
      text: '#0f172a',
    },
    fontPairing: {
      title: 'Raleway',
      body: 'Open Sans',
      displayName: 'Business Clean',
    },
    sampleElements: [
      createTextElement('template-title', 'Strategic Planning', 24, 90, 402, 45, 'Raleway', 28, '#0369a1', 'h1', 'left', true),
      createTextElement('template-body', 'Professional business content deserves a clean, corporate design that conveys trust and expertise.', 24, 155, 402, 385, 'Open Sans', 13, '#0f172a', 'body', 'left', false),
    ],
  },

  // BUSINESS EXECUTIVE
  {
    id: 'business-executive',
    name: 'Business Executive',
    category: 'business',
    description: 'Premium executive style with sophisticated design elements',
    useCase: 'Perfect for leadership books, executive guides, and premium business content',
    backgroundColor: '#fafaf9',
    colorPalette: {
      primary: '#1c1917',
      secondary: '#78716c',
      accent: '#a8a29e',
      background: '#fafaf9',
      text: '#292524',
    },
    fontPairing: {
      title: 'Crimson Text',
      body: 'Source Sans Pro',
      displayName: 'Executive Premium',
    },
    sampleElements: [
      createTextElement('template-title', 'Executive Summary', 24, 100, 402, 50, 'Crimson Text', 30, '#1c1917', 'h1', 'left', true),
      createTextElement('template-body', 'A sophisticated design for high-level business content that commands respect and attention.', 24, 170, 402, 370, 'Source Sans Pro', 13, '#292524', 'body', 'left', false),
    ],
  },

  // FICTION NARRATIVE
  {
    id: 'fiction-narrative',
    name: 'Fiction Narrative',
    category: 'fiction',
    description: 'Immersive design for storytelling with reader-friendly layout',
    useCase: 'Perfect for novels, short stories, and narrative fiction',
    backgroundColor: '#fef3c7',
    colorPalette: {
      primary: '#713f12',
      secondary: '#92400e',
      accent: '#b45309',
      background: '#fef3c7',
      text: '#451a03',
    },
    fontPairing: {
      title: 'Libre Baskerville',
      body: 'Crimson Pro',
      displayName: 'Story Classic',
    },
    sampleElements: [
      createTextElement('template-title', 'Chapter One', 24, 110, 402, 45, 'Libre Baskerville', 26, '#713f12', 'h1', 'center', false),
      createTextElement('template-body', 'The art of storytelling comes alive with this classic fiction layout, designed to keep readers immersed in your narrative world.', 24, 175, 402, 365, 'Crimson Pro', 13, '#451a03', 'body', 'justify', false),
    ],
  },

  // TECHNICAL MANUAL
  {
    id: 'technical-manual',
    name: 'Technical Manual',
    category: 'technical',
    description: 'Structured technical layout with clear hierarchy and readability',
    useCase: 'Best for technical documentation, manuals, and instructional guides',
    backgroundColor: '#f1f5f9',
    colorPalette: {
      primary: '#1e40af',
      secondary: '#64748b',
      accent: '#3b82f6',
      background: '#f1f5f9',
      text: '#0f172a',
    },
    fontPairing: {
      title: 'IBM Plex Sans',
      body: 'IBM Plex Sans',
      displayName: 'Technical Clear',
    },
    sampleElements: [
      createTextElement('template-title', '3.1 Installation Guide', 24, 75, 402, 45, 'IBM Plex Sans', 24, '#1e40af', 'h1', 'left', true),
      createTextElement('template-body', 'Clear, structured technical content with excellent readability. Perfect for step-by-step instructions and documentation.', 24, 140, 402, 400, 'IBM Plex Sans', 13, '#0f172a', 'body', 'left', false),
    ],
  },

  // MAGAZINE STYLE
  {
    id: 'magazine-modern',
    name: 'Magazine Modern',
    category: 'magazine',
    description: 'Dynamic magazine-style layout with modern aesthetics',
    useCase: 'Great for lifestyle content, how-to guides, and modern publications',
    backgroundColor: '#ffffff',
    colorPalette: {
      primary: '#dc2626',
      secondary: '#64748b',
      accent: '#f97316',
      background: '#ffffff',
      text: '#18181b',
    },
    fontPairing: {
      title: 'Oswald',
      body: 'Open Sans',
      displayName: 'Magazine Dynamic',
    },
    sampleElements: [
      createTextElement('template-title', 'FEATURE STORY', 24, 60, 402, 55, 'Oswald', 36, '#dc2626', 'h1', 'left', true),
      createTextElement('template-body', 'Bring your content to life with this dynamic magazine-style design that engages readers with bold typography and modern layout.', 24, 135, 402, 405, 'Open Sans', 14, '#18181b', 'body', 'left', false),
    ],
  },
];

// Category metadata
export const templateCategories = [
  { id: 'modern', name: 'Modern', description: 'Contemporary designs with clean aesthetics' },
  { id: 'classic', name: 'Classic', description: 'Timeless elegance and traditional layouts' },
  { id: 'academic', name: 'Academic', description: 'Professional formats for educational content' },
  { id: 'creative', name: 'Creative', description: 'Bold, artistic designs that stand out' },
  { id: 'business', name: 'Business', description: 'Corporate-friendly professional layouts' },
  { id: 'fiction', name: 'Fiction', description: 'Reader-friendly designs for storytelling' },
  { id: 'technical', name: 'Technical', description: 'Structured layouts for documentation' },
  { id: 'magazine', name: 'Magazine', description: 'Dynamic layouts with visual impact' },
];

// Helper function to apply template to design state
export function applyTemplateToState(
  template: TemplateDefinition,
  currentContent: string,
  pageIndex: number
): AdvancedDesignState {
  // Clone sample elements and update with actual content
  const updatedElements = template.sampleElements.map((el, idx) => {
    if (el.type === 'text' && el.id === 'template-body') {
      return {
        ...el,
        id: `element-${pageIndex}-${idx}`,
        content: currentContent,
      };
    }
    return {
      ...el,
      id: `element-${pageIndex}-${idx}`,
    };
  });

  return {
    elements: updatedElements,
    selectedElementId: null,
    backgroundColor: template.backgroundColor,
    template: 'modern',
    colorPalette: template.colorPalette,
    fontPairing: template.fontPairing,
    gridEnabled: true,
    snapToGrid: true,
    aiStyleApplied: false,
  };
}
