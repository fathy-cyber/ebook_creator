// Export eBook in various formats (DOCX, PDF, EPUB)
// Note: This is a placeholder for file generation logic
// Actual implementation would require additional libraries for document generation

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
    const { ebookId, format } = await req.json();

    if (!ebookId || !format) {
      throw new Error('eBook ID and format are required');
    }

    if (!['docx', 'pdf', 'epub'].includes(format)) {
      throw new Error('Invalid format. Must be docx, pdf, or epub');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    // Get eBook data
    const ebookResponse = await fetch(
      `${supabaseUrl}/rest/v1/ebooks?id=eq.${ebookId}`,
      {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey,
        },
      }
    );

    const ebookData = await ebookResponse.json();
    
    if (!ebookData || ebookData.length === 0) {
      throw new Error('eBook not found');
    }

    const ebook = ebookData[0];

    // Generate file content based on format
    // For now, return a simple text representation
    // In production, this would use proper document generation libraries
    
    let fileContent = '';
    let mimeType = 'text/plain';
    let filename = `${ebook.title}.${format}`;

    if (format === 'docx' || format === 'pdf') {
      // Generate formatted document content
      fileContent = generateDocumentContent(ebook);
      mimeType = format === 'docx' 
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf';
    } else if (format === 'epub') {
      // Generate EPUB content
      fileContent = generateEpubContent(ebook);
      mimeType = 'application/epub+zip';
    }

    // Store file in Supabase Storage
    const storagePath = `exports/${ebookId}/${filename}`;
    
    const uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/ebook-exports/${storagePath}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': mimeType,
          'x-upsert': 'true',
        },
        body: fileContent,
      }
    );

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed: ${await uploadResponse.text()}`);
    }

    // Get public URL
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/ebook-exports/${storagePath}`;

    return new Response(JSON.stringify({
      data: {
        downloadUrl: publicUrl,
        filename,
        format,
      },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: {
        code: 'EXPORT_FAILED',
        message: error.message,
      },
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function generateDocumentContent(ebook) {
  // Simple text format for demonstration
  // In production, use proper DOCX/PDF generation libraries
  let content = `${ebook.title}\n`;
  content += `${ebook.subtitle}\n\n`;
  content += `${ebook.description}\n\n`;
  content += `---\n\n`;
  
  ebook.chapters.forEach(chapter => {
    content += `Chapter ${chapter.number}: ${chapter.title}\n\n`;
    content += `${chapter.content}\n\n`;
    content += `---\n\n`;
  });
  
  return content;
}

function generateEpubContent(ebook) {
  // Simple text format for demonstration
  // In production, use proper EPUB generation libraries
  return generateDocumentContent(ebook);
}
