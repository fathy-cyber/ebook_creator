export interface Project {
  id: string;
  projectName: string;
  topic: string;
  tone: string;
  targetAudience: string;
  language: string;
  status: 'draft' | 'generating' | 'complete';
  createdAt: string;
  updatedAt: string;
}

export interface EbookData {
  id: string;
  projectId: string;
  title: string;
  subtitle: string;
  description: string;
  authorBio: string;
  tone?: string;
  metadata: {
    keywords: string[];
    category: string;
    readabilityScore?: number;
  };
  chapters: Chapter[];
  outline: OutlineItem[];
  coverPrompt: string;
  promotionalContent: string;
  wordCount: number;
  chapterCount: number;
  alternativeTitles?: string[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  content: string;
  wordCount: number;
}

export interface OutlineItem {
  id: string;
  chapterNumber: number;
  title: string;
  sections: string[];
  estimatedLength: number;
}

export interface GenerationProgress {
  stage: 'title' | 'outline' | 'chapters' | 'metadata' | 'complete';
  status: 'pending' | 'generating' | 'complete' | 'error';
  progress: number;
  errorMessage?: string;
}

export type TabType = 'book-info' | 'outline' | 'chapters' | 'design-preview' | 'export';

export type ToneOption = 'professional' | 'friendly' | 'motivational' | 'educational';
export type AudienceOption = 'entrepreneurs' | 'students' | 'beginners' | 'experts';
export type LanguageOption = 'English' | 'Spanish' | 'French' | 'German';

export interface ExportFormat {
  type: 'docx' | 'pdf' | 'epub';
  name: string;
  description: string;
  icon: string;
}

export interface KDPCompliance {
  hasValidFormat: boolean;
  hasValidWordCount: boolean;
  hasValidChapterStructure: boolean;
  hasNoPlagiarism: boolean;
  overall: boolean;
}

export interface DesignSettings {
  pageSize: '6x9' | '8.5x11' | 'A4' | 'A5';
  fontFamily: string;
  fontSize: number;
  lineSpacing: number;
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  canvasState?: AdvancedDesignState; // Optional canvas state for advanced design export
}

// Advanced Design Editor Types
export type ElementType = 'text' | 'image' | 'shape';
export type ShapeType = 'rectangle' | 'circle' | 'line' | 'arrow';
export type TextAlignment = 'left' | 'center' | 'right' | 'justify';
export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'body';
export type LayoutPreset = 'classic' | 'modern' | 'elegant';

export interface CanvasElement {
  id: string;
  type: ElementType;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  locked?: boolean;
}

export interface TextElement extends CanvasElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  backgroundColor?: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  alignment: TextAlignment;
  lineHeight: number;
  headingLevel: HeadingLevel;
  listStyle?: 'bullet' | 'numbered' | null;
  indentLeft: number;
  indentRight: number;
}

export interface ImageElement extends CanvasElement {
  type: 'image';
  src: string;
  alt: string;
  fit: 'contain' | 'cover' | 'fill';
  scale?: number; // Zoom level (1 = 100%, 1.5 = 150%, etc.)
  rotation?: number; // Rotation in degrees (0-360)
}

export interface ShapeElement extends CanvasElement {
  type: 'shape';
  shapeType: ShapeType;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
}

export type AnyElement = TextElement | ImageElement | ShapeElement;

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export interface FontPairing {
  title: string;
  body: string;
  displayName: string;
}

export interface AIStyleRecommendation {
  colorPalette: ColorPalette;
  fontPairing: FontPairing;
  layoutSuggestions: string[];
  margins: { top: number; bottom: number; left: number; right: number };
  chapterHeaderStyle?: string;
}

export interface AdvancedDesignState {
  elements: AnyElement[];
  selectedElementId: string | null;
  backgroundColor: string;
  template: LayoutPreset;
  colorPalette: ColorPalette;
  fontPairing: FontPairing;
  gridEnabled: boolean;
  snapToGrid: boolean;
  aiStyleApplied: boolean;
}

export interface EditHistoryItem {
  timestamp: number;
  state: AdvancedDesignState;
  description: string;
}
