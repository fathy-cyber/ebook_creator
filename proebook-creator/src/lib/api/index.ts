import { EbookData, Project, GenerationProgress, DesignSettings } from '../types';
import { supabase, isBackendAvailable } from '../supabase';
import { generatePDF, generateDOCX, generateEPUB } from '../exportUtils';

// API implementation that works with both mock and real backend
export const api = {
  // Generate eBook from topic
  async generateEbook(data: {
    topic: string;
    tone: string;
    targetAudience: string;
    language: string;
  }): Promise<{ project: Project; ebook: EbookData }> {
    // Check if backend is available
    const backendAvailable = await isBackendAvailable();

    if (backendAvailable) {
      // Use real Supabase edge function
      return await this.generateEbookReal(data);
    } else {
      // Fallback to mock data
      return await this.generateEbookMock(data);
    }
  },

  // Real backend implementation
  async generateEbookReal(data: {
    topic: string;
    tone: string;
    targetAudience: string;
    language: string;
  }): Promise<{ project: Project; ebook: EbookData }> {
    try {
      const { data: result, error } = await supabase.functions.invoke('generate-ebook', {
        body: {
          topic: data.topic,
          tone: data.tone,
          targetAudience: data.targetAudience,
          language: data.language,
        },
      });

      if (error) throw error;

      // Fetch project data
      const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .eq('id', result.data.projectId)
        .maybeSingle();

      if (!projects) throw new Error('Project not found');

      const project: Project = {
        id: projects.id,
        projectName: projects.project_name,
        topic: projects.topic,
        tone: projects.tone,
        targetAudience: projects.target_audience,
        language: projects.language,
        status: projects.status,
        createdAt: projects.created_at,
        updatedAt: projects.updated_at,
      };

      // Map ebook data
      const ebookData = result.data.ebook;
      const ebook: EbookData = {
        id: ebookData.id,
        projectId: ebookData.project_id,
        title: ebookData.title,
        subtitle: ebookData.subtitle,
        description: ebookData.description,
        authorBio: ebookData.author_bio || '',
        metadata: ebookData.metadata,
        chapters: ebookData.chapters,
        outline: ebookData.outline,
        coverPrompt: ebookData.cover_prompt,
        promotionalContent: ebookData.promotional_content,
        wordCount: ebookData.word_count,
        chapterCount: ebookData.chapter_count,
        alternativeTitles: ebookData.alternative_titles,
      };

      return { project, ebook };
    } catch (error) {
      console.error('Real backend generation failed:', error);
      // Fallback to mock on error
      return await this.generateEbookMock(data);
    }
  },

  // Mock backend implementation (for demonstration)
  async generateEbookMock(data: {
    topic: string;
    tone: string;
    targetAudience: string;
    language: string;
  }): Promise<{ project: Project; ebook: EbookData }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const projectId = crypto.randomUUID();
    const ebookId = crypto.randomUUID();

    const project: Project = {
      id: projectId,
      projectName: `eBook: ${data.topic}`,
      topic: data.topic,
      tone: data.tone,
      targetAudience: data.targetAudience,
      language: data.language,
      status: 'complete',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const ebook: EbookData = {
      id: ebookId,
      projectId,
      title: `The Complete Guide to ${data.topic}`,
      subtitle: `Master ${data.topic} with Proven Strategies and Insights`,
      description: `This comprehensive guide explores ${data.topic} in depth, providing readers with actionable insights and practical strategies. Whether you're just starting out or looking to deepen your expertise, this book offers valuable knowledge that can transform your approach to ${data.topic}.`,
      authorBio: 'An experienced author and expert in the field, dedicated to sharing knowledge and helping readers achieve their goals.',
      metadata: {
        keywords: [data.topic, 'guide', 'strategies', 'success', 'practical'],
        category: 'Self-Help',
        readabilityScore: 75,
      },
      chapters: generateMockChapters(data.topic),
      outline: generateMockOutline(data.topic),
      coverPrompt: `Professional book cover for "${data.topic}" featuring modern, clean design with bold typography`,
      promotionalContent: `Discover the secrets to mastering ${data.topic}. This essential guide provides everything you need to succeed.`,
      wordCount: 12500,
      chapterCount: 10,
      alternativeTitles: [
        `Mastering ${data.topic}: A Comprehensive Guide`,
        `${data.topic} Success: Strategies That Work`,
        `The Essential ${data.topic} Handbook`,
      ],
    };

    return { project, ebook };
  },

  // Get generation progress
  async getGenerationProgress(projectId: string): Promise<GenerationProgress> {
    const backendAvailable = await isBackendAvailable();

    if (backendAvailable) {
      try {
        const { data: result, error } = await supabase.functions.invoke('check-progress', {
          body: { projectId },
        });

        if (error) throw error;

        return {
          stage: result.data.stage,
          status: result.data.status,
          progress: result.data.progress,
          errorMessage: result.data.error_message,
        };
      } catch (error) {
        console.error('Failed to get progress:', error);
      }
    }

    // Fallback to mock
    return {
      stage: 'complete',
      status: 'complete',
      progress: 100,
    };
  },

  // Export eBook
  async exportEbook(
    ebookId: string, 
    format: 'docx' | 'pdf' | 'epub', 
    ebookData?: EbookData,
    designSettings?: DesignSettings
  ): Promise<Blob> {
    console.log('[Export] Starting export:', { format, hasEbookData: !!ebookData, designSettings });
    
    // Always use client-side generation for now since backend is unavailable
    // This ensures exports work immediately without backend dependency
    
    try {
      // Simulate processing delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Ensure we have ebook data
      if (!ebookData) {
        throw new Error('No eBook data provided for export');
      }
      
      console.log('[Export] Generating', format.toUpperCase(), 'with design settings');
      
      // Generate the appropriate format with design settings
      let blob: Blob;
      switch (format) {
        case 'pdf':
          blob = await generatePDF(ebookData, designSettings);
          break;
        case 'docx':
          blob = await generateDOCX(ebookData);
          break;
        case 'epub':
          blob = await generateEPUB(ebookData);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }
      
      console.log('[Export] Generated blob:', { size: blob.size, type: blob.type });
      
      // Verify blob has content
      if (blob.size === 0) {
        throw new Error('Generated file is empty');
      }
      
      return blob;
    } catch (error) {
      console.error('[Export] Export failed:', error);
      throw new Error(`Failed to export ${format.toUpperCase()}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  // Update eBook data
  async updateEbook(ebookId: string, updates: Partial<EbookData>): Promise<EbookData> {
    const backendAvailable = await isBackendAvailable();

    if (backendAvailable) {
      try {
        const { data, error } = await supabase
          .from('ebooks')
          .update({
            title: updates.title,
            subtitle: updates.subtitle,
            description: updates.description,
            updated_at: new Date().toISOString(),
          })
          .eq('id', ebookId)
          .select()
          .maybeSingle();

        if (error) throw error;
        if (!data) throw new Error('eBook not found');

        return {
          id: data.id,
          projectId: data.project_id,
          title: data.title,
          subtitle: data.subtitle,
          description: data.description,
          authorBio: data.author_bio,
          metadata: data.metadata,
          chapters: data.chapters,
          outline: data.outline,
          coverPrompt: data.cover_prompt,
          promotionalContent: data.promotional_content,
          wordCount: data.word_count,
          chapterCount: data.chapter_count,
          alternativeTitles: data.alternative_titles,
        };
      } catch (error) {
        console.error('Update failed:', error);
      }
    }

    // Fallback to returning updates
    await new Promise(resolve => setTimeout(resolve, 500));
    return { ...updates } as EbookData;
  },

  // Humanize chapter content to bypass AI detection
  async humanizeChapter(chapterId: string, content: string): Promise<string> {
    const backendAvailable = await isBackendAvailable();

    if (backendAvailable) {
      try {
        const { data: result, error } = await supabase.functions.invoke('humanize-content', {
          body: { chapterId, content },
        });

        if (error) throw error;
        return result.data.humanizedContent;
      } catch (error) {
        console.error('Humanization failed:', error);
      }
    }

    // Fallback to client-side humanization
    await new Promise(resolve => setTimeout(resolve, 2000));
    return humanizeContentMock(content);
  },
};

// Helper functions for mock data
function generateMockChapters(topic: string) {
  const chapters = [];
  const chapterTitles = [
    'Introduction',
    'Understanding the Fundamentals',
    'Getting Started',
    'Building Your Foundation',
    'Advanced Techniques',
    'Common Challenges and Solutions',
    'Best Practices',
    'Real-World Applications',
    'Future Trends',
    'Conclusion',
  ];

  for (let i = 0; i < 10; i++) {
    chapters.push({
      id: crypto.randomUUID(),
      number: i + 1,
      title: chapterTitles[i],
      content: `This chapter explores ${chapterTitles[i].toLowerCase()} in the context of ${topic}.\n\n${generateMockParagraphs(5)}`,
      wordCount: Math.floor(1200 + Math.random() * 300),
    });
  }

  return chapters;
}

function generateMockOutline(topic: string) {
  const outline = [];
  const chapterTitles = [
    'Introduction',
    'Understanding the Fundamentals',
    'Getting Started',
    'Building Your Foundation',
    'Advanced Techniques',
    'Common Challenges and Solutions',
    'Best Practices',
    'Real-World Applications',
    'Future Trends',
    'Conclusion',
  ];

  for (let i = 0; i < 10; i++) {
    outline.push({
      id: crypto.randomUUID(),
      chapterNumber: i + 1,
      title: chapterTitles[i],
      sections: [
        `Key concepts in ${chapterTitles[i].toLowerCase()}`,
        `Practical applications`,
        `Common mistakes to avoid`,
        `Summary and takeaways`,
      ],
      estimatedLength: Math.floor(1200 + Math.random() * 300),
    });
  }

  return outline;
}

function generateMockParagraphs(count: number): string {
  const paragraphs = [];
  for (let i = 0; i < count; i++) {
    paragraphs.push(
      `This section provides detailed insights and practical guidance. Each concept is explained thoroughly with real-world examples that help readers understand and apply the information effectively. The content is structured to build upon previous knowledge while introducing new ideas that expand understanding.`
    );
  }
  return paragraphs.join('\n\n');
}


// Humanize content to bypass AI detection
function humanizeContentMock(content: string): string {
  // Split into paragraphs
  const paragraphs = content.split('\n\n');
  
  // Conversational starters and transitions
  const conversationalStarters = [
    "You know what?",
    "Here's the thing -",
    "Let me tell you,",
    "I've found that",
    "In my experience,",
    "The truth is,",
    "What's interesting is that",
    "Think about it:",
  ];

  const transitions = [
    "And here's why that matters:",
    "But there's more to it.",
    "That said,",
    "On the flip side,",
    "What this means is",
    "The bottom line?",
    "In other words,",
  ];

  const humanizedParagraphs = paragraphs.map((paragraph, index) => {
    let humanized = paragraph;

    // Randomly add conversational starters (20% chance)
    if (index > 0 && Math.random() < 0.2) {
      const starter = conversationalStarters[Math.floor(Math.random() * conversationalStarters.length)];
      humanized = `${starter} ${humanized}`;
    }

    // Replace formal phrases with conversational ones
    humanized = humanized
      .replace(/It is important to note that/gi, "What's worth noting is")
      .replace(/Furthermore,/gi, "Plus,")
      .replace(/In conclusion,/gi, "So, to wrap this up,")
      .replace(/Therefore,/gi, "So,")
      .replace(/However,/gi, "But")
      .replace(/Additionally,/gi, "Also,")
      .replace(/Moreover,/gi, "On top of that,")
      .replace(/Nevertheless,/gi, "Even so,")
      .replace(/It should be noted that/gi, "Keep in mind that")
      .replace(/One must consider/gi, "Think about")
      .replace(/It is crucial/gi, "It's really important")
      .replace(/utilize/gi, "use")
      .replace(/implement/gi, "put in place")
      .replace(/facilitate/gi, "make easier")
      .replace(/subsequently/gi, "then")
      .replace(/prior to/gi, "before");

    // Add occasional transitions (15% chance)
    if (index > 0 && Math.random() < 0.15) {
      const transition = transitions[Math.floor(Math.random() * transitions.length)];
      humanized = `${transition} ${humanized}`;
    }

    // Add contractions for more natural flow
    humanized = humanized
      .replace(/\byou are\b/gi, "you're")
      .replace(/\bit is\b/gi, "it's")
      .replace(/\bwe are\b/gi, "we're")
      .replace(/\bthey are\b/gi, "they're")
      .replace(/\bthat is\b/gi, "that's")
      .replace(/\bwhat is\b/gi, "what's")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bdoes not\b/gi, "doesn't")
      .replace(/\bwill not\b/gi, "won't")
      .replace(/\bshould not\b/gi, "shouldn't")
      .replace(/\bwould not\b/gi, "wouldn't");

    // Occasionally break long sentences with dashes or add emphasis
    if (humanized.length > 150 && Math.random() < 0.3) {
      humanized = humanized.replace(/\. ([A-Z])/g, ' - $1');
    }

    return humanized;
  });

  return humanizedParagraphs.join('\n\n');
}


// AI Design Generation Functions
export const designApi = {
  // Generate AI style recommendations
  async generateStyleRecommendation(data: {
    topic: string;
    tone: string;
    category: string;
    userPrompt?: string;
  }): Promise<{
    colorPalette: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
    };
    fontPairing: {
      title: string;
      body: string;
      displayName: string;
    };
    layoutSuggestions: string[];
    margins: { top: number; bottom: number; left: number; right: number };
  }> {
    // Check if backend is available
    const backendAvailable = await isBackendAvailable();

    if (backendAvailable) {
      try {
        const { data: result, error } = await supabase.functions.invoke('generate-design-style', {
          body: { topic: data.topic, tone: data.tone, category: data.category, userPrompt: data.userPrompt },
        });

        if (error) throw error;
        return result;
      } catch (error) {
        console.error('Real AI design generation failed, using mock:', error);
        return this.generateStyleRecommendationMock(data);
      }
    }

    return this.generateStyleRecommendationMock(data);
  },

  // Mock implementation with intelligent defaults
  generateStyleRecommendationMock(data: {
    topic: string;
    tone: string;
    category: string;
    userPrompt?: string;
  }) {
    const prompt = data.userPrompt?.toLowerCase() || '';
    const category = data.category.toLowerCase();
    const tone = data.tone.toLowerCase();

    // Determine style based on category, tone, and prompt
    let style = 'default';
    
    if (category.includes('business') || prompt.includes('professional') || tone === 'professional') {
      style = 'professional';
    } else if (category.includes('art') || category.includes('creative') || prompt.includes('creative')) {
      style = 'creative';
    } else if (prompt.includes('modern') || prompt.includes('clean')) {
      style = 'modern';
    } else if (prompt.includes('elegant') || prompt.includes('classic')) {
      style = 'elegant';
    }

    const styles = {
      professional: {
        colorPalette: {
          primary: '#1e3a8a',
          secondary: '#475569',
          accent: '#0891b2',
          background: '#ffffff',
          text: '#0f172a',
        },
        fontPairing: {
          title: 'Merriweather',
          body: 'Inter',
          displayName: 'Corporate Professional',
        },
        layoutSuggestions: [
          'Standard 1-inch margins for readability',
          'Left-aligned headers with bold emphasis',
          'Consistent spacing between sections',
          'Professional color scheme with high contrast',
        ],
        margins: { top: 1, bottom: 1, left: 1, right: 1 },
      },
      creative: {
        colorPalette: {
          primary: '#7c3aed',
          secondary: '#ec4899',
          accent: '#f59e0b',
          background: '#fefefe',
          text: '#18181b',
        },
        fontPairing: {
          title: 'Poppins',
          body: 'Lora',
          displayName: 'Creative Modern',
        },
        layoutSuggestions: [
          'Asymmetric margins for dynamic feel',
          'Colorful chapter numbers and decorative elements',
          'Pull quotes in accent color',
          'Varied visual hierarchy',
        ],
        margins: { top: 1.25, bottom: 1, left: 1.25, right: 0.75 },
      },
      modern: {
        colorPalette: {
          primary: '#0f172a',
          secondary: '#475569',
          accent: '#06b6d4',
          background: '#ffffff',
          text: '#020617',
        },
        fontPairing: {
          title: 'Inter',
          body: 'Roboto',
          displayName: 'Modern Clean',
        },
        layoutSuggestions: [
          'Wide spacing for breathing room',
          'Sans-serif fonts throughout',
          'Minimalist design approach',
          'High contrast for clarity',
        ],
        margins: { top: 1.5, bottom: 1.5, left: 1, right: 1 },
      },
      elegant: {
        colorPalette: {
          primary: '#7c2d12',
          secondary: '#a16207',
          accent: '#be123c',
          background: '#fffbeb',
          text: '#292524',
        },
        fontPairing: {
          title: 'Playfair Display',
          body: 'Lora',
          displayName: 'Elegant Narrative',
        },
        layoutSuggestions: [
          'Generous margins for luxury feel',
          'Serif fonts for literary aesthetic',
          'Warm color tones',
          'Decorative chapter headers',
        ],
        margins: { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 },
      },
      default: {
        colorPalette: {
          primary: '#2563eb',
          secondary: '#64748b',
          accent: '#f59e0b',
          background: '#ffffff',
          text: '#1e293b',
        },
        fontPairing: {
          title: 'Playfair Display',
          body: 'Open Sans',
          displayName: 'Classic Elegance',
        },
        layoutSuggestions: [
          'Use wide margins (1.5 inches) for premium feel',
          'Chapter headers centered with decorative line',
          'First paragraph drop cap for elegant start',
          'Balanced color scheme',
        ],
        margins: { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 },
      },
    };

    return styles[style as keyof typeof styles] || styles.default;
  },

  // Get image recommendations based on content
  getImageRecommendations(chapterTitle: string, chapterContent: string): string[] {
    const keywords = chapterContent
      .split(' ')
      .filter(word => word.length > 5)
      .slice(0, 100)
      .filter((word, index, self) => self.indexOf(word) === index)
      .slice(0, 5);

    return [
      `Try searching for: "${keywords.join(' ')}" themed illustrations`,
      `Consider chapter-specific imagery related to: ${chapterTitle}`,
      `Abstract geometric patterns or professional photography`,
      `Conceptual imagery matching the chapter's main theme`,
    ];
  },

  // Enhance typography based on tone
  enhanceTypography(tone: string): {
    fontPairing: { title: string; body: string; displayName: string };
    fontSize: number;
    lineSpacing: number;
  } {
    const enhancements = {
      professional: {
        fontPairing: { title: 'Merriweather', body: 'Inter', displayName: 'Professional Clean' },
        fontSize: 12,
        lineSpacing: 1.5,
      },
      friendly: {
        fontPairing: { title: 'Poppins', body: 'Open Sans', displayName: 'Friendly Modern' },
        fontSize: 11,
        lineSpacing: 1.6,
      },
      motivational: {
        fontPairing: { title: 'Playfair Display', body: 'Lora', displayName: 'Inspiring Elegant' },
        fontSize: 13,
        lineSpacing: 1.7,
      },
      educational: {
        fontPairing: { title: 'Roboto', body: 'Open Sans', displayName: 'Educational Clear' },
        fontSize: 12,
        lineSpacing: 1.5,
      },
    };

    return enhancements[tone.toLowerCase() as keyof typeof enhancements] || enhancements.professional;
  },
};
