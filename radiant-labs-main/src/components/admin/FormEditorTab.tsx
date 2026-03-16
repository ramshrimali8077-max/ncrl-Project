import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Save, Plus, Trash2, GripVertical, Pencil, X, Eye, EyeOff, ChevronDown, ChevronUp, Loader2, FileText, Settings2
} from 'lucide-react';

interface FormField {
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

interface FormConfig {
  id: string;
  form_name: string;
  title: string;
  description: string;
  success_message: string;
  submit_button_text: string;
  fields: FormField[];
  settings: {
    auto_reply_message?: string;
    notification_email?: string;
    send_auto_reply?: boolean;
    service_types?: string[];
  };
}

const formLabels: Record<string, { name: string; icon: string }> = {
  contact: { name: 'Contact Form', icon: '📧' },
  bulk_enquiry: { name: 'Bulk Enquiry Form', icon: '📦' },
  research_service: { name: 'Research Service Form', icon: '🔬' },
  quote_request: { name: 'Quote Request Form', icon: '🛒' },
};

const fieldTypes = [
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'tel', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'select', label: 'Dropdown' },
];

const FormEditorTab = () => {
  const [forms, setForms] = useState<FormConfig[]>([]);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<FormConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedField, setExpandedField] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<'fields' | 'settings'>('fields');

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    setLoading(true);
    const { data } = await supabase.from('form_configurations').select('*').order('form_name');
    if (data) {
      const parsed = data.map(d => ({
        ...d,
        fields: (d.fields as any[] || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
        settings: (d.settings as any) || {},
      })) as FormConfig[];
      setForms(parsed);
      if (!selectedForm && parsed.length > 0) {
        setSelectedForm(parsed[0].form_name);
        setEditingForm(JSON.parse(JSON.stringify(parsed[0])));
      }
    }
    setLoading(false);
  };

  const selectForm = (formName: string) => {
    const form = forms.find(f => f.form_name === formName);
    if (form) {
      setSelectedForm(formName);
      setEditingForm(JSON.parse(JSON.stringify(form)));
      setExpandedField(null);
    }
  };

  const updateField = (index: number, key: keyof FormField, value: any) => {
    if (!editingForm) return;
    const updated = { ...editingForm };
    updated.fields = [...updated.fields];
    updated.fields[index] = { ...updated.fields[index], [key]: value };
    setEditingForm(updated);
  };

  const addField = () => {
    if (!editingForm) return;
    const newField: FormField = {
      name: `field_${Date.now()}`,
      label: 'New Field',
      placeholder: '',
      type: 'text',
      required: false,
      help_text: '',
      sort_order: editingForm.fields.length + 1,
      visible: true,
      grid_cols: 1,
      options: [],
    };
    setEditingForm({
      ...editingForm,
      fields: [...editingForm.fields, newField],
    });
    setExpandedField(editingForm.fields.length);
  };

  const removeField = (index: number) => {
    if (!editingForm) return;
    const updated = { ...editingForm };
    updated.fields = updated.fields.filter((_, i) => i !== index);
    updated.fields = updated.fields.map((f, i) => ({ ...f, sort_order: i + 1 }));
    setEditingForm(updated);
    setExpandedField(null);
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    if (!editingForm) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= editingForm.fields.length) return;
    const updated = { ...editingForm };
    const fields = [...updated.fields];
    [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
    fields.forEach((f, i) => f.sort_order = i + 1);
    updated.fields = fields;
    setEditingForm(updated);
    setExpandedField(newIndex);
  };

  const saveForm = async () => {
    if (!editingForm) return;
    setSaving(true);
    const { error } = await supabase
      .from('form_configurations')
      .update({
        title: editingForm.title,
        description: editingForm.description,
        success_message: editingForm.success_message,
        submit_button_text: editingForm.submit_button_text,
        fields: editingForm.fields as any,
        settings: editingForm.settings as any,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editingForm.id);

    if (error) {
      toast.error('Failed to save: ' + error.message);
    } else {
      toast.success('Form configuration saved!');
      fetchForms();
    }
    setSaving(false);
  };

  const updateOptions = (index: number, optionsStr: string) => {
    const options = optionsStr.split('\n').filter(o => o.trim());
    updateField(index, 'options', options);
  };

  // Service types editor for research form
  const updateServiceTypes = (typesStr: string) => {
    if (!editingForm) return;
    const types = typesStr.split('\n').filter(t => t.trim());
    setEditingForm({
      ...editingForm,
      settings: { ...editingForm.settings, service_types: types },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">Form Editor</h2>
        <p className="text-muted-foreground">Customize all website forms — fields, labels, placeholders, settings, and more.</p>
      </div>

      {/* Form Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {forms.map(form => {
          const info = formLabels[form.form_name] || { name: form.form_name, icon: '📄' };
          return (
            <button
              key={form.form_name}
              onClick={() => selectForm(form.form_name)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedForm === form.form_name
                  ? 'border-primary bg-primary/5 shadow-md'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              }`}
            >
              <span className="text-2xl mb-2 block">{info.icon}</span>
              <p className="font-semibold text-sm text-foreground">{info.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{form.fields.length} fields</p>
            </button>
          );
        })}
      </div>

      {editingForm && (
        <div className="space-y-4">
          {/* Form General Settings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Form Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Form Title</Label>
                  <Input
                    value={editingForm.title}
                    onChange={e => setEditingForm({ ...editingForm, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Submit Button Text</Label>
                  <Input
                    value={editingForm.submit_button_text}
                    onChange={e => setEditingForm({ ...editingForm, submit_button_text: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={editingForm.description}
                  onChange={e => setEditingForm({ ...editingForm, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Success Message</Label>
                <Input
                  value={editingForm.success_message}
                  onChange={e => setEditingForm({ ...editingForm, success_message: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Tab toggle */}
          <div className="flex gap-2">
            <Button
              variant={activeSection === 'fields' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveSection('fields')}
            >
              <GripVertical className="w-4 h-4 mr-1" /> Fields ({editingForm.fields.length})
            </Button>
            <Button
              variant={activeSection === 'settings' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveSection('settings')}
            >
              <Settings2 className="w-4 h-4 mr-1" /> Submission Settings
            </Button>
          </div>

          {activeSection === 'fields' && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Form Fields</CardTitle>
                  <Button size="sm" onClick={addField}>
                    <Plus className="w-4 h-4 mr-1" /> Add Field
                  </Button>
                </div>
                <CardDescription>Drag to reorder, click to expand and edit field properties.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {editingForm.fields.map((field, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg transition-all ${
                      expandedField === index ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    {/* Field Header */}
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer"
                      onClick={() => setExpandedField(expandedField === index ? null : index)}
                    >
                      <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-foreground truncate">{field.label}</span>
                          <Badge variant="secondary" className="text-xs">{field.type}</Badge>
                          {field.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                          {!field.visible && (
                            <Badge variant="outline" className="text-xs">
                              <EyeOff className="w-3 h-3 mr-1" /> Hidden
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono">{field.name}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7"
                          onClick={(e) => { e.stopPropagation(); moveField(index, 'up'); }}
                          disabled={index === 0}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7"
                          onClick={(e) => { e.stopPropagation(); moveField(index, 'down'); }}
                          disabled={index === editingForm.fields.length - 1}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-destructive"
                          onClick={(e) => { e.stopPropagation(); removeField(index); }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Field Editor */}
                    {expandedField === index && (
                      <div className="border-t border-border p-4 space-y-4 bg-background/50">
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs">Field Name (key)</Label>
                            <Input
                              value={field.name}
                              onChange={e => updateField(index, 'name', e.target.value.replace(/\s/g, '_').toLowerCase())}
                              className="font-mono text-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Label</Label>
                            <Input
                              value={field.label}
                              onChange={e => updateField(index, 'label', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Type</Label>
                            <Select
                              value={field.type}
                              onValueChange={v => updateField(index, 'type', v)}
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {fieldTypes.map(t => (
                                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs">Placeholder</Label>
                            <Input
                              value={field.placeholder}
                              onChange={e => updateField(index, 'placeholder', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Help Text</Label>
                            <Input
                              value={field.help_text}
                              onChange={e => updateField(index, 'help_text', e.target.value)}
                              placeholder="Optional hint text below the field"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-6">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={field.required}
                              onCheckedChange={v => updateField(index, 'required', v)}
                            />
                            <Label className="text-xs">Required</Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={field.visible}
                              onCheckedChange={v => updateField(index, 'visible', v)}
                            />
                            <Label className="text-xs">Visible</Label>
                          </div>
                          <div className="flex items-center gap-3">
                            <Label className="text-xs">Grid Width</Label>
                            <Select
                              value={String(field.grid_cols)}
                              onValueChange={v => updateField(index, 'grid_cols', Number(v))}
                            >
                              <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">Half</SelectItem>
                                <SelectItem value="2">Full</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {field.type === 'select' && (
                          <div className="space-y-2">
                            <Label className="text-xs">Options (one per line)</Label>
                            <Textarea
                              rows={4}
                              value={(field.options || []).join('\n')}
                              onChange={e => updateOptions(index, e.target.value)}
                              placeholder="Option 1&#10;Option 2&#10;Option 3"
                              className="font-mono text-sm"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {editingForm.fields.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No fields yet. Click "Add Field" to get started.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeSection === 'settings' && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Submission Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={editingForm.settings.send_auto_reply !== false}
                    onCheckedChange={v => setEditingForm({
                      ...editingForm,
                      settings: { ...editingForm.settings, send_auto_reply: v },
                    })}
                  />
                  <Label>Send auto-reply email to submitter</Label>
                </div>
                <div className="space-y-2">
                  <Label>Auto-Reply Message</Label>
                  <Textarea
                    rows={3}
                    value={editingForm.settings.auto_reply_message || ''}
                    onChange={e => setEditingForm({
                      ...editingForm,
                      settings: { ...editingForm.settings, auto_reply_message: e.target.value },
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notification Email (leave blank for default admin email)</Label>
                  <Input
                    type="email"
                    value={editingForm.settings.notification_email || ''}
                    onChange={e => setEditingForm({
                      ...editingForm,
                      settings: { ...editingForm.settings, notification_email: e.target.value },
                    })}
                    placeholder="admin@company.com"
                  />
                </div>

                {/* Service types for research form */}
                {editingForm.form_name === 'research_service' && editingForm.settings.service_types && (
                  <div className="space-y-2">
                    <Label>Service Types (one per line)</Label>
                    <Textarea
                      rows={8}
                      value={(editingForm.settings.service_types || []).join('\n')}
                      onChange={e => updateServiceTypes(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={saveForm} disabled={saving} size="lg">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormEditorTab;
