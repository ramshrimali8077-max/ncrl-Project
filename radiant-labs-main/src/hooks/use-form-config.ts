import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface FormFieldConfig {
  name: string;
  label: string;
  placeholder: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'number';
  required: boolean;
  help_text: string;
  sort_order: number;
  visible: boolean;
  grid_cols: number;
  options?: string[];
}

export interface FormConfiguration {
  id: string;
  form_name: string;
  title: string;
  description: string;
  success_message: string;
  submit_button_text: string;
  fields: FormFieldConfig[];
  settings: {
    auto_reply_message?: string;
    notification_email?: string;
    send_auto_reply?: boolean;
    service_types?: string[];
  };
}

export const useFormConfig = (formName: string) => {
  const [config, setConfig] = useState<FormConfiguration | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      const { data } = await supabase
        .from('form_configurations')
        .select('*')
        .eq('form_name', formName)
        .single();
      
      if (data) {
        setConfig({
          ...data,
          fields: ((data.fields as any[]) || [])
            .filter((f: any) => f.visible !== false)
            .sort((a: any, b: any) => a.sort_order - b.sort_order),
          settings: (data.settings as any) || {},
        } as FormConfiguration);
      }
      setLoading(false);
    };
    
    fetchConfig();
  }, [formName]);

  return { config, loading };
};
