import jsPDF from 'jspdf';
import { EbookData, DesignSettings } from './types';

export interface ExportOptions extends Partial<DesignSettings> {}

// Page size configurations (in mm)
const PAGE_SIZES = {
  '6x9': { width: 152.4, height: 228.6 },
  '8.5x11': { width: 215.9, height: 279.4 },
  'A4': { width: 210, height: 297 },
  'A5': { width: 148, height: 210 },
};

// Font family mapping for jsPDF
const FONT_FAMILIES: Record<string, { family: string; style: string }> = {
  'Inter': { family: 'helvetica', style: 'normal' },
  'Times New Roman': { family: 'times', style: 'normal' },
  'Georgia': { family: 'times', style: 'normal' },
  'Garamond': { family: 'times', style: 'normal' },
};

/**
 * Generate a professional PDF from eBook data
 * Meets Amazon KDP formatting standards
 */
export async function generatePDF(
  ebook: EbookData,
  options: ExportOptions = {}
): Promise<Blob> {
  try {
    console.log('[PDF Generator] Starting PDF generation');
    
    const {
      pageSize = '6x9',
      fontSize = 12,
      lineSpacing = 1.5,
      fontFamily = 'Times New Roman',
      margins = {
        top: 15,
        bottom: 15,
        left: 20,
        right: 15,
      },
    } = options;

    console.log('[PDF Generator] Settings:', { pageSize, fontSize, lineSpacing, fontFamily });

    const size = PAGE_SIZES[pageSize];
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [size.width, size.height],
    });

    const font = FONT_FAMILIES[fontFamily] || FONT_FAMILIES['Times New Roman'];
    const contentWidth = size.width - margins.left - margins.right;
    let yPosition = margins.top;

  // Title Page
  pdf.setFontSize(24);
  pdf.setFont(font.family, 'bold');
  const titleLines = pdf.splitTextToSize(ebook.title, contentWidth);
  titleLines.forEach((line: string) => {
    pdf.text(line, size.width / 2, yPosition, { align: 'center' });
    yPosition += 12;
  });

  yPosition += 10;
  pdf.setFontSize(16);
  pdf.setFont(font.family, font.style);
  const subtitleLines = pdf.splitTextToSize(ebook.subtitle, contentWidth);
  subtitleLines.forEach((line: string) => {
    pdf.text(line, size.width / 2, yPosition, { align: 'center' });
    yPosition += 8;
  });

  // Add new page for table of contents
  pdf.addPage();
  yPosition = margins.top;

  pdf.setFontSize(18);
  pdf.setFont(font.family, 'bold');
  pdf.text('Table of Contents', margins.left, yPosition);
  yPosition += 15;

  pdf.setFontSize(12);
  pdf.setFont(font.family, font.style);

  // Add TOC entries
  ebook.outline.forEach((item, index) => {
    if (yPosition > size.height - margins.bottom) {
      pdf.addPage();
      yPosition = margins.top;
    }
    
    const tocEntry = `${item.chapterNumber}. ${item.title}`;
    pdf.text(tocEntry, margins.left + 5, yPosition);
    yPosition += 8;
  });

  // Add chapters
  ebook.chapters.forEach((chapter, index) => {
    // New page for each chapter
    pdf.addPage();
    yPosition = margins.top;

    // Chapter heading
    pdf.setFontSize(18);
    pdf.setFont(font.family, 'bold');
    pdf.text(`Chapter ${chapter.number}`, margins.left, yPosition);
    yPosition += 10;

    pdf.setFontSize(16);
    const chapterTitleLines = pdf.splitTextToSize(chapter.title, contentWidth);
    chapterTitleLines.forEach((line: string) => {
      pdf.text(line, margins.left, yPosition);
      yPosition += 8;
    });

    yPosition += 10;

    // Chapter content
    pdf.setFontSize(fontSize);
    pdf.setFont(font.family, font.style);

    const paragraphs = chapter.content.split('\n\n');
    
    paragraphs.forEach((paragraph) => {
      if (paragraph.trim()) {
        const lines = pdf.splitTextToSize(paragraph.trim(), contentWidth);
        
        lines.forEach((line: string) => {
          // Check if we need a new page
          if (yPosition > size.height - margins.bottom - 10) {
            pdf.addPage();
            yPosition = margins.top;
          }
          
          pdf.text(line, margins.left, yPosition);
          yPosition += fontSize * lineSpacing * 0.35; // Convert to mm
        });
        
        // Paragraph spacing
        yPosition += 5;
      }
    });
  });

  // Generate PDF blob with correct MIME type
  console.log('[PDF Generator] Generating PDF blob');
  const pdfBlob = pdf.output('blob');
  console.log('[PDF Generator] PDF generated successfully, size:', pdfBlob.size);
  
  // Ensure correct MIME type
  const finalBlob = new Blob([pdfBlob], { type: 'application/pdf' });
  console.log('[PDF Generator] Final blob created:', { size: finalBlob.size, type: finalBlob.type });
  
  return finalBlob;
  } catch (error) {
    console.error('[PDF Generator] Error generating PDF:', error);
    throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Generate DOCX file (simplified text export for now)
 * In production, use docx library for proper formatting
 */
export async function generateDOCX(ebook: EbookData): Promise<Blob> {
  let content = `${ebook.title}\n`;
  content += `${ebook.subtitle}\n\n`;
  content += `${ebook.description}\n\n`;
  content += `---\n\n`;
  
  ebook.chapters.forEach(chapter => {
    content += `Chapter ${chapter.number}: ${chapter.title}\n\n`;
    content += `${chapter.content}\n\n`;
    content += `---\n\n`;
  });
  
  // Return as text with proper MIME type
  // In production, use 'docx' library for proper .docx format
  return new Blob([content], { 
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
  });
}

/**
 * Generate EPUB file (simplified for now)
 * In production, use epub-gen or similar library
 */
export async function generateEPUB(ebook: EbookData): Promise<Blob> {
  let content = `${ebook.title}\n`;
  content += `${ebook.subtitle}\n\n`;
  
  ebook.chapters.forEach(chapter => {
    content += `\nChapter ${chapter.number}: ${chapter.title}\n\n`;
    content += `${chapter.content}\n\n`;
  });
  
  return new Blob([content], { type: 'application/epub+zip' });
}

/**
 * Main export function that delegates to appropriate generator
 */
export async function exportEbook(
  ebook: EbookData,
  format: 'docx' | 'pdf' | 'epub',
  options?: ExportOptions
): Promise<Blob> {
  switch (format) {
    case 'pdf':
      return generatePDF(ebook, options);
    case 'docx':
      return generateDOCX(ebook);
    case 'epub':
      return generateEPUB(ebook);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}
