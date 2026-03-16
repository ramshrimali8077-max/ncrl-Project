// Dynamic form field renderer
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { FormFieldConfig } from '@/hooks/use-form-config';

interface DynamicFormFieldsProps {
  fields: FormFieldConfig[];
  formData: Record<string, string>;
  onChange: (name: string, value: string) => void;
}

const DynamicFormFields = ({ fields, formData, onChange }: DynamicFormFieldsProps) => {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {fields.map(field => {
        const colSpan = field.grid_cols === 2 ? 'sm:col-span-2' : '';
        
        return (
          <div key={field.name} className={`space-y-2 ${colSpan}`}>
            <Label htmlFor={`dynamic-${field.name}`}>
              {field.label} {field.required && '*'}
            </Label>
            
            {field.type === 'textarea' ? (
              <Textarea
                id={`dynamic-${field.name}`}
                required={field.required}
                rows={4}
                maxLength={2000}
                value={formData[field.name] || ''}
                onChange={e => onChange(field.name, e.target.value)}
                placeholder={field.placeholder}
              />
            ) : field.type === 'select' ? (
              <Select
                value={formData[field.name] || ''}
                onValueChange={v => onChange(field.name, v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={field.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {(field.options || []).map(opt => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={`dynamic-${field.name}`}
                type={field.type}
                required={field.required}
                maxLength={field.type === 'email' ? 255 : 200}
                value={formData[field.name] || ''}
                onChange={e => onChange(field.name, e.target.value)}
                placeholder={field.placeholder}
              />
            )}
            
            {field.help_text && (
              <p className="text-xs text-muted-foreground">{field.help_text}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default DynamicFormFields;
