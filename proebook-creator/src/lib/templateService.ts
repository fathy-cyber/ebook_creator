import { supabase } from './supabase';
import { AdvancedDesignState, DesignSettings } from './types';

export interface DesignTemplate {
  id: string;
  template_name: string;
  design_state: AdvancedDesignState;
  design_settings: DesignSettings;
  created_at: string;
  updated_at: string;
  user_email: string | null;
}

/**
 * Template Service for managing design templates in Supabase
 */
export const templateService = {
  /**
   * Save a design template
   */
  async saveTemplate(
    templateName: string,
    designState: AdvancedDesignState,
    designSettings: DesignSettings,
    userEmail?: string
  ): Promise<{ success: boolean; error?: string; template?: DesignTemplate }> {
    try {
      console.log('[TemplateService] Saving template:', templateName);

      // Check if template with same name exists for this user
      const { data: existing } = await supabase
        .from('design_templates')
        .select('id')
        .eq('template_name', templateName)
        .eq('user_email', userEmail || null)
        .single();

      let result;
      if (existing) {
        // Update existing template
        result = await supabase
          .from('design_templates')
          .update({
            design_state: designState,
            design_settings: designSettings,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select()
          .single();
      } else {
        // Insert new template
        result = await supabase
          .from('design_templates')
          .insert({
            template_name: templateName,
            design_state: designState,
            design_settings: designSettings,
            user_email: userEmail || null,
          })
          .select()
          .single();
      }

      if (result.error) {
        console.error('[TemplateService] Error saving template:', result.error);
        return { success: false, error: result.error.message };
      }

      console.log('[TemplateService] Template saved successfully');
      return { success: true, template: result.data as DesignTemplate };
    } catch (error) {
      console.error('[TemplateService] Unexpected error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  },

  /**
   * Load a specific template by name
   */
  async loadTemplate(
    templateName: string,
    userEmail?: string
  ): Promise<{ success: boolean; error?: string; template?: DesignTemplate }> {
    try {
      console.log('[TemplateService] Loading template:', templateName);

      const { data, error } = await supabase
        .from('design_templates')
        .select('*')
        .eq('template_name', templateName)
        .eq('user_email', userEmail || null)
        .single();

      if (error) {
        console.error('[TemplateService] Error loading template:', error);
        return { success: false, error: error.message };
      }

      if (!data) {
        return { success: false, error: 'Template not found' };
      }

      console.log('[TemplateService] Template loaded successfully');
      return { success: true, template: data as DesignTemplate };
    } catch (error) {
      console.error('[TemplateService] Unexpected error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  },

  /**
   * List all templates for a user
   */
  async listTemplates(
    userEmail?: string
  ): Promise<{ success: boolean; error?: string; templates?: DesignTemplate[] }> {
    try {
      console.log('[TemplateService] Listing templates');

      const { data, error } = await supabase
        .from('design_templates')
        .select('*')
        .eq('user_email', userEmail || null)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('[TemplateService] Error listing templates:', error);
        return { success: false, error: error.message };
      }

      console.log('[TemplateService] Templates listed successfully:', data?.length || 0);
      return { success: true, templates: (data || []) as DesignTemplate[] };
    } catch (error) {
      console.error('[TemplateService] Unexpected error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  },

  /**
   * Delete a template
   */
  async deleteTemplate(
    templateName: string,
    userEmail?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('[TemplateService] Deleting template:', templateName);

      const { error } = await supabase
        .from('design_templates')
        .delete()
        .eq('template_name', templateName)
        .eq('user_email', userEmail || null);

      if (error) {
        console.error('[TemplateService] Error deleting template:', error);
        return { success: false, error: error.message };
      }

      console.log('[TemplateService] Template deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('[TemplateService] Unexpected error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  },

  /**
   * Fallback to localStorage when Supabase is not available
   */
  localStorage: {
    saveTemplate(
      templateName: string,
      designState: AdvancedDesignState,
      designSettings: DesignSettings
    ): void {
      const templates = JSON.parse(localStorage.getItem('proebook-design-templates') || '{}');
      templates[templateName] = {
        designState,
        designSettings,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('proebook-design-templates', JSON.stringify(templates));
    },

    loadTemplate(templateName: string): { designState: AdvancedDesignState; designSettings: DesignSettings } | null {
      const templates = JSON.parse(localStorage.getItem('proebook-design-templates') || '{}');
      return templates[templateName] || null;
    },

    listTemplates(): Array<{ name: string; createdAt: string }> {
      const templates = JSON.parse(localStorage.getItem('proebook-design-templates') || '{}');
      return Object.entries(templates).map(([name, data]: [string, any]) => ({
        name,
        createdAt: data.createdAt,
      }));
    },

    deleteTemplate(templateName: string): void {
      const templates = JSON.parse(localStorage.getItem('proebook-design-templates') || '{}');
      delete templates[templateName];
      localStorage.setItem('proebook-design-templates', JSON.stringify(templates));
    },
  },
};
