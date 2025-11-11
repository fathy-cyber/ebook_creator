// ProEbook Creator - AI Generation Edge Function
// This function generates complete eBook content using OpenAI GPT

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { topic, tone, targetAudience, language } = await req.json();

    if (!topic) {
      throw new Error('Topic is required');
    }

    // Get environment variables
    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!openaiKey || !supabaseUrl || !supabaseKey) {
      throw new Error('Missing required environment variables');
    }

    // Create project record
    const projectId = crypto.randomUUID();
    const ebookId = crypto.randomUUID();

    const projectData = {
      id: projectId,
      project_name: `eBook: ${topic}`,
      topic,
      tone,
      target_audience: targetAudience,
      language,
      status: 'generating',
    };

    const projectResponse = await fetch(`${supabaseUrl}/rest/v1/projects`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(projectData),
    });

    if (!projectResponse.ok) {
      throw new Error(`Failed to create project: ${await projectResponse.text()}`);
    }

    // Initialize generation progress
    const progressData = {
      project_id: projectId,
      stage: 'title',
      status: 'generating',
      progress: 0,
    };

    await fetch(`${supabaseUrl}/rest/v1/generation_progress`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(progressData),
    });

    // STEP 1: Generate Book Titles (Progress: 10%)
    const titlePrompt = `Generate 3 catchy, SEO-optimized book titles for a ${tone} eBook about "${topic}" targeting ${targetAudience}. Make them engaging and keyword-rich. Format as JSON array: ["Title 1", "Title 2", "Title 3"]`;

    const titleResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{ role: 'user', content: titlePrompt }],
        temperature: 0.8,
      }),
    });

    const titleResult = await titleResponse.json();
    const titles = JSON.parse(titleResult.choices[0].message.content);
    const mainTitle = titles[0];

    // Update progress: 20%
    await updateProgress(supabaseUrl, supabaseKey, projectId, 'outline', 20);

    // STEP 2: Generate Subtitle & Description (Progress: 30%)
    const metadataPrompt = `For the book "${mainTitle}" about ${topic}, generate:
1. A compelling subtitle (10-15 words)
2. A detailed book description (150-200 words)
3. 5 SEO keywords
4. Category (choose one: Self-Help, Business, Technology, Health, Education)

Format as JSON: {"subtitle": "...", "description": "...", "keywords": ["..."], "category": "..."}`;

    const metadataResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{ role: 'user', content: metadataPrompt }],
        temperature: 0.7,
      }),
    });

    const metadataResult = await metadataResponse.json();
    const metadata = JSON.parse(metadataResult.choices[0].message.content);

    // Update progress: 40%
    await updateProgress(supabaseUrl, supabaseKey, projectId, 'outline', 40);

    // STEP 3: Generate Outline (Progress: 50%)
    const outlinePrompt = `Create a detailed outline for "${mainTitle}". Generate 10 chapters with:
- Chapter number
- Chapter title
- 3-4 section topics per chapter
- Estimated word count (1200-1500 per chapter)

Format as JSON array: [{"chapterNumber": 1, "title": "...", "sections": ["..."], "estimatedLength": 1200}]`;

    const outlineResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{ role: 'user', content: outlinePrompt }],
        temperature: 0.7,
      }),
    });

    const outlineResult = await outlineResponse.json();
    const outline = JSON.parse(outlineResult.choices[0].message.content);

    // Update progress: 60%
    await updateProgress(supabaseUrl, supabaseKey, projectId, 'chapters', 60);

    // STEP 4: Generate Chapters (Progress: 60-90%)
    const chapters = [];
    for (let i = 0; i < outline.length; i++) {
      const chapterOutline = outline[i];
      
      const chapterPrompt = `Write Chapter ${chapterOutline.chapterNumber}: "${chapterOutline.title}" for the book "${mainTitle}".

Requirements:
- Write 1200-1500 words
- ${tone} tone
- Target audience: ${targetAudience}
- Cover these sections: ${chapterOutline.sections.join(', ')}
- Make it engaging, informative, and actionable
- Use natural, human-like writing
- Include practical examples

Write the complete chapter content:`;

      const chapterResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [{ role: 'user', content: chapterPrompt }],
          temperature: 0.7,
          max_tokens: 2500,
        }),
      });

      const chapterResult = await chapterResponse.json();
      const chapterContent = chapterResult.choices[0].message.content;

      chapters.push({
        id: crypto.randomUUID(),
        number: chapterOutline.chapterNumber,
        title: chapterOutline.title,
        content: chapterContent,
        wordCount: chapterContent.split(/\s+/).length,
      });

      // Update progress incrementally (60% + 30% * progress through chapters)
      const chapterProgress = 60 + Math.floor(30 * (i + 1) / outline.length);
      await updateProgress(supabaseUrl, supabaseKey, projectId, 'chapters', chapterProgress);
    }

    // Calculate total word count
    const totalWordCount = chapters.reduce((sum, ch) => sum + ch.wordCount, 0);

    // Update progress: 95%
    await updateProgress(supabaseUrl, supabaseKey, projectId, 'metadata', 95);

    // STEP 5: Generate Additional Content
    const coverPromptText = `Professional book cover design prompt for Midjourney: "${mainTitle}" - ${metadata.subtitle}. Style: modern, clean, professional. Include: bold typography, relevant imagery for ${topic}.`;

    const promotionalText = `${mainTitle} - ${metadata.subtitle}. ${metadata.description.substring(0, 150)}... Perfect for ${targetAudience}.`;

    // Create eBook record
    const ebookData = {
      id: ebookId,
      project_id: projectId,
      title: mainTitle,
      subtitle: metadata.subtitle,
      description: metadata.description,
      metadata: {
        keywords: metadata.keywords,
        category: metadata.category,
        readabilityScore: 75,
      },
      chapters,
      outline: outline.map(item => ({
        ...item,
        id: crypto.randomUUID(),
      })),
      alternative_titles: titles.slice(1),
      cover_prompt: coverPromptText,
      promotional_content: promotionalText,
      word_count: totalWordCount,
      chapter_count: chapters.length,
    };

    const ebookResponse = await fetch(`${supabaseUrl}/rest/v1/ebooks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(ebookData),
    });

    if (!ebookResponse.ok) {
      throw new Error(`Failed to create ebook: ${await ebookResponse.text()}`);
    }

    // Update project status to complete
    await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${projectId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'complete' }),
    });

    // Final progress: 100%
    await updateProgress(supabaseUrl, supabaseKey, projectId, 'complete', 100);

    return new Response(JSON.stringify({
      data: {
        projectId,
        ebookId,
        ebook: ebookData,
      },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Generation error:', error);
    return new Response(JSON.stringify({
      error: {
        code: 'GENERATION_FAILED',
        message: error.message,
      },
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Helper function to update progress
async function updateProgress(supabaseUrl, supabaseKey, projectId, stage, progress) {
  await fetch(`${supabaseUrl}/rest/v1/generation_progress?project_id=eq.${projectId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${supabaseKey}`,
      'apikey': supabaseKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      stage,
      status: progress === 100 ? 'complete' : 'generating',
      progress,
    }),
  });
}
