import { useState, useEffect, useRef, Fragment, lazy, Suspense } from 'react';
import { Switch } from '@/components/ui/switch';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import ncrlLogo from '@/assets/ncrl-logo.png';
import {
  Home, Info, Package, Wrench, Phone, LogOut, Loader2, Plus, Trash2, Save, Search, Bot, Send, User, FlaskConical,
  LayoutDashboard, ChevronRight, Activity, TrendingUp, Database, MessageSquare, BarChart3, Star, HelpCircle, Pencil, X, FileText, CheckCircle, XCircle, Clock, ShoppingCart, Microscope, Eye, Download, Filter, FormInput
} from 'lucide-react';

const FormEditorTab = lazy(() => import('@/components/admin/FormEditorTab'));
import ImageUpload from '@/components/admin/ImageUpload';

const getPubChemUrl = (nameOrCas: string) =>
  `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(nameOrCas)}/PNG?image_size=200x200`;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

import { Shield, Users2 } from 'lucide-react';

const sidebarGroups = [
  {
    label: 'Main',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Content',
    items: [
      { id: 'home', label: 'Home Page', icon: Home },
      { id: 'about', label: 'About Page', icon: Info },
      { id: 'products', label: 'Products', icon: Package },
      { id: 'services', label: 'Services', icon: Wrench },
      { id: 'stats', label: 'Stats', icon: BarChart3 },
      { id: 'testimonials', label: 'Testimonials', icon: Star },
      { id: 'faq', label: 'FAQ', icon: HelpCircle },
    ],
  },
  {
    label: 'Enquiries',
    items: [
      { id: 'quotes', label: 'Quote Requests', icon: ShoppingCart },
      { id: 'enquiries', label: 'Bulk Enquiries', icon: FileText },
      { id: 'research', label: 'Research Services', icon: Microscope },
      { id: 'contact-enquiries', label: 'Contact Messages', icon: MessageSquare },
      { id: 'reviews', label: 'Reviews', icon: Star },
    ],
  },
  {
    label: 'Settings',
    items: [
      { id: 'contact', label: 'Contact Info', icon: Phone },
      { id: 'forms', label: 'Form Editor', icon: FormInput },
      { id: 'users', label: 'User Management', icon: Users2 },
      { id: 'ai-chat', label: 'AI Assistant', icon: Bot },
    ],
  },
];

const sidebarItems = sidebarGroups.flatMap(g => g.items);

const AdminDashboard = () => {
  const { user, loading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // CMS State
  const [homeContent, setHomeContent] = useState<any>(null);
  const [aboutContent, setAboutContent] = useState<any>(null);
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [newService, setNewService] = useState({ title: '', description: '', icon: '' });
  const [editingService, setEditingService] = useState<any>(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '', category: '', molecular_formula: '', cas_number: '', molecular_weight: '', purity: '', synonyms: '', storage_conditions: '' });
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [newStat, setNewStat] = useState({ icon: 'FlaskConical', value: '', suffix: '+', label: '', description: '' });
  const [newTestimonial, setNewTestimonial] = useState({ name: '', role: '', company: '', content: '', rating: '5' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [editingStat, setEditingStat] = useState<any>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [pubchemPreviews, setPubchemPreviews] = useState<Record<string, { url: string; loaded: boolean }>>({});
  const [bulkEnquiries, setBulkEnquiries] = useState<any[]>([]);
  const [allReviews, setAllReviews] = useState<any[]>([]);
  const [quoteRequests, setQuoteRequests] = useState<any[]>([]);
  const [editingQuoteNotes, setEditingQuoteNotes] = useState<{ id: string; notes: string } | null>(null);
  const [contactEnquiries, setContactEnquiries] = useState<any[]>([]);

  // About sub-sections
  const [milestones, setMilestones] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [newMilestone, setNewMilestone] = useState({ year: '', title: '', description: '' });
  const [editingMilestone, setEditingMilestone] = useState<any>(null);
  const [newEquipment, setNewEquipment] = useState({ name: '' });
  const [editingEquipment, setEditingEquipment] = useState<any>(null);
  const [newCertification, setNewCertification] = useState({ name: '' });
  const [editingCertification, setEditingCertification] = useState<any>(null);
  const [newTeamMember, setNewTeamMember] = useState({ name: '', role: '' });
  const [editingTeamIndex, setEditingTeamIndex] = useState<number | null>(null);
  const [editingTeamMember, setEditingTeamMember] = useState<any>(null);
  const [coreValues, setCoreValues] = useState<any[]>([]);
  const [newCoreValue, setNewCoreValue] = useState({ icon: 'Shield', title: '', description: '' });
  const [editingCoreValue, setEditingCoreValue] = useState<any>(null);
  const [servicesOverview, setServicesOverview] = useState<any[]>([]);
  const [newServiceOverview, setNewServiceOverview] = useState({ icon: 'FlaskConical', title: '', description: '' });
  const [editingServiceOverview, setEditingServiceOverview] = useState<any>(null);
  const [qualityCommitments, setQualityCommitments] = useState<any[]>([]);
  const [newQualityCommitment, setNewQualityCommitment] = useState({ text: '' });
  const [editingQualityCommitment, setEditingQualityCommitment] = useState<any>(null);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [newGalleryImage, setNewGalleryImage] = useState({ title: '', description: '', image_url: '' });
  const [editingGalleryImage, setEditingGalleryImage] = useState<any>(null);
  const [aboutStats, setAboutStats] = useState<{ icon: string; value: string; label: string }[]>([]);
  const [newAboutStat, setNewAboutStat] = useState({ icon: 'Package', value: '', label: '' });
  const [editingAboutStatIndex, setEditingAboutStatIndex] = useState<number | null>(null);
  const [editingAboutStat, setEditingAboutStat] = useState<any>(null);

  // Enquiry filters
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('all');

  // CSV Export helper
  const exportToCSV = (data: any[], filename: string, columns: { key: string; label: string }[]) => {
    const header = columns.map(c => c.label).join(',');
    const rows = data.map(row => columns.map(c => {
      const val = row[c.key];
      const str = val === null || val === undefined ? '' : String(val).replace(/"/g, '""');
      return `"${str}"`;
    }).join(','));
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${filename}-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success(`${filename}.csv downloaded`);
  };

  // Filter helper
  const filterBySearchAndStatus = (items: any[], searchFields: string[]) => {
    return items.filter(item => {
      const matchesStatus = enquiryStatusFilter === 'all' || item.status === enquiryStatusFilter;
      const matchesSearch = !enquirySearch || searchFields.some(f => 
        String(item[f] || '').toLowerCase().includes(enquirySearch.toLowerCase())
      );
      return matchesStatus && matchesSearch;
    });
  };

  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [adminRequests, setAdminRequests] = useState<any[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistoryLoaded, setChatHistoryLoaded] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const defaultWelcome: ChatMessage = {
    id: 'welcome',
    role: 'assistant',
    content: `Hello! I'm your **NCRL Admin AI** 🚀 I can **directly manage** your website content. Here's what I can do:\n\n**📦 Products** — Add, describe, or remove products\n**❓ FAQs** — Create and manage FAQs\n**⭐ Testimonials** — Add client testimonials\n**🏠 Homepage** — Update hero title & subtitle\n**📊 Stats** — Add or update company statistics\n**📧 Contact** — Update contact information\n**🔍 Health Check** — Analyze your site and suggest improvements\n**📋 Enquiries** — Get a summary of pending enquiries\n\n⚠️ I'll always **ask your permission** before making any changes!\n\nTry saying something like *"Add a product called Metformin Impurity A"* or *"Run a site health check"*!`
  };

  // Load chat history from DB
  useEffect(() => {
    if (!user || !isAdmin) return;
    const loadHistory = async () => {
      const { data } = await supabase
        .from('admin_chat_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
      if (data && data.length > 0) {
        setChatMessages(data.map((m: any) => ({ id: m.id, role: m.role, content: m.content })));
      } else {
        setChatMessages([defaultWelcome]);
      }
      setChatHistoryLoaded(true);
    };
    loadHistory();
  }, [user, isAdmin]);

  // Save message to DB
  const saveChatMessage = async (role: 'user' | 'assistant', content: string) => {
    if (!user) return;
    await supabase.from('admin_chat_messages').insert({ user_id: user.id, role, content });
  };

  // Clear chat history
  const clearChatHistory = async () => {
    if (!user) return;
    await supabase.from('admin_chat_messages').delete().eq('user_id', user.id);
    setChatMessages([defaultWelcome]);
    toast.success('Chat history cleared');
  };

  useEffect(() => {
    if (!loading && !user) navigate('/login');
    if (!loading && user && !isAdmin) navigate('/');
  }, [loading, user, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) fetchAllData();
  }, [isAdmin]);

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [chatMessages]);

  const fetchAllData = async () => {
    const [homeRes, aboutRes, contactRes, servicesRes, productsRes, statsRes, testimonialsRes, faqsRes, enquiriesRes, reviewsRes, quotesRes, contactEnqRes, milestonesRes, equipmentRes, certificationsRes, coreValuesRes, servicesOverviewRes, qualityRes, galleryRes] = await Promise.all([
      supabase.from('home_content').select('*').limit(1).single(),
      supabase.from('about_content').select('*').limit(1).single(),
      supabase.from('contact_info').select('*').limit(1).single(),
      supabase.from('services').select('*').order('created_at'),
      supabase.from('products').select('*').order('created_at'),
      supabase.from('stats').select('*').order('sort_order'),
      supabase.from('testimonials').select('*').order('created_at'),
      supabase.from('faqs').select('*').order('sort_order'),
      supabase.from('bulk_enquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('product_reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('quote_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('contact_enquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('about_milestones').select('*').order('sort_order'),
      supabase.from('about_equipment').select('*').order('sort_order'),
      supabase.from('about_certifications').select('*').order('sort_order'),
      supabase.from('about_core_values').select('*').order('sort_order'),
      supabase.from('about_services_overview').select('*').order('sort_order'),
      supabase.from('about_quality_commitments').select('*').order('sort_order'),
      supabase.from('about_gallery_images').select('*').order('sort_order'),
    ]);
    if (homeRes.data) setHomeContent(homeRes.data);
    if (aboutRes.data) setAboutContent(aboutRes.data);
    if (contactRes.data) setContactInfo(contactRes.data);
    if (servicesRes.data) setServices(servicesRes.data);
    if (productsRes.data) setProducts(productsRes.data);
    if (statsRes.data) setStats(statsRes.data);
    if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
    if (faqsRes.data) setFaqs(faqsRes.data);
    if (enquiriesRes.data) setBulkEnquiries(enquiriesRes.data);
    if (reviewsRes.data) setAllReviews(reviewsRes.data);
    if (quotesRes.data) setQuoteRequests(quotesRes.data);
    if (contactEnqRes.data) setContactEnquiries(contactEnqRes.data);
    if (milestonesRes.data) setMilestones(milestonesRes.data);
    if (equipmentRes.data) setEquipment(equipmentRes.data);
    if (certificationsRes.data) setCertifications(certificationsRes.data);
    if (coreValuesRes.data) setCoreValues(coreValuesRes.data);
    if (servicesOverviewRes.data) setServicesOverview(servicesOverviewRes.data);
    if (qualityRes.data) setQualityCommitments(qualityRes.data);
    if (galleryRes.data) setGalleryImages(galleryRes.data);
    // Fetch user roles
    const { data: rolesData } = await supabase.from('user_roles').select('*');
    if (rolesData) setAllUsers(rolesData);
    // Fetch admin requests
    const { data: requestsData } = await supabase.from('admin_requests').select('*').order('created_at', { ascending: false });
    if (requestsData) setAdminRequests(requestsData);
  };

  const createNewAdmin = async () => {
    if (!newAdminEmail || !newAdminPassword) return toast.error('Email and password are required');
    if (newAdminPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setCreatingAdmin(true);
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email: newAdminEmail, password: newAdminPassword });
    if (signUpError) { setCreatingAdmin(false); return toast.error(signUpError.message); }
    if (signUpData.user) {
      const { error: roleError } = await supabase.from('user_roles').insert({ user_id: signUpData.user.id, role: 'admin' as const });
      if (roleError) toast.error('User created but failed to assign admin role: ' + roleError.message);
      else toast.success(`Admin account created for ${newAdminEmail}`);
    }
    setNewAdminEmail(''); setNewAdminPassword(''); setCreatingAdmin(false); fetchAllData();
  };

  const removeUserRole = async (id: string) => {
    const { error } = await supabase.from('user_roles').delete().eq('id', id);
    if (error) toast.error('Failed to remove role');
    else { toast.success('Role removed'); fetchAllData(); }
  };

  const approveAdminRequest = async (request: any) => {
    // Assign admin role
    const { error: roleError } = await supabase.from('user_roles').update({ role: 'admin' as const }).eq('user_id', request.user_id);
    if (roleError) {
      // If no existing role row, insert one
      const { error: insertError } = await supabase.from('user_roles').insert({ user_id: request.user_id, role: 'admin' as const });
      if (insertError) { toast.error('Failed to assign admin role: ' + insertError.message); return; }
    }
    // Update request status
    await supabase.from('admin_requests').update({ status: 'approved', reviewed_by: user?.id, reviewed_at: new Date().toISOString() }).eq('id', request.id);
    toast.success(`Admin access approved for ${request.email}`);
    fetchAllData();
  };

  const rejectAdminRequest = async (request: any) => {
    await supabase.from('admin_requests').update({ status: 'rejected', reviewed_by: user?.id, reviewed_at: new Date().toISOString() }).eq('id', request.id);
    toast.success(`Admin request rejected for ${request.email}`);
    fetchAllData();
  };

  const saveHomeContent = async () => {
    setSaving(true);
    const { error } = await supabase.from('home_content').update(homeContent).eq('id', homeContent.id);
    setSaving(false);
    if (error) toast.error('Failed to save home content');
    else toast.success('Home content updated');
  };

  const saveAboutContent = async () => {
    setSaving(true);
    const { error } = await supabase.from('about_content').update(aboutContent).eq('id', aboutContent.id);
    setSaving(false);
    if (error) toast.error('Failed to save about content');
    else toast.success('About content updated');
  };

  const saveContactInfo = async () => {
    setSaving(true);
    const { error } = await supabase.from('contact_info').update(contactInfo).eq('id', contactInfo.id);
    setSaving(false);
    if (error) toast.error('Failed to save contact info');
    else toast.success('Contact info updated');
  };

  const addService = async () => {
    if (!newService.title) return toast.error('Service title is required');
    const { error } = await supabase.from('services').insert([newService]);
    if (error) toast.error('Failed to add service');
    else { toast.success('Service added'); setNewService({ title: '', description: '', icon: '' }); fetchAllData(); }
  };

  const updateService = async () => {
    if (!editingService) return;
    const { id, created_at, ...updates } = editingService;
    const { error } = await supabase.from('services').update(updates).eq('id', id);
    if (error) toast.error('Failed to update service');
    else { toast.success('Service updated'); setEditingService(null); fetchAllData(); }
  };

  const deleteService = async (id: string) => {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) toast.error('Failed to delete service');
    else { toast.success('Service deleted'); fetchAllData(); }
  };

  const addProduct = async () => {
    if (!newProduct.name) return toast.error('Product name is required');
    const structureSource = newProduct.molecular_formula || newProduct.name;
    const molecular_structure_image = getPubChemUrl(structureSource);
    const synonymsArray = newProduct.synonyms ? newProduct.synonyms.split(',').map(s => s.trim()).filter(Boolean) : [];
    const { error } = await supabase.from('products').insert([{
      name: newProduct.name,
      description: newProduct.description,
      category: newProduct.category,
      molecular_formula: newProduct.molecular_formula,
      cas_number: newProduct.cas_number || null,
      molecular_weight: newProduct.molecular_weight || null,
      purity: newProduct.purity || null,
      synonyms: synonymsArray.length > 0 ? synonymsArray : null,
      storage_conditions: newProduct.storage_conditions || null,
      price: newProduct.price ? Number(newProduct.price) : null,
      molecular_structure_image,
    }]);
    if (error) toast.error('Failed to add product');
    else { toast.success('Product added'); setNewProduct({ name: '', price: '', description: '', category: '', molecular_formula: '', cas_number: '', molecular_weight: '', purity: '', synonyms: '', storage_conditions: '' }); fetchAllData(); }
  };

  const updateProduct = async () => {
    if (!editingProduct) return;
    const { id, created_at, ...updates } = editingProduct;
    const synonymsArray = typeof updates.synonyms === 'string' ? updates.synonyms.split(',').map((s: string) => s.trim()).filter(Boolean) : updates.synonyms;
    const { error } = await supabase.from('products').update({
      ...updates,
      price: updates.price ? Number(updates.price) : null,
      synonyms: synonymsArray && synonymsArray.length > 0 ? synonymsArray : null,
    }).eq('id', id);
    if (error) toast.error('Failed to update product');
    else { toast.success('Product updated'); setEditingProduct(null); fetchAllData(); }
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) toast.error('Failed to delete product');
    else { toast.success('Product deleted'); fetchAllData(); }
  };

  const addStat = async () => {
    if (!newStat.label) return toast.error('Label is required');
    const { error } = await supabase.from('stats').insert([{ ...newStat, value: Number(newStat.value) || 0, sort_order: stats.length }]);
    if (error) toast.error('Failed to add stat');
    else { toast.success('Stat added'); setNewStat({ icon: 'FlaskConical', value: '', suffix: '+', label: '', description: '' }); fetchAllData(); }
  };

  const updateStat = async () => {
    if (!editingStat) return;
    const { id, created_at, ...updates } = editingStat;
    const { error } = await supabase.from('stats').update({ ...updates, value: Number(updates.value) || 0 }).eq('id', id);
    if (error) toast.error('Failed to update stat');
    else { toast.success('Stat updated'); setEditingStat(null); fetchAllData(); }
  };

  const deleteStat = async (id: string) => {
    const { error } = await supabase.from('stats').delete().eq('id', id);
    if (error) toast.error('Failed to delete stat');
    else { toast.success('Stat deleted'); fetchAllData(); }
  };

  const updateTestimonial = async () => {
    if (!editingTestimonial) return;
    const { id, created_at, ...updates } = editingTestimonial;
    const { error } = await supabase.from('testimonials').update({ ...updates, rating: Number(updates.rating) || 5 }).eq('id', id);
    if (error) toast.error('Failed to update testimonial');
    else { toast.success('Testimonial updated'); setEditingTestimonial(null); fetchAllData(); }
  };

  const addTestimonial = async () => {
    if (!newTestimonial.name || !newTestimonial.content) return toast.error('Name and content are required');
    const { error } = await supabase.from('testimonials').insert([{ ...newTestimonial, rating: Number(newTestimonial.rating) || 5 }]);
    if (error) toast.error('Failed to add testimonial');
    else { toast.success('Testimonial added'); setNewTestimonial({ name: '', role: '', company: '', content: '', rating: '5' }); fetchAllData(); }
  };

  const deleteTestimonial = async (id: string) => {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) toast.error('Failed to delete testimonial');
    else { toast.success('Testimonial deleted'); fetchAllData(); }
  };

  const updateFaq = async () => {
    if (!editingFaq) return;
    const { id, created_at, ...updates } = editingFaq;
    const { error } = await supabase.from('faqs').update(updates).eq('id', id);
    if (error) toast.error('Failed to update FAQ');
    else { toast.success('FAQ updated'); setEditingFaq(null); fetchAllData(); }
  };

  const addFaq = async () => {
    if (!newFaq.question || !newFaq.answer) return toast.error('Question and answer are required');
    const { error } = await supabase.from('faqs').insert([{ ...newFaq, sort_order: faqs.length }]);
    if (error) toast.error('Failed to add FAQ');
    else { toast.success('FAQ added'); setNewFaq({ question: '', answer: '' }); fetchAllData(); }
  };

  const deleteFaq = async (id: string) => {
    const { error } = await supabase.from('faqs').delete().eq('id', id);
    if (error) toast.error('Failed to delete FAQ');
    else { toast.success('FAQ deleted'); fetchAllData(); }
  };

  // Milestones CRUD
  const addMilestone = async () => {
    if (!newMilestone.year || !newMilestone.title) return toast.error('Year and title are required');
    const { error } = await supabase.from('about_milestones').insert([{ ...newMilestone, sort_order: milestones.length }]);
    if (error) toast.error('Failed to add milestone');
    else { toast.success('Milestone added'); setNewMilestone({ year: '', title: '', description: '' }); fetchAllData(); }
  };
  const updateMilestone = async () => {
    if (!editingMilestone) return;
    const { id, created_at, ...updates } = editingMilestone;
    const { error } = await supabase.from('about_milestones').update(updates).eq('id', id);
    if (error) toast.error('Failed to update milestone');
    else { toast.success('Milestone updated'); setEditingMilestone(null); fetchAllData(); }
  };
  const deleteMilestone = async (id: string) => {
    const { error } = await supabase.from('about_milestones').delete().eq('id', id);
    if (error) toast.error('Failed to delete milestone');
    else { toast.success('Milestone deleted'); fetchAllData(); }
  };

  // Equipment CRUD
  const addEquipmentItem = async () => {
    if (!newEquipment.name) return toast.error('Equipment name is required');
    const { error } = await supabase.from('about_equipment').insert([{ ...newEquipment, sort_order: equipment.length }]);
    if (error) toast.error('Failed to add equipment');
    else { toast.success('Equipment added'); setNewEquipment({ name: '' }); fetchAllData(); }
  };
  const updateEquipmentItem = async () => {
    if (!editingEquipment) return;
    const { id, created_at, ...updates } = editingEquipment;
    const { error } = await supabase.from('about_equipment').update(updates).eq('id', id);
    if (error) toast.error('Failed to update equipment');
    else { toast.success('Equipment updated'); setEditingEquipment(null); fetchAllData(); }
  };
  const deleteEquipmentItem = async (id: string) => {
    const { error } = await supabase.from('about_equipment').delete().eq('id', id);
    if (error) toast.error('Failed to delete equipment');
    else { toast.success('Equipment deleted'); fetchAllData(); }
  };

  // Certifications CRUD
  const addCertification = async () => {
    if (!newCertification.name) return toast.error('Certification name is required');
    const { error } = await supabase.from('about_certifications').insert([{ ...newCertification, sort_order: certifications.length }]);
    if (error) toast.error('Failed to add certification');
    else { toast.success('Certification added'); setNewCertification({ name: '' }); fetchAllData(); }
  };
  const updateCertification = async () => {
    if (!editingCertification) return;
    const { id, created_at, ...updates } = editingCertification;
    const { error } = await supabase.from('about_certifications').update(updates).eq('id', id);
    if (error) toast.error('Failed to update certification');
    else { toast.success('Certification updated'); setEditingCertification(null); fetchAllData(); }
  };
  const deleteCertification = async (id: string) => {
    const { error } = await supabase.from('about_certifications').delete().eq('id', id);
    if (error) toast.error('Failed to delete certification');
    else { toast.success('Certification deleted'); fetchAllData(); }
  };

  // Team Members CRUD (stored in about_content.team_members JSON)
  const addTeamMember = async () => {
    if (!newTeamMember.name) return toast.error('Name is required');
    const currentTeam = Array.isArray(aboutContent?.team_members) ? aboutContent.team_members : [];
    const updatedTeam = [...currentTeam, newTeamMember];
    const { error } = await supabase.from('about_content').update({ team_members: updatedTeam }).eq('id', aboutContent.id);
    if (error) toast.error('Failed to add team member');
    else { toast.success('Team member added'); setNewTeamMember({ name: '', role: '' }); setAboutContent({ ...aboutContent, team_members: updatedTeam }); }
  };
  const updateTeamMember = async () => {
    if (editingTeamIndex === null || !editingTeamMember) return;
    const currentTeam = Array.isArray(aboutContent?.team_members) ? [...aboutContent.team_members] : [];
    currentTeam[editingTeamIndex] = editingTeamMember;
    const { error } = await supabase.from('about_content').update({ team_members: currentTeam }).eq('id', aboutContent.id);
    if (error) toast.error('Failed to update team member');
    else { toast.success('Team member updated'); setEditingTeamIndex(null); setEditingTeamMember(null); setAboutContent({ ...aboutContent, team_members: currentTeam }); }
  };
  const deleteTeamMember = async (index: number) => {
    const currentTeam = Array.isArray(aboutContent?.team_members) ? [...aboutContent.team_members] : [];
    currentTeam.splice(index, 1);
    const { error } = await supabase.from('about_content').update({ team_members: currentTeam }).eq('id', aboutContent.id);
    if (error) toast.error('Failed to delete team member');
    else { toast.success('Team member deleted'); setAboutContent({ ...aboutContent, team_members: currentTeam }); }
  };

  // Core Values CRUD
  const addCoreValue = async () => {
    if (!newCoreValue.title) return toast.error('Title is required');
    const { error } = await supabase.from('about_core_values').insert([{ ...newCoreValue, sort_order: coreValues.length }]);
    if (error) toast.error('Failed to add core value');
    else { toast.success('Core value added'); setNewCoreValue({ icon: 'Shield', title: '', description: '' }); fetchAllData(); }
  };
  const updateCoreValue = async () => {
    if (!editingCoreValue) return;
    const { id, created_at, ...updates } = editingCoreValue;
    const { error } = await supabase.from('about_core_values').update(updates).eq('id', id);
    if (error) toast.error('Failed to update core value');
    else { toast.success('Core value updated'); setEditingCoreValue(null); fetchAllData(); }
  };
  const deleteCoreValue = async (id: string) => {
    const { error } = await supabase.from('about_core_values').delete().eq('id', id);
    if (error) toast.error('Failed to delete core value');
    else { toast.success('Core value deleted'); fetchAllData(); }
  };

  // Services Overview CRUD
  const addServiceOverview = async () => {
    if (!newServiceOverview.title) return toast.error('Title is required');
    const { error } = await supabase.from('about_services_overview').insert([{ ...newServiceOverview, sort_order: servicesOverview.length }]);
    if (error) toast.error('Failed to add service');
    else { toast.success('Service added'); setNewServiceOverview({ icon: 'FlaskConical', title: '', description: '' }); fetchAllData(); }
  };
  const updateServiceOverview = async () => {
    if (!editingServiceOverview) return;
    const { id, created_at, ...updates } = editingServiceOverview;
    const { error } = await supabase.from('about_services_overview').update(updates).eq('id', id);
    if (error) toast.error('Failed to update service');
    else { toast.success('Service updated'); setEditingServiceOverview(null); fetchAllData(); }
  };
  const deleteServiceOverview = async (id: string) => {
    const { error } = await supabase.from('about_services_overview').delete().eq('id', id);
    if (error) toast.error('Failed to delete service');
    else { toast.success('Service deleted'); fetchAllData(); }
  };

  // Quality Commitments CRUD
  const addQualityCommitment = async () => {
    if (!newQualityCommitment.text) return toast.error('Text is required');
    const { error } = await supabase.from('about_quality_commitments').insert([{ ...newQualityCommitment, sort_order: qualityCommitments.length }]);
    if (error) toast.error('Failed to add commitment');
    else { toast.success('Commitment added'); setNewQualityCommitment({ text: '' }); fetchAllData(); }
  };
  const updateQualityCommitment = async () => {
    if (!editingQualityCommitment) return;
    const { id, created_at, ...updates } = editingQualityCommitment;
    const { error } = await supabase.from('about_quality_commitments').update(updates).eq('id', id);
    if (error) toast.error('Failed to update commitment');
    else { toast.success('Commitment updated'); setEditingQualityCommitment(null); fetchAllData(); }
  };
  const deleteQualityCommitment = async (id: string) => {
    const { error } = await supabase.from('about_quality_commitments').delete().eq('id', id);
    if (error) toast.error('Failed to delete commitment');
    else { toast.success('Commitment deleted'); fetchAllData(); }
  };

  // Gallery Images CRUD
  const addGalleryImage = async () => {
    if (!newGalleryImage.title || !newGalleryImage.image_url) return toast.error('Title and image URL are required');
    const { error } = await supabase.from('about_gallery_images').insert([{ ...newGalleryImage, sort_order: galleryImages.length }]);
    if (error) toast.error('Failed to add gallery image');
    else { toast.success('Gallery image added'); setNewGalleryImage({ title: '', description: '', image_url: '' }); fetchAllData(); }
  };
  const updateGalleryImage = async () => {
    if (!editingGalleryImage) return;
    const { id, created_at, ...updates } = editingGalleryImage;
    const { error } = await supabase.from('about_gallery_images').update(updates).eq('id', id);
    if (error) toast.error('Failed to update gallery image');
    else { toast.success('Gallery image updated'); setEditingGalleryImage(null); fetchAllData(); }
  };
  const deleteGalleryImage = async (id: string) => {
    const { error } = await supabase.from('about_gallery_images').delete().eq('id', id);
    if (error) toast.error('Failed to delete gallery image');
    else { toast.success('Gallery image deleted'); fetchAllData(); }
  };

  const loadPubchemPreview = (productId: string, nameOrFormula: string) => {
    if (!nameOrFormula || pubchemPreviews[productId]) return;
    const url = getPubChemUrl(nameOrFormula);
    setPubchemPreviews(prev => ({ ...prev, [productId]: { url, loaded: false } }));
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: chatInput };
    const history = [...chatMessages, userMsg];
    setChatMessages(history);
    setChatInput('');
    setChatLoading(true);
    saveChatMessage('user', chatInput);

    try {
      const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
      const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const response = await fetch(`${SUPABASE_URL}/functions/v1/admin-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${SUPABASE_KEY}` },
        body: JSON.stringify({ messages: history.map(m => ({ role: m.role, content: m.content })) }),
      });

      if (!response.ok) {
        const err = await response.json();
        toast.error(err.error || 'AI request failed');
        setChatLoading(false);
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      const assistantId = (Date.now() + 1).toString();

      // Handle JSON response (tool execution fallback)
      if (contentType.includes('application/json')) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || 'Action completed.';
        setChatMessages(prev => [...prev, { id: assistantId, role: 'assistant', content }]);
        saveChatMessage('assistant', content);
        // Notify admin to refresh if AI made changes
        if (content.includes('✅')) {
          toast.success('AI made changes!', {
            action: { label: 'Refresh Data', onClick: () => fetchAllData() },
            duration: 8000,
          });
        }
        setChatLoading(false);
        return;
      }

      // Handle SSE streaming response
      setChatMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';
      let streamDone = false;
      let assistantContent = '';

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });
        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') { streamDone = true; break; }
          try {
            const parsed = JSON.parse(jsonStr);
            const chunk = parsed.choices?.[0]?.delta?.content;
            if (chunk) {
              assistantContent += chunk;
              setChatMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: assistantContent } : m));
            }
          } catch { textBuffer = line + '\n' + textBuffer; break; }
        }
      }

      // Save assistant response to DB
      if (assistantContent) {
        saveChatMessage('assistant', assistantContent);
      }
      // Refresh dashboard data after AI response (in case tools were used)
      if (assistantContent.includes('✅')) {
        toast.success('AI made changes!', {
          action: { label: 'Refresh Data', onClick: () => fetchAllData() },
          duration: 8000,
        });
      }
    } catch (e) {
      toast.error('Failed to connect to AI assistant');
    } finally {
      setChatLoading(false);
    }
  };

  const filteredProducts = products.filter(p => p.name?.toLowerCase().includes(productSearch.toLowerCase()));

  // Separate research service enquiries from bulk enquiries
  const researchEnquiries = bulkEnquiries.filter(e => e.product_name?.startsWith('Research Services:'));
  const pureBulkEnquiries = bulkEnquiries.filter(e => !e.product_name?.startsWith('Research Services:'));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const statCards = [
    { label: 'Products', value: products.length, icon: Package, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Services', value: services.length, icon: Wrench, color: 'text-accent', bg: 'bg-accent/10' },
    { label: 'Testimonials', value: testimonials.length, icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'FAQs', value: faqs.length, icon: HelpCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  return (
    <>
      <Helmet><title>Admin Dashboard | NCRL</title></Helmet>
      <div className="min-h-screen bg-muted/30 flex">
        {/* Sidebar */}
        <aside className={`fixed top-0 left-0 h-full z-40 bg-card border-r border-border transition-all duration-300 flex flex-col ${sidebarCollapsed ? 'w-[68px]' : 'w-64'}`}>
          <div className={`p-4 border-b border-border flex items-center min-h-[60px] ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
            <Link to="/" className="flex items-center shrink-0">
              <img src={ncrlLogo} alt="NCRL" className={`${sidebarCollapsed ? 'h-8 w-8 object-contain' : 'h-9'} w-auto transition-all duration-300`} />
            </Link>
            {!sidebarCollapsed && <span className="font-bold text-sm text-foreground tracking-tight">Admin Panel</span>}
          </div>
          <nav className="flex-1 py-2 px-2 overflow-y-auto scrollbar-thin">
            {sidebarGroups.map((group, gi) => (
              <Fragment key={group.label}>
                {!sidebarCollapsed && (
                  <p className={`px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 ${gi > 0 ? 'mt-5' : 'mt-2'} mb-1.5`}>{group.label}</p>
                )}
                {sidebarCollapsed && gi > 0 && <div className="mx-2 my-2 border-t border-border/50" />}
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <div key={item.id} className="relative group/tip">
                      <button
                        onClick={() => { setActiveTab(item.id); setEnquirySearch(''); setEnquiryStatusFilter('all'); }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 mb-0.5 ${
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        } ${sidebarCollapsed ? 'justify-center' : ''}`}
                      >
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        {!sidebarCollapsed && (
                          <>
                            <span className="flex-1 text-left truncate">{item.label}</span>
                            {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                          </>
                        )}
                      </button>
                      {sidebarCollapsed && (
                        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1.5 rounded-md bg-foreground text-background text-xs font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover/tip:opacity-100 transition-opacity duration-200 shadow-lg z-50">
                          {item.label}
                        </div>
                      )}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </nav>
          <div className="p-3 border-t border-border space-y-1.5">
            {!sidebarCollapsed && <div className="px-3 py-1.5"><p className="text-[11px] text-muted-foreground truncate">{user?.email}</p></div>}
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${sidebarCollapsed ? 'justify-center' : ''}`}>
              <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? '' : 'rotate-180'}`} />
              {!sidebarCollapsed && 'Collapse'}
            </button>
            <Button variant="ghost" size="sm" className={`w-full text-destructive hover:text-destructive hover:bg-destructive/10 ${sidebarCollapsed ? 'justify-center px-0' : 'justify-start'}`} onClick={() => { signOut(); navigate('/login'); }}>
              <LogOut className="w-4 h-4" /> {!sidebarCollapsed && <span className="ml-2">Sign Out</span>}
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-[68px]' : 'ml-64'}`}>
          <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-foreground">{sidebarItems.find(i => i.id === activeTab)?.label || 'Dashboard'}</h1>
                <p className="text-sm text-muted-foreground">Manage your website content</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/" className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> View Site</Link>
              </Button>
            </div>
          </header>

          <div className="p-6">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {statCards.map(stat => {
                    const Icon = stat.icon;
                    return (
                      <Card key={stat.label} className="border-border/50 hover:shadow-md transition-shadow">
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">{stat.label}</p>
                              <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                              <Icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="border-border/50">
                    <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      {sidebarItems.filter(i => i.id !== 'overview').map(item => {
                        const Icon = item.icon;
                        return (
                          <button key={item.id} onClick={() => setActiveTab(item.id)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border/50 hover:bg-muted/50 hover:border-primary/20 transition-all text-left group">
                            <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            <span className="text-sm font-medium text-foreground">{item.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        );
                      })}
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardHeader>
                      <CardTitle className="text-base">Recent Products</CardTitle>
                      <CardDescription>Last 5 products added</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {products.slice(-5).reverse().map(p => (
                          <div key={p.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><FlaskConical className="w-4 h-4 text-primary" /></div>
                              <div>
                                <p className="text-sm font-medium text-foreground">{p.name}</p>
                                <p className="text-xs text-muted-foreground">{p.category || 'Uncategorized'}</p>
                              </div>
                            </div>
                            {p.price && <Badge variant="secondary">₹{p.price}</Badge>}
                          </div>
                        ))}
                        {products.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No products yet</p>}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* HOME TAB */}
            {activeTab === 'home' && (
              <div className="space-y-6">
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Home className="w-5 h-5 text-primary" /> Home Page Content</CardTitle>
                  <CardDescription>Edit the hero section and CTA on your homepage</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {homeContent ? (
                    <>
                      {homeContent.hero_image && (
                        <div className="space-y-2">
                          <Label>Current Hero Background</Label>
                          <div className="relative rounded-xl overflow-hidden border border-border h-48">
                            <img src={homeContent.hero_image} alt="Hero background preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/70 to-primary/40 flex items-center justify-center">
                              <p className="text-primary-foreground font-bold text-lg">Hero Background Preview</p>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <Label>Hero Title</Label>
                          <Input value={homeContent.hero_title || ''} onChange={e => setHomeContent({ ...homeContent, hero_title: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <ImageUpload label="Hero Background Image" folder="home" value={homeContent.hero_image || ''} onChange={url => setHomeContent({ ...homeContent, hero_image: url })} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Hero Subtitle</Label>
                        <Textarea value={homeContent.hero_subtitle || ''} onChange={e => setHomeContent({ ...homeContent, hero_subtitle: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2"><Label>CTA Text</Label><Input value={homeContent.cta_text || ''} onChange={e => setHomeContent({ ...homeContent, cta_text: e.target.value })} /></div>
                        <div className="space-y-2"><Label>CTA Link</Label><Input value={homeContent.cta_link || ''} onChange={e => setHomeContent({ ...homeContent, cta_link: e.target.value })} /></div>
                      </div>
                      <Button onClick={saveHomeContent} disabled={saving} variant="hero"><Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save Changes'}</Button>
                    </>
                  ) : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
                </CardContent>
              </Card>

              {/* HERO SLIDESHOW IMAGES */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Home className="w-5 h-5 text-accent" /> Hero Slideshow Images</CardTitle>
                  <CardDescription>Manage the rotating background images in the hero section. Add image URLs below.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {homeContent ? (
                    <>
                      {/* Current images */}
                      <div className="space-y-3">
                        {(homeContent.hero_images && Array.isArray(homeContent.hero_images) && homeContent.hero_images.length > 0) ? (
                          homeContent.hero_images.map((url: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-3 bg-muted/50 rounded-lg p-3 border border-border/50">
                              <img src={url} alt={`Slide ${idx + 1}`} className="w-24 h-14 object-cover rounded-md border border-border" onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">Slide {idx + 1}</p>
                                <p className="text-xs text-muted-foreground truncate">{url}</p>
                              </div>
                              <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => {
                                const updated = [...homeContent.hero_images];
                                updated.splice(idx, 1);
                                setHomeContent({ ...homeContent, hero_images: updated });
                              }}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">No slideshow images configured. Default images will be used.</p>
                        )}
                      </div>

                      {/* Add new image */}
                      <ImageUpload
                        label="Add Slideshow Image"
                        folder="slideshow"
                        value=""
                        onChange={url => {
                          if (!url) return;
                          const current = Array.isArray(homeContent.hero_images) ? homeContent.hero_images : [];
                          setHomeContent({ ...homeContent, hero_images: [...current, url] });
                        }}
                      />

                      <Button onClick={saveHomeContent} disabled={saving} variant="hero"><Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save Slideshow'}</Button>
                    </>
                  ) : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
                </CardContent>
              </Card>
              </div>
            )}

            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                {/* Basic Info */}
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="flex items-center gap-2"><Info className="w-5 h-5 text-primary" /> About Page Content</CardTitle></CardHeader>
                  <CardContent className="space-y-5">
                    {aboutContent ? (
                      <>
                        {/* Hero Settings */}
                        <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-4">
                          <h3 className="font-semibold text-sm text-primary flex items-center gap-2"><Eye className="w-4 h-4" /> Hero Section Settings</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>Hero Title</Label><Input value={aboutContent.hero_title || ''} onChange={e => setAboutContent({ ...aboutContent, hero_title: e.target.value })} placeholder="Trusted Partner in Pharma R&D" /></div>
                            <ImageUpload label="Hero Background Image" folder="about" value={aboutContent.image || ''} onChange={url => setAboutContent({ ...aboutContent, image: url })} />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>CTA Button Text</Label><Input value={aboutContent.hero_cta_text || ''} onChange={e => setAboutContent({ ...aboutContent, hero_cta_text: e.target.value })} placeholder="Explore Our Catalog" /></div>
                            <div className="space-y-2"><Label>CTA Button Link</Label><Input value={aboutContent.hero_cta_link || ''} onChange={e => setAboutContent({ ...aboutContent, hero_cta_link: e.target.value })} placeholder="/inventory" /></div>
                          </div>
                          <div className="space-y-2">
                            <Label>Overlay Opacity: {aboutContent.hero_overlay_opacity ?? 70}%</Label>
                            <input type="range" min="0" max="100" value={aboutContent.hero_overlay_opacity ?? 70} onChange={e => setAboutContent({ ...aboutContent, hero_overlay_opacity: Number(e.target.value) })} className="w-full accent-primary" />
                            <p className="text-xs text-muted-foreground">Controls how visible the background image is (0 = fully visible, 100 = fully covered)</p>
                          </div>
                        </div>
                        {/* General Content */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-2"><Label>Page Title</Label><Input value={aboutContent.title || ''} onChange={e => setAboutContent({ ...aboutContent, title: e.target.value })} /></div>
                        </div>
                        <div className="space-y-2"><Label>Description</Label><Textarea rows={4} value={aboutContent.description || ''} onChange={e => setAboutContent({ ...aboutContent, description: e.target.value })} /></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-2"><Label>Mission</Label><Textarea rows={3} value={aboutContent.mission || ''} onChange={e => setAboutContent({ ...aboutContent, mission: e.target.value })} /></div>
                          <div className="space-y-2"><Label>Vision</Label><Textarea rows={3} value={aboutContent.vision || ''} onChange={e => setAboutContent({ ...aboutContent, vision: e.target.value })} /></div>
                        </div>
                        <Button onClick={saveAboutContent} disabled={saving} variant="hero"><Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save Changes'}</Button>
                      </>
                    ) : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
                  </CardContent>
                </Card>

                {/* Milestones */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Milestone</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Year</Label><Input value={newMilestone.year} onChange={e => setNewMilestone({ ...newMilestone, year: e.target.value })} placeholder="e.g. 2024" /></div>
                      <div className="space-y-2"><Label>Title</Label><Input value={newMilestone.title} onChange={e => setNewMilestone({ ...newMilestone, title: e.target.value })} placeholder="Milestone title" /></div>
                      <div className="space-y-2"><Label>Description</Label><Input value={newMilestone.description} onChange={e => setNewMilestone({ ...newMilestone, description: e.target.value })} placeholder="Description" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addMilestone}><Plus className="w-4 h-4 mr-2" /> Add Milestone</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Milestones ({milestones.length})</CardTitle><CardDescription>Timeline events on the About page</CardDescription></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {milestones.map(m => (
                        editingMilestone?.id === m.id ? (
                          <div key={m.id} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="space-y-1"><Label className="text-xs">Year</Label><Input value={editingMilestone.year} onChange={e => setEditingMilestone({ ...editingMilestone, year: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Title</Label><Input value={editingMilestone.title} onChange={e => setEditingMilestone({ ...editingMilestone, title: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={editingMilestone.description || ''} onChange={e => setEditingMilestone({ ...editingMilestone, description: e.target.value })} className="h-8 text-sm" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateMilestone}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingMilestone(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background">
                            <div>
                              <Badge variant="outline" className="mr-2">{m.year}</Badge>
                              <span className="font-semibold text-sm text-foreground">{m.title}</span>
                              {m.description && <p className="text-xs text-muted-foreground mt-1">{m.description}</p>}
                            </div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingMilestone({ ...m })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteMilestone(m.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {milestones.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No milestones yet. Add your first one above.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Equipment */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Equipment</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2"><Label>Equipment Name</Label><Input value={newEquipment.name} onChange={e => setNewEquipment({ name: e.target.value })} placeholder="e.g. HPLC" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addEquipmentItem}><Plus className="w-4 h-4 mr-2" /> Add Equipment</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Lab Equipment ({equipment.length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {equipment.map(eq => (
                        editingEquipment?.id === eq.id ? (
                          <div key={eq.id} className="flex items-center gap-2 p-3 rounded-xl border-2 border-primary/30 bg-primary/5">
                            <Input value={editingEquipment.name} onChange={e => setEditingEquipment({ ...editingEquipment, name: e.target.value })} className="h-8 text-sm flex-1" />
                            <Button size="sm" variant="hero" onClick={updateEquipmentItem}><Save className="w-3 h-3" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingEquipment(null)}><X className="w-3 h-3" /></Button>
                          </div>
                        ) : (
                          <div key={eq.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background">
                            <span className="text-sm text-foreground">{eq.name}</span>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingEquipment({ ...eq })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteEquipmentItem(eq.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {equipment.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No equipment listed yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Certifications */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Certification</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2"><Label>Certification Name</Label><Input value={newCertification.name} onChange={e => setNewCertification({ name: e.target.value })} placeholder="e.g. ISO 9001:2015" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addCertification}><Plus className="w-4 h-4 mr-2" /> Add Certification</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Certifications ({certifications.length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {certifications.map(cert => (
                        editingCertification?.id === cert.id ? (
                          <div key={cert.id} className="flex items-center gap-2 p-3 rounded-xl border-2 border-primary/30 bg-primary/5">
                            <Input value={editingCertification.name} onChange={e => setEditingCertification({ ...editingCertification, name: e.target.value })} className="h-8 text-sm flex-1" />
                            <Button size="sm" variant="hero" onClick={updateCertification}><Save className="w-3 h-3" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingCertification(null)}><X className="w-3 h-3" /></Button>
                          </div>
                        ) : (
                          <div key={cert.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background">
                            <span className="text-sm text-foreground">{cert.name}</span>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingCertification({ ...cert })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteCertification(cert.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {certifications.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No certifications listed yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Team Members */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Team Member</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label>Name</Label><Input value={newTeamMember.name} onChange={e => setNewTeamMember({ ...newTeamMember, name: e.target.value })} placeholder="Dr. John Doe" /></div>
                      <div className="space-y-2"><Label>Role</Label><Input value={newTeamMember.role} onChange={e => setNewTeamMember({ ...newTeamMember, role: e.target.value })} placeholder="Director" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addTeamMember}><Plus className="w-4 h-4 mr-2" /> Add Team Member</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Team Members ({(Array.isArray(aboutContent?.team_members) ? aboutContent.team_members : []).length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(Array.isArray(aboutContent?.team_members) ? aboutContent.team_members : []).map((member: any, i: number) => (
                        editingTeamIndex === i ? (
                          <div key={i} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1"><Label className="text-xs">Name</Label><Input value={editingTeamMember.name} onChange={e => setEditingTeamMember({ ...editingTeamMember, name: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Role</Label><Input value={editingTeamMember.role || ''} onChange={e => setEditingTeamMember({ ...editingTeamMember, role: e.target.value })} className="h-8 text-sm" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateTeamMember}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => { setEditingTeamIndex(null); setEditingTeamMember(null); }}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-5 h-5 text-primary" /></div>
                              <div>
                                <p className="font-semibold text-sm text-foreground">{member.name}</p>
                                <p className="text-xs text-muted-foreground">{member.role}</p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingTeamIndex(i); setEditingTeamMember({ ...member }); }}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteTeamMember(i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {(!aboutContent?.team_members || aboutContent.team_members.length === 0) && <p className="text-sm text-muted-foreground text-center py-6 col-span-2">No team members yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Core Values */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Core Value</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Icon (Lucide name)</Label><Input value={newCoreValue.icon} onChange={e => setNewCoreValue({ ...newCoreValue, icon: e.target.value })} placeholder="e.g. Shield" /><p className="text-xs text-muted-foreground">Shield, Truck, Users, Globe, Star, Heart, Zap</p></div>
                      <div className="space-y-2"><Label>Title</Label><Input value={newCoreValue.title} onChange={e => setNewCoreValue({ ...newCoreValue, title: e.target.value })} placeholder="Value title" /></div>
                      <div className="space-y-2"><Label>Description</Label><Input value={newCoreValue.description} onChange={e => setNewCoreValue({ ...newCoreValue, description: e.target.value })} placeholder="Description" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addCoreValue}><Plus className="w-4 h-4 mr-2" /> Add Core Value</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Core Values ({coreValues.length})</CardTitle><CardDescription>Displayed in the "Why Choose Us" section on About page</CardDescription></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {coreValues.map(cv => (
                        editingCoreValue?.id === cv.id ? (
                          <div key={cv.id} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1"><Label className="text-xs">Icon</Label><Input value={editingCoreValue.icon} onChange={e => setEditingCoreValue({ ...editingCoreValue, icon: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Title</Label><Input value={editingCoreValue.title} onChange={e => setEditingCoreValue({ ...editingCoreValue, title: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={editingCoreValue.description || ''} onChange={e => setEditingCoreValue({ ...editingCoreValue, description: e.target.value })} className="h-8 text-sm" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateCoreValue}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingCoreValue(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={cv.id} className="flex items-start justify-between p-4 rounded-xl border border-border/50 bg-background">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-[10px]">{cv.icon}</Badge>
                                <span className="font-semibold text-sm text-foreground">{cv.title}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{cv.description}</p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingCoreValue({ ...cv })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteCoreValue(cv.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {coreValues.length === 0 && <p className="text-sm text-muted-foreground text-center py-6 col-span-2">No core values yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Services Overview */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Service (About Page)</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Icon (Lucide name)</Label><Input value={newServiceOverview.icon} onChange={e => setNewServiceOverview({ ...newServiceOverview, icon: e.target.value })} placeholder="e.g. Atom" /><p className="text-xs text-muted-foreground">Atom, FlaskConical, Microscope, GraduationCap, Package</p></div>
                      <div className="space-y-2"><Label>Title</Label><Input value={newServiceOverview.title} onChange={e => setNewServiceOverview({ ...newServiceOverview, title: e.target.value })} placeholder="Service title" /></div>
                      <div className="space-y-2"><Label>Description</Label><Input value={newServiceOverview.description} onChange={e => setNewServiceOverview({ ...newServiceOverview, description: e.target.value })} placeholder="Description" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addServiceOverview}><Plus className="w-4 h-4 mr-2" /> Add Service</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Services Overview ({servicesOverview.length})</CardTitle><CardDescription>Displayed in the "Comprehensive Services" section on About page</CardDescription></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {servicesOverview.map(sv => (
                        editingServiceOverview?.id === sv.id ? (
                          <div key={sv.id} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1"><Label className="text-xs">Icon</Label><Input value={editingServiceOverview.icon} onChange={e => setEditingServiceOverview({ ...editingServiceOverview, icon: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Title</Label><Input value={editingServiceOverview.title} onChange={e => setEditingServiceOverview({ ...editingServiceOverview, title: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={editingServiceOverview.description || ''} onChange={e => setEditingServiceOverview({ ...editingServiceOverview, description: e.target.value })} className="h-8 text-sm" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateServiceOverview}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingServiceOverview(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={sv.id} className="flex items-start justify-between p-4 rounded-xl border border-border/50 bg-background">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-[10px]">{sv.icon}</Badge>
                                <span className="font-semibold text-sm text-foreground">{sv.title}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{sv.description}</p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingServiceOverview({ ...sv })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteServiceOverview(sv.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {servicesOverview.length === 0 && <p className="text-sm text-muted-foreground text-center py-6 col-span-2">No services listed yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Quality Commitments */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Quality Commitment</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2"><Label>Commitment Text</Label><Input value={newQualityCommitment.text} onChange={e => setNewQualityCommitment({ text: e.target.value })} placeholder="e.g. Every product ships with Certificate of Analysis (COA)" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addQualityCommitment}><Plus className="w-4 h-4 mr-2" /> Add Commitment</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Quality Commitments ({qualityCommitments.length})</CardTitle><CardDescription>Displayed in the certifications section on About page</CardDescription></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {qualityCommitments.map(qc => (
                        editingQualityCommitment?.id === qc.id ? (
                          <div key={qc.id} className="flex items-center gap-2 p-3 rounded-xl border-2 border-primary/30 bg-primary/5">
                            <Input value={editingQualityCommitment.text} onChange={e => setEditingQualityCommitment({ ...editingQualityCommitment, text: e.target.value })} className="h-8 text-sm flex-1" />
                            <Button size="sm" variant="hero" onClick={updateQualityCommitment}><Save className="w-3 h-3" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingQualityCommitment(null)}><X className="w-3 h-3" /></Button>
                          </div>
                        ) : (
                          <div key={qc.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                              <span className="text-sm text-foreground">{qc.text}</span>
                            </div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingQualityCommitment({ ...qc })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteQualityCommitment(qc.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {qualityCommitments.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No quality commitments yet.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* Gallery Images */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add Gallery Image</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Title</Label><Input value={newGalleryImage.title} onChange={e => setNewGalleryImage({ ...newGalleryImage, title: e.target.value })} placeholder="e.g. Analytical Laboratory" /></div>
                      <ImageUpload label="Image" folder="gallery" value={newGalleryImage.image_url} onChange={url => setNewGalleryImage({ ...newGalleryImage, image_url: url })} />
                      <div className="space-y-2"><Label>Description</Label><Input value={newGalleryImage.description} onChange={e => setNewGalleryImage({ ...newGalleryImage, description: e.target.value })} placeholder="Short description" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addGalleryImage}><Plus className="w-4 h-4 mr-2" /> Add Image</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Lab Gallery ({galleryImages.length})</CardTitle><CardDescription>Images in the facilities gallery on About page</CardDescription></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {galleryImages.map(img => (
                        editingGalleryImage?.id === img.id ? (
                          <div key={img.id} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1"><Label className="text-xs">Title</Label><Input value={editingGalleryImage.title} onChange={e => setEditingGalleryImage({ ...editingGalleryImage, title: e.target.value })} className="h-8 text-sm" /></div>
                              <ImageUpload label="Image" folder="gallery" value={editingGalleryImage.image_url} onChange={url => setEditingGalleryImage({ ...editingGalleryImage, image_url: url })} />
                              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={editingGalleryImage.description || ''} onChange={e => setEditingGalleryImage({ ...editingGalleryImage, description: e.target.value })} className="h-8 text-sm" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateGalleryImage}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingGalleryImage(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={img.id} className="flex items-start justify-between p-4 rounded-xl border border-border/50 bg-background">
                            <div className="flex items-start gap-3">
                              <div className="w-16 h-12 rounded-lg overflow-hidden border border-border/50 flex-shrink-0">
                                <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-foreground">{img.title}</p>
                                {img.description && <p className="text-xs text-muted-foreground">{img.description}</p>}
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingGalleryImage({ ...img })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteGalleryImage(img.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {galleryImages.length === 0 && <p className="text-sm text-muted-foreground text-center py-6 col-span-2">No gallery images yet. Add URLs to lab photos.</p>}
                    </div>
                  </CardContent>
                </Card>

                {/* About Page Stats */}
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="w-5 h-5 text-primary" /> About Page Stats Strip</CardTitle><CardDescription>The stats shown below the hero on About page. These are stored in about_content and shown as the stats strip.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs text-muted-foreground">Currently the About page stats strip uses hardcoded values (1000+ Products, 500+ Clients, etc.). To make them dynamic, go to the <strong>Stats</strong> tab in the sidebar — those stats power the homepage. The About page stats strip will now also use them.</p>
                    <Button variant="outline" onClick={() => setActiveTab('stats')}><BarChart3 className="w-4 h-4 mr-2" /> Go to Stats Management</Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* PRODUCTS TAB */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add New Product</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Name *</Label><Input value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="Product name" /></div>
                      <div className="space-y-2"><Label>CAS Number</Label><Input value={newProduct.cas_number} onChange={e => setNewProduct({ ...newProduct, cas_number: e.target.value })} placeholder="e.g. 103-90-2" /></div>
                      <div className="space-y-2"><Label>Price</Label><Input type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="0.00" /></div>
                      <div className="space-y-2"><Label>Category</Label><Input value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} placeholder="Category" /></div>
                      <div className="space-y-2"><Label>Molecular Formula</Label><Input value={newProduct.molecular_formula} onChange={e => setNewProduct({ ...newProduct, molecular_formula: e.target.value })} placeholder="e.g. C6H12O6" /></div>
                      <div className="space-y-2"><Label>Molecular Weight</Label><Input value={newProduct.molecular_weight} onChange={e => setNewProduct({ ...newProduct, molecular_weight: e.target.value })} placeholder="e.g. 151.16 g/mol" /></div>
                      <div className="space-y-2"><Label>Purity</Label><Input value={newProduct.purity} onChange={e => setNewProduct({ ...newProduct, purity: e.target.value })} placeholder="e.g. > 99.5%" /></div>
                      <div className="space-y-2"><Label>Storage Conditions</Label><Input value={newProduct.storage_conditions} onChange={e => setNewProduct({ ...newProduct, storage_conditions: e.target.value })} placeholder="e.g. Store at 2-8°C" /></div>
                      <div className="space-y-2"><Label>Synonyms (comma-separated)</Label><Input value={newProduct.synonyms} onChange={e => setNewProduct({ ...newProduct, synonyms: e.target.value })} placeholder="e.g. Paracetamol USP, APAP" /></div>
                      <div className="space-y-2 md:col-span-2 lg:col-span-3"><Label>Description</Label><Input value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} placeholder="Product description" /></div>
                    </div>
                    {(newProduct.molecular_formula || newProduct.name) && (
                      <div className="mt-4 p-4 bg-muted/50 rounded-xl border border-border/50">
                        <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-primary" /> Molecular Structure Preview</p>
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-20 bg-background rounded-xl overflow-hidden border border-border flex items-center justify-center">
                            <img src={getPubChemUrl(newProduct.molecular_formula || newProduct.name)} alt="Structure" className="w-full h-full object-contain p-1" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          </div>
                          <p className="text-xs text-muted-foreground">Auto-fetched from PubChem</p>
                        </div>
                      </div>
                    )}
                    <Button className="mt-4" variant="hero" onClick={addProduct}><Plus className="w-4 h-4 mr-2" /> Add Product</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div><CardTitle className="text-base">All Products</CardTitle><CardDescription>{products.length} total</CardDescription></div>
                      <div className="relative w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Search..." value={productSearch} onChange={e => setProductSearch(e.target.value)} className="pl-10" /></div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-xl border border-border/50 overflow-hidden">
                      <Table>
                        <TableHeader><TableRow className="bg-muted/30"><TableHead className="w-16">Img</TableHead><TableHead>Name</TableHead><TableHead>CAS</TableHead><TableHead>Price</TableHead><TableHead>Show Price</TableHead><TableHead>Category</TableHead><TableHead>Stock</TableHead><TableHead className="w-28">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                          {filteredProducts.map(product => (
                            editingProduct?.id === product.id ? (
                              <TableRow key={product.id} className="bg-primary/5">
                                <TableCell>
                                  <div className="w-10 h-10 bg-muted/50 rounded-lg overflow-hidden flex items-center justify-center border border-border/50">
                                    <FlaskConical className="w-4 h-4 text-primary" />
                                  </div>
                                </TableCell>
                                <TableCell><Input value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} className="h-8 text-sm" /></TableCell>
                                <TableCell><Input value={editingProduct.cas_number || ''} onChange={e => setEditingProduct({ ...editingProduct, cas_number: e.target.value })} className="h-8 text-sm w-28" /></TableCell>
                                <TableCell><Input type="number" value={editingProduct.price || ''} onChange={e => setEditingProduct({ ...editingProduct, price: e.target.value })} className="h-8 text-sm w-20" /></TableCell>
                                <TableCell>
                                  <Switch checked={editingProduct.show_price !== false} onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, show_price: checked })} />
                                </TableCell>
                                <TableCell><Input value={editingProduct.category || ''} onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })} className="h-8 text-sm w-28" /></TableCell>
                                <TableCell>
                                  <Switch checked={editingProduct.in_stock !== false} onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, in_stock: checked })} />
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={updateProduct}><Save className="w-4 h-4" /></Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingProduct(null)}><X className="w-4 h-4" /></Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ) : (
                              <TableRow key={product.id} className="hover:bg-muted/30" onMouseEnter={() => loadPubchemPreview(product.id, product.name)}>
                                <TableCell>
                                  <div className="w-10 h-10 bg-muted/50 rounded-lg overflow-hidden flex items-center justify-center border border-border/50">
                                    {pubchemPreviews[product.id] ? <img src={pubchemPreviews[product.id].url} alt={product.name} className="w-full h-full object-contain p-0.5" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} /> : <FlaskConical className="w-4 h-4 text-muted-foreground" />}
                                  </div>
                                </TableCell>
                                <TableCell className="font-medium">{product.name}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">{product.cas_number || '—'}</TableCell>
                                <TableCell>{product.price ? <Badge variant="secondary">₹{product.price}</Badge> : '—'}</TableCell>
                                <TableCell>
                                  <Switch
                                    checked={product.show_price !== false}
                                    onCheckedChange={async (checked) => {
                                      await supabase.from('products').update({ show_price: checked }).eq('id', product.id);
                                      fetchAllData();
                                    }}
                                  />
                                </TableCell>
                                <TableCell><span className="text-muted-foreground text-sm">{product.category || '—'}</span></TableCell>
                                <TableCell>
                                  <Badge variant={product.in_stock !== false ? 'default' : 'destructive'} className="text-xs">
                                    {product.in_stock !== false ? 'In Stock' : 'Out'}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingProduct({
                                      ...product,
                                      synonyms: Array.isArray(product.synonyms) ? product.synonyms.join(', ') : ''
                                    })}><Pencil className="w-4 h-4" /></Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteProduct(product.id)}><Trash2 className="w-4 h-4" /></Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            )
                          ))}
                          {filteredProducts.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-10">No products found</TableCell></TableRow>}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* SERVICES TAB */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add New Service</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2"><Label>Title</Label><Input value={newService.title} onChange={e => setNewService({ ...newService, title: e.target.value })} placeholder="Service title" /></div>
                      <div className="space-y-2"><Label>Description</Label><Input value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} placeholder="Description" /></div>
                      <div className="space-y-2"><Label>Icon (Lucide name)</Label><Input value={newService.icon} onChange={e => setNewService({ ...newService, icon: e.target.value })} placeholder="e.g. FlaskConical" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addService}><Plus className="w-4 h-4 mr-2" /> Add Service</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Services ({services.length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {services.map(service => (
                        editingService?.id === service.id ? (
                          <div key={service.id} className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5 space-y-3">
                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1"><Label className="text-xs">Title</Label><Input value={editingService.title} onChange={e => setEditingService({ ...editingService, title: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={editingService.description || ''} onChange={e => setEditingService({ ...editingService, description: e.target.value })} className="h-8 text-sm" /></div>
                              <div className="space-y-1"><Label className="text-xs">Icon (Lucide name)</Label><Input value={editingService.icon || ''} onChange={e => setEditingService({ ...editingService, icon: e.target.value })} className="h-8 text-sm" placeholder="e.g. FlaskConical" /></div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="hero" onClick={updateService}><Save className="w-3 h-3 mr-1" /> Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingService(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div key={service.id} className="flex items-start justify-between p-4 rounded-xl border border-border/50 hover:border-primary/20 hover:shadow-sm transition-all bg-background">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0"><Wrench className="w-5 h-5 text-primary" /></div>
                              <div>
                                <h3 className="font-semibold text-foreground text-sm">{service.title}</h3>
                                <p className="text-xs text-muted-foreground mt-0.5">{service.description}</p>
                                {service.icon && <Badge variant="outline" className="mt-1.5 text-[10px]">{service.icon}</Badge>}
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingService({ ...service })}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteService(service.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        )
                      ))}
                      {services.length === 0 && <p className="text-sm text-muted-foreground text-center py-8 col-span-2">No services yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* STATS TAB */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add New Stat</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div className="space-y-2"><Label>Icon</Label><Input value={newStat.icon} onChange={e => setNewStat({ ...newStat, icon: e.target.value })} placeholder="FlaskConical" /><p className="text-xs text-muted-foreground">FlaskConical, Users, Clock, Award, TrendingUp, Globe, Shield, Zap</p></div>
                      <div className="space-y-2"><Label>Value</Label><Input type="number" value={newStat.value} onChange={e => setNewStat({ ...newStat, value: e.target.value })} placeholder="1000" /></div>
                      <div className="space-y-2"><Label>Suffix</Label><Input value={newStat.suffix} onChange={e => setNewStat({ ...newStat, suffix: e.target.value })} placeholder="+" /></div>
                      <div className="space-y-2"><Label>Label</Label><Input value={newStat.label} onChange={e => setNewStat({ ...newStat, label: e.target.value })} placeholder="Products" /></div>
                      <div className="space-y-2"><Label>Description</Label><Input value={newStat.description} onChange={e => setNewStat({ ...newStat, description: e.target.value })} placeholder="Reference Standards" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addStat}><Plus className="w-4 h-4 mr-2" /> Add Stat</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Stats ({stats.length})</CardTitle><CardDescription>These appear in the "By The Numbers" section on the homepage</CardDescription></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {stats.map(stat => (
                        <div key={stat.id} className="p-4 rounded-xl border border-border/50 bg-background">
                          {editingStat?.id === stat.id ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-2">
                                <Input value={editingStat.icon} onChange={e => setEditingStat({ ...editingStat, icon: e.target.value })} placeholder="Icon" />
                                <Input type="number" value={editingStat.value} onChange={e => setEditingStat({ ...editingStat, value: e.target.value })} placeholder="Value" />
                                <Input value={editingStat.suffix} onChange={e => setEditingStat({ ...editingStat, suffix: e.target.value })} placeholder="Suffix" />
                                <Input value={editingStat.label} onChange={e => setEditingStat({ ...editingStat, label: e.target.value })} placeholder="Label" />
                              </div>
                              <Input value={editingStat.description || ''} onChange={e => setEditingStat({ ...editingStat, description: e.target.value })} placeholder="Description" />
                              <div className="flex gap-2">
                                <Button size="sm" variant="hero" onClick={updateStat}><Save className="w-3 h-3 mr-1" /> Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingStat(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                                  <span className="text-lg font-bold text-primary">{stat.suffix}</span>
                                </div>
                                <p className="font-semibold text-sm text-foreground">{stat.label}</p>
                                <p className="text-xs text-muted-foreground">{stat.description}</p>
                                <Badge variant="outline" className="mt-1 text-[10px]">{stat.icon}</Badge>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => setEditingStat({ ...stat })}><Pencil className="w-4 h-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteStat(stat.id)}><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      {stats.length === 0 && <p className="text-sm text-muted-foreground text-center py-8 col-span-2">No stats yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* TESTIMONIALS TAB */}
            {activeTab === 'testimonials' && (
              <div className="space-y-6">
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add New Testimonial</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-2"><Label>Name</Label><Input value={newTestimonial.name} onChange={e => setNewTestimonial({ ...newTestimonial, name: e.target.value })} placeholder="Dr. John Doe" /></div>
                      <div className="space-y-2"><Label>Role</Label><Input value={newTestimonial.role} onChange={e => setNewTestimonial({ ...newTestimonial, role: e.target.value })} placeholder="R&D Director" /></div>
                      <div className="space-y-2"><Label>Company</Label><Input value={newTestimonial.company} onChange={e => setNewTestimonial({ ...newTestimonial, company: e.target.value })} placeholder="PharmaCorp" /></div>
                      <div className="space-y-2"><Label>Rating (1-5)</Label><Input type="number" min="1" max="5" value={newTestimonial.rating} onChange={e => setNewTestimonial({ ...newTestimonial, rating: e.target.value })} /></div>
                    </div>
                    <div className="space-y-2 mt-4"><Label>Content</Label><Textarea value={newTestimonial.content} onChange={e => setNewTestimonial({ ...newTestimonial, content: e.target.value })} placeholder="What the client said..." rows={3} /></div>
                    <Button className="mt-4" variant="hero" onClick={addTestimonial}><Plus className="w-4 h-4 mr-2" /> Add Testimonial</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">Testimonials ({testimonials.length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {testimonials.map(t => (
                        <div key={t.id} className="p-4 rounded-xl border border-border/50 bg-background">
                          {editingTestimonial?.id === t.id ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-2">
                                <Input value={editingTestimonial.name} onChange={e => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })} placeholder="Name" />
                                <Input value={editingTestimonial.role || ''} onChange={e => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })} placeholder="Role" />
                                <Input value={editingTestimonial.company || ''} onChange={e => setEditingTestimonial({ ...editingTestimonial, company: e.target.value })} placeholder="Company" />
                                <Input type="number" min="1" max="5" value={editingTestimonial.rating} onChange={e => setEditingTestimonial({ ...editingTestimonial, rating: e.target.value })} placeholder="Rating" />
                              </div>
                              <Textarea value={editingTestimonial.content} onChange={e => setEditingTestimonial({ ...editingTestimonial, content: e.target.value })} rows={3} />
                              <div className="flex gap-2">
                                <Button size="sm" variant="hero" onClick={updateTestimonial}><Save className="w-3 h-3 mr-1" /> Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingTestimonial(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex gap-1 mb-2">{[...Array(t.rating || 5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-accent text-accent" />)}</div>
                                <p className="text-sm text-muted-foreground italic mb-2">"{t.content}"</p>
                                <p className="font-semibold text-sm text-foreground">{t.name}</p>
                                <p className="text-xs text-muted-foreground">{t.role} · {t.company}</p>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => setEditingTestimonial({ ...t })}><Pencil className="w-4 h-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 shrink-0" onClick={() => deleteTestimonial(t.id)}><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      {testimonials.length === 0 && <p className="text-sm text-muted-foreground text-center py-8 col-span-2">No testimonials yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* FAQ TAB */}
            {activeTab === 'faq' && (
              <div className="space-y-6">
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Add New FAQ</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2"><Label>Question</Label><Input value={newFaq.question} onChange={e => setNewFaq({ ...newFaq, question: e.target.value })} placeholder="What is your return policy?" /></div>
                      <div className="space-y-2"><Label>Answer</Label><Textarea value={newFaq.answer} onChange={e => setNewFaq({ ...newFaq, answer: e.target.value })} placeholder="Detailed answer..." rows={3} /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={addFaq}><Plus className="w-4 h-4 mr-2" /> Add FAQ</Button>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-base">FAQs ({faqs.length})</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {faqs.map(faq => (
                        <div key={faq.id} className="p-4 rounded-xl border border-border/50 bg-background">
                          {editingFaq?.id === faq.id ? (
                            <div className="space-y-3">
                              <Input value={editingFaq.question} onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })} placeholder="Question" />
                              <Textarea value={editingFaq.answer} onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })} rows={3} />
                              <div className="flex gap-2">
                                <Button size="sm" variant="hero" onClick={updateFaq}><Save className="w-3 h-3 mr-1" /> Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingFaq(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between">
                              <div className="flex-1 mr-4">
                                <p className="font-semibold text-sm text-foreground mb-1">{faq.question}</p>
                                <p className="text-xs text-muted-foreground">{faq.answer}</p>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => setEditingFaq({ ...faq })}><Pencil className="w-4 h-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 shrink-0" onClick={() => deleteFaq(faq.id)}><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      {faqs.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No FAQs yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* QUOTE REQUESTS TAB */}
            {activeTab === 'quotes' && (
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2"><ShoppingCart className="w-5 h-5 text-primary" /> Quote Requests</CardTitle>
                        <CardDescription>{quoteRequests.filter(q => q.status === 'pending').length} pending • {quoteRequests.length} total</CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => exportToCSV(quoteRequests, 'quote-requests', [
                        { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
                        { key: 'company', label: 'Company' }, { key: 'status', label: 'Status' }, { key: 'message', label: 'Message' },
                        { key: 'created_at', label: 'Date' }, { key: 'admin_notes', label: 'Admin Notes' },
                      ])}><Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV</Button>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search by name, email, company..." value={enquirySearch} onChange={e => setEnquirySearch(e.target.value)} className="pl-9 h-9" />
                      </div>
                      <div className="flex gap-1">
                        {['all', 'pending', 'reviewed', 'approved', 'rejected'].map(s => (
                          <Button key={s} size="sm" variant={enquiryStatusFilter === s ? 'default' : 'outline'} onClick={() => setEnquiryStatusFilter(s)} className="text-xs capitalize h-9">{s}</Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => { const filtered = filterBySearchAndStatus(quoteRequests, ['name', 'email', 'company', 'message']); return filtered.length > 0 ? (
                      <div className="space-y-4">
                        {filtered.map(quote => {
                          const prods = Array.isArray(quote.products) ? quote.products : [];
                          return (
                            <div key={quote.id} className="p-4 rounded-xl border border-border/50 bg-background space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-semibold text-foreground text-sm">{quote.name}</h3>
                                  <p className="text-xs text-muted-foreground">{quote.email} {quote.phone ? `• ${quote.phone}` : ''}</p>
                                  {quote.company && <p className="text-xs text-muted-foreground">Company: {quote.company}</p>}
                                </div>
                                <Badge variant={quote.status === 'pending' ? 'secondary' : quote.status === 'approved' ? 'default' : quote.status === 'rejected' ? 'destructive' : 'default'} className="text-xs shrink-0">
                                  {quote.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                  {quote.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {quote.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                  {quote.status}
                                </Badge>
                              </div>

                              {/* Products list */}
                              {prods.length > 0 && (
                                <div className="bg-muted/50 rounded-lg p-3">
                                  <p className="text-xs font-medium text-foreground mb-2">Products ({prods.length}):</p>
                                  <div className="space-y-1">
                                    {prods.map((p: any, i: number) => (
                                      <div key={i} className="flex justify-between text-xs">
                                        <span className="text-foreground">{p.name}</span>
                                        <span className="text-muted-foreground font-mono">CAS: {p.cas} • Qty: {p.quantity}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {quote.message && <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">{quote.message}</p>}

                              <div className="text-xs text-muted-foreground">Submitted: {new Date(quote.created_at).toLocaleString()}</div>

                              {/* Admin notes */}
                              {quote.admin_notes && (
                                <div className="bg-primary/5 border border-primary/20 rounded-lg p-2">
                                  <p className="text-xs font-medium text-primary mb-1">Admin Notes:</p>
                                  <p className="text-xs text-foreground">{quote.admin_notes}</p>
                                </div>
                              )}

                              {editingQuoteNotes?.id === quote.id && (
                                <div className="space-y-2">
                                  <Textarea
                                    rows={2}
                                    value={editingQuoteNotes.notes}
                                    onChange={e => setEditingQuoteNotes({ ...editingQuoteNotes, notes: e.target.value })}
                                    placeholder="Add admin notes..."
                                    className="text-xs"
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="hero" onClick={async () => {
                                      await supabase.from('quote_requests').update({ admin_notes: editingQuoteNotes.notes }).eq('id', quote.id);
                                      toast.success('Notes saved');
                                      setEditingQuoteNotes(null);
                                      fetchAllData();
                                    }}><Save className="w-3 h-3 mr-1" /> Save</Button>
                                    <Button size="sm" variant="ghost" onClick={() => setEditingQuoteNotes(null)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
                                  </div>
                                </div>
                              )}

                              <div className="flex flex-wrap gap-2">
                                {quote.status === 'pending' && (
                                  <>
                                    <Button size="sm" variant="default" onClick={async () => {
                                      await supabase.from('quote_requests').update({ status: 'reviewed' }).eq('id', quote.id);
                                      toast.success('Marked as reviewed');
                                      fetchAllData();
                                    }}><CheckCircle className="w-3 h-3 mr-1" /> Mark Reviewed</Button>
                                    <Button size="sm" variant="destructive" onClick={async () => {
                                      await supabase.from('quote_requests').update({ status: 'rejected' }).eq('id', quote.id);
                                      toast.success('Quote rejected');
                                      fetchAllData();
                                    }}><XCircle className="w-3 h-3 mr-1" /> Reject</Button>
                                  </>
                                )}
                                {quote.status === 'reviewed' && (
                                  <Button size="sm" variant="default" onClick={async () => {
                                    await supabase.from('quote_requests').update({ status: 'approved' }).eq('id', quote.id);
                                    toast.success('Quote approved');
                                    fetchAllData();
                                  }}><CheckCircle className="w-3 h-3 mr-1" /> Approve</Button>
                                )}
                                <Button size="sm" variant="outline" onClick={() => setEditingQuoteNotes({ id: quote.id, notes: quote.admin_notes || '' })}>
                                  <Pencil className="w-3 h-3 mr-1" /> {quote.admin_notes ? 'Edit Notes' : 'Add Notes'}
                                </Button>
                                <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => {
                                  await supabase.from('quote_requests').delete().eq('id', quote.id);
                                  toast.success('Quote deleted');
                                  fetchAllData();
                                }}><Trash2 className="w-3 h-3 mr-1" /> Delete</Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{enquirySearch || enquiryStatusFilter !== 'all' ? 'No matching results' : 'No quote requests yet'}</p>
                    ); })()}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'enquiries' && (
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Bulk Enquiries</CardTitle>
                        <CardDescription>{pureBulkEnquiries.filter(e => e.status === 'pending').length} pending • {pureBulkEnquiries.length} total</CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => exportToCSV(pureBulkEnquiries, 'bulk-enquiries', [
                        { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
                        { key: 'company', label: 'Company' }, { key: 'product_name', label: 'Product' }, { key: 'quantity', label: 'Quantity' },
                        { key: 'purity_required', label: 'Purity' }, { key: 'delivery_timeline', label: 'Timeline' },
                        { key: 'status', label: 'Status' }, { key: 'message', label: 'Message' }, { key: 'created_at', label: 'Date' },
                      ])}><Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV</Button>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search by name, email, product..." value={enquirySearch} onChange={e => setEnquirySearch(e.target.value)} className="pl-9 h-9" />
                      </div>
                      <div className="flex gap-1">
                        {['all', 'pending', 'reviewed', 'approved', 'rejected'].map(s => (
                          <Button key={s} size="sm" variant={enquiryStatusFilter === s ? 'default' : 'outline'} onClick={() => setEnquiryStatusFilter(s)} className="text-xs capitalize h-9">{s}</Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => { const filtered = filterBySearchAndStatus(pureBulkEnquiries, ['name', 'email', 'company', 'product_name', 'message']); return filtered.length > 0 ? (
                      <div className="space-y-4">
                        {filtered.map(enq => (
                          <div key={enq.id} className="p-4 rounded-xl border border-border/50 bg-background space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-semibold text-foreground text-sm">{enq.product_name}</h3>
                                <p className="text-xs text-muted-foreground">{enq.name} • {enq.email} {enq.phone ? `• ${enq.phone}` : ''}</p>
                                {enq.company && <p className="text-xs text-muted-foreground">Company: {enq.company}</p>}
                              </div>
                              <Badge variant={enq.status === 'pending' ? 'secondary' : enq.status === 'reviewed' ? 'default' : enq.status === 'approved' ? 'default' : 'destructive'} className="text-xs">
                                {enq.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                {enq.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                {enq.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                {enq.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                              <div><span className="text-muted-foreground">Qty:</span> <span className="font-medium">{enq.quantity}</span></div>
                              {enq.purity_required && <div><span className="text-muted-foreground">Purity:</span> <span className="font-medium">{enq.purity_required}</span></div>}
                              {enq.delivery_timeline && <div><span className="text-muted-foreground">Timeline:</span> <span className="font-medium">{enq.delivery_timeline}</span></div>}
                              <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{new Date(enq.created_at).toLocaleDateString()}</span></div>
                            </div>
                            {enq.message && <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg whitespace-pre-line">{enq.message}</p>}
                            <div className="flex gap-2">
                              {enq.status === 'pending' && (
                                <>
                                  <Button size="sm" variant="default" onClick={async () => {
                                    await supabase.from('bulk_enquiries').update({ status: 'reviewed' }).eq('id', enq.id);
                                    toast.success('Marked as reviewed');
                                    fetchAllData();
                                  }}><CheckCircle className="w-3 h-3 mr-1" /> Mark Reviewed</Button>
                                  <Button size="sm" variant="destructive" onClick={async () => {
                                    await supabase.from('bulk_enquiries').update({ status: 'rejected' }).eq('id', enq.id);
                                    toast.success('Enquiry rejected');
                                    fetchAllData();
                                  }}><XCircle className="w-3 h-3 mr-1" /> Reject</Button>
                                </>
                              )}
                              {enq.status === 'reviewed' && (
                                <Button size="sm" variant="default" onClick={async () => {
                                  await supabase.from('bulk_enquiries').update({ status: 'approved' }).eq('id', enq.id);
                                  toast.success('Enquiry approved');
                                  fetchAllData();
                                }}><CheckCircle className="w-3 h-3 mr-1" /> Approve</Button>
                              )}
                              <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => {
                                await supabase.from('bulk_enquiries').delete().eq('id', enq.id);
                                toast.success('Enquiry deleted');
                                fetchAllData();
                              }}><Trash2 className="w-3 h-3 mr-1" /> Delete</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{enquirySearch || enquiryStatusFilter !== 'all' ? 'No matching results' : 'No bulk enquiries yet'}</p>
                    ); })()}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* RESEARCH SERVICES TAB */}
            {activeTab === 'research' && (
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2"><Microscope className="w-5 h-5 text-primary" /> Research Service Enquiries</CardTitle>
                        <CardDescription>{researchEnquiries.filter(e => e.status === 'pending').length} pending • {researchEnquiries.length} total</CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => exportToCSV(researchEnquiries, 'research-enquiries', [
                        { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
                        { key: 'company', label: 'Company' }, { key: 'product_name', label: 'Services' },
                        { key: 'delivery_timeline', label: 'Timeline' }, { key: 'status', label: 'Status' },
                        { key: 'message', label: 'Message' }, { key: 'created_at', label: 'Date' },
                      ])}><Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV</Button>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search by name, email, company..." value={enquirySearch} onChange={e => setEnquirySearch(e.target.value)} className="pl-9 h-9" />
                      </div>
                      <div className="flex gap-1">
                        {['all', 'pending', 'reviewed', 'approved', 'rejected'].map(s => (
                          <Button key={s} size="sm" variant={enquiryStatusFilter === s ? 'default' : 'outline'} onClick={() => setEnquiryStatusFilter(s)} className="text-xs capitalize h-9">{s}</Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => { const filtered = filterBySearchAndStatus(researchEnquiries, ['name', 'email', 'company', 'product_name', 'message']); return filtered.length > 0 ? (
                      <div className="space-y-4">
                        {filtered.map(enq => {
                          const servicesRequested = enq.product_name?.replace('Research Services: ', '') || '';
                          return (
                            <div key={enq.id} className="p-4 rounded-xl border border-border/50 bg-background space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-semibold text-foreground text-sm">{enq.name}</h3>
                                  <p className="text-xs text-muted-foreground">{enq.email} {enq.phone ? `• ${enq.phone}` : ''}</p>
                                  {enq.company && <p className="text-xs text-muted-foreground">Company: {enq.company}</p>}
                                </div>
                                <Badge variant={enq.status === 'pending' ? 'secondary' : enq.status === 'reviewed' ? 'default' : enq.status === 'approved' ? 'default' : 'destructive'} className="text-xs shrink-0">
                                  {enq.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                  {enq.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {enq.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                  {enq.status}
                                </Badge>
                              </div>

                              {/* Services requested */}
                              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                                <p className="text-xs font-medium text-primary mb-1.5">Services Requested:</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {servicesRequested.split(', ').map((s: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="text-xs font-normal">{s}</Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-xs">
                                {enq.delivery_timeline && <div><span className="text-muted-foreground">Timeline:</span> <span className="font-medium">{enq.delivery_timeline}</span></div>}
                                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{new Date(enq.created_at).toLocaleDateString()}</span></div>
                              </div>

                              {enq.message && <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg whitespace-pre-line">{enq.message}</p>}

                              {enq.admin_notes && (
                                <div className="bg-accent/5 border border-accent/20 rounded-lg p-2">
                                  <p className="text-xs font-medium text-accent mb-1">Admin Notes:</p>
                                  <p className="text-xs text-foreground">{enq.admin_notes}</p>
                                </div>
                              )}

                              <div className="flex flex-wrap gap-2">
                                {enq.status === 'pending' && (
                                  <>
                                    <Button size="sm" variant="default" onClick={async () => {
                                      await supabase.from('bulk_enquiries').update({ status: 'reviewed' }).eq('id', enq.id);
                                      toast.success('Marked as reviewed');
                                      fetchAllData();
                                    }}><CheckCircle className="w-3 h-3 mr-1" /> Mark Reviewed</Button>
                                    <Button size="sm" variant="destructive" onClick={async () => {
                                      await supabase.from('bulk_enquiries').update({ status: 'rejected' }).eq('id', enq.id);
                                      toast.success('Enquiry rejected');
                                      fetchAllData();
                                    }}><XCircle className="w-3 h-3 mr-1" /> Reject</Button>
                                  </>
                                )}
                                {enq.status === 'reviewed' && (
                                  <Button size="sm" variant="default" onClick={async () => {
                                    await supabase.from('bulk_enquiries').update({ status: 'approved' }).eq('id', enq.id);
                                    toast.success('Enquiry approved');
                                    fetchAllData();
                                  }}><CheckCircle className="w-3 h-3 mr-1" /> Approve</Button>
                                )}
                                <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => {
                                  await supabase.from('bulk_enquiries').delete().eq('id', enq.id);
                                  toast.success('Enquiry deleted');
                                  fetchAllData();
                                }}><Trash2 className="w-3 h-3 mr-1" /> Delete</Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{enquirySearch || enquiryStatusFilter !== 'all' ? 'No matching results' : 'No research service enquiries yet'}</p>
                    ); })()}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2"><Star className="w-5 h-5 text-primary" /> Product Reviews</CardTitle>
                        <CardDescription>{allReviews.filter(r => !r.approved).length} pending approval • {allReviews.filter(r => r.approved).length} approved</CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => exportToCSV(allReviews, 'reviews', [
                        { key: 'user_name', label: 'User' }, { key: 'rating', label: 'Rating' },
                        { key: 'review_text', label: 'Review' }, { key: 'approved', label: 'Approved' }, { key: 'created_at', label: 'Date' },
                      ])}><Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV</Button>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search by user name, review text..." value={enquirySearch} onChange={e => setEnquirySearch(e.target.value)} className="pl-9 h-9" />
                      </div>
                      <div className="flex gap-1">
                        {['all', 'pending', 'approved'].map(s => (
                          <Button key={s} size="sm" variant={enquiryStatusFilter === s ? 'default' : 'outline'} onClick={() => setEnquiryStatusFilter(s)} className="text-xs capitalize h-9">{s}</Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => { const filtered = allReviews.filter(r => {
                      const matchesSearch = !enquirySearch || r.user_name.toLowerCase().includes(enquirySearch.toLowerCase()) || (r.review_text || '').toLowerCase().includes(enquirySearch.toLowerCase());
                      const matchesStatus = enquiryStatusFilter === 'all' || (enquiryStatusFilter === 'approved' ? r.approved : !r.approved);
                      return matchesSearch && matchesStatus;
                    }); return filtered.length > 0 ? (
                      <div className="space-y-3">
                        {filtered.map(review => {
                          const product = products.find(p => p.id === review.product_id);
                          return (
                            <div key={review.id} className={`p-4 rounded-xl border ${review.approved ? 'border-border/50 bg-background' : 'border-accent/30 bg-accent/5'}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm font-medium text-foreground">{review.user_name}</span>
                                    <div className="flex gap-0.5">
                                      {[1, 2, 3, 4, 5].map(s => (
                                        <Star key={s} className={`w-3 h-3 ${review.rating >= s ? 'fill-accent text-accent' : 'text-muted-foreground/30'}`} />
                                      ))}
                                    </div>
                                    <span className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString()}</span>
                                  </div>
                                  <p className="text-xs text-primary font-medium mb-1">{product?.name || 'Unknown Product'}</p>
                                  {review.review_text && <p className="text-sm text-muted-foreground">{review.review_text}</p>}
                                </div>
                                <Badge variant={review.approved ? 'default' : 'secondary'} className="text-xs shrink-0">
                                  {review.approved ? 'Approved' : 'Pending'}
                                </Badge>
                              </div>
                              <div className="flex gap-2 mt-3">
                                {!review.approved && (
                                  <Button size="sm" variant="default" onClick={async () => {
                                    await supabase.from('product_reviews').update({ approved: true }).eq('id', review.id);
                                    toast.success('Review approved');
                                    fetchAllData();
                                  }}><CheckCircle className="w-3 h-3 mr-1" /> Approve</Button>
                                )}
                                {review.approved && (
                                  <Button size="sm" variant="outline" onClick={async () => {
                                    await supabase.from('product_reviews').update({ approved: false }).eq('id', review.id);
                                    toast.success('Review unapproved');
                                    fetchAllData();
                                  }}><XCircle className="w-3 h-3 mr-1" /> Unapprove</Button>
                                )}
                                <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => {
                                  await supabase.from('product_reviews').delete().eq('id', review.id);
                                  toast.success('Review deleted');
                                  fetchAllData();
                                }}><Trash2 className="w-3 h-3 mr-1" /> Delete</Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{enquirySearch || enquiryStatusFilter !== 'all' ? 'No matching results' : 'No reviews yet'}</p>
                    ); })()}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'contact' && (
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Phone className="w-5 h-5 text-primary" /> Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {contactInfo ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2"><Label>Email</Label><Input value={contactInfo.email || ''} onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })} /></div>
                        <div className="space-y-2"><Label>Phone</Label><Input value={contactInfo.phone || ''} onChange={e => setContactInfo({ ...contactInfo, phone: e.target.value })} /></div>
                      </div>
                      <div className="space-y-2"><Label>Address</Label><Textarea value={contactInfo.address || ''} onChange={e => setContactInfo({ ...contactInfo, address: e.target.value })} /></div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2"><Label>Map Link</Label><Input value={contactInfo.map_link || ''} onChange={e => setContactInfo({ ...contactInfo, map_link: e.target.value })} /></div>
                        <div className="space-y-2"><Label>Working Hours</Label><Input value={contactInfo.working_hours || ''} onChange={e => setContactInfo({ ...contactInfo, working_hours: e.target.value })} /></div>
                      </div>
                      <h4 className="font-semibold text-foreground pt-2">Social Media Links</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="space-y-2"><Label>LinkedIn URL</Label><Input placeholder="https://linkedin.com/company/ncrl" value={contactInfo.linkedin_url || ''} onChange={e => setContactInfo({ ...contactInfo, linkedin_url: e.target.value })} /></div>
                        <div className="space-y-2"><Label>Instagram URL</Label><Input placeholder="https://instagram.com/ncrl" value={contactInfo.instagram_url || ''} onChange={e => setContactInfo({ ...contactInfo, instagram_url: e.target.value })} /></div>
                        <div className="space-y-2"><Label>Facebook URL</Label><Input placeholder="https://facebook.com/ncrl" value={contactInfo.facebook_url || ''} onChange={e => setContactInfo({ ...contactInfo, facebook_url: e.target.value })} /></div>
                      </div>
                      <Button onClick={saveContactInfo} disabled={saving} variant="hero"><Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save Changes'}</Button>
                    </>
                  ) : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
                </CardContent>
              </Card>
            )}

            {/* CONTACT ENQUIRIES TAB */}
            {activeTab === 'contact-enquiries' && (
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-primary" /> Contact Messages</CardTitle>
                        <CardDescription>Visitor enquiries submitted via the Contact Us form</CardDescription>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => exportToCSV(contactEnquiries, 'contact-messages', [
                        { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
                        { key: 'company', label: 'Company' }, { key: 'subject', label: 'Subject' },
                        { key: 'message', label: 'Message' }, { key: 'status', label: 'Status' }, { key: 'created_at', label: 'Date' },
                      ])}><Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV</Button>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search by name, email, subject..." value={enquirySearch} onChange={e => setEnquirySearch(e.target.value)} className="pl-9 h-9" />
                      </div>
                      <div className="flex gap-1">
                        {['all', 'new', 'responded'].map(s => (
                          <Button key={s} size="sm" variant={enquiryStatusFilter === s ? 'default' : 'outline'} onClick={() => setEnquiryStatusFilter(s)} className="text-xs capitalize h-9">{s}</Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => { const filtered = filterBySearchAndStatus(contactEnquiries, ['name', 'email', 'company', 'subject', 'message']); return filtered.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">{enquirySearch || enquiryStatusFilter !== 'all' ? 'No matching results' : 'No contact messages yet.'}</p>
                    ) : (
                      <div className="space-y-4">
                        {filtered.map((enq) => (
                          <Card key={enq.id} className="border-border/50">
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <div>
                                  <h4 className="font-semibold text-foreground">{enq.name}</h4>
                                  <p className="text-sm text-muted-foreground">{enq.email} {enq.phone && `· ${enq.phone}`}</p>
                                  {enq.company && <p className="text-sm text-muted-foreground">Company: {enq.company}</p>}
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge variant={enq.status === 'new' ? 'default' : enq.status === 'responded' ? 'secondary' : 'outline'}>
                                    {enq.status === 'new' && <Clock className="w-3 h-3 mr-1" />}
                                    {enq.status === 'responded' && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {enq.status}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">{new Date(enq.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                              {enq.subject && <p className="text-sm font-medium text-foreground mb-1">Subject: {enq.subject}</p>}
                              <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 mb-3">{enq.message}</p>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={async () => {
                                    await supabase.from('contact_enquiries').update({ status: 'responded' }).eq('id', enq.id);
                                    toast.success('Marked as responded');
                                    fetchAllData();
                                  }}
                                  disabled={enq.status === 'responded'}
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" /> Mark Responded
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  asChild
                                >
                                  <a href={`mailto:${enq.email}?subject=Re: ${enq.subject || 'Your enquiry to NCRL'}`}>
                                    <Send className="w-3 h-3 mr-1" /> Reply via Email
                                  </a>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive hover:text-destructive"
                                  onClick={async () => {
                                    await supabase.from('contact_enquiries').delete().eq('id', enq.id);
                                    toast.success('Message deleted');
                                    fetchAllData();
                                  }}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" /> Delete
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ); })()}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* USERS TAB */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                {/* Pending Admin Requests */}
                {adminRequests.filter(r => r.status === 'pending').length > 0 && (
                  <Card className="border-amber-500/30 bg-amber-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Clock className="w-5 h-5 text-amber-500" />
                        Pending Admin Requests ({adminRequests.filter(r => r.status === 'pending').length})
                      </CardTitle>
                      <CardDescription>New users requesting admin access. Approve or reject below.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {adminRequests.filter(r => r.status === 'pending').map(req => (
                        <div key={req.id} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-card">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                              <User className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                              <p className="font-medium text-sm text-foreground">{req.email}</p>
                              <p className="text-xs text-muted-foreground">Requested {new Date(req.created_at).toLocaleDateString()} at {new Date(req.created_at).toLocaleTimeString()}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-green-600 border-green-600/30 hover:bg-green-600/10" onClick={() => approveAdminRequest(req)}>
                              <CheckCircle className="w-4 h-4 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => rejectAdminRequest(req)}>
                              <XCircle className="w-4 h-4 mr-1" /> Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Previous Requests History */}
                {adminRequests.filter(r => r.status !== 'pending').length > 0 && (
                  <Card className="border-border/50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base"><Activity className="w-5 h-5 text-muted-foreground" /> Request History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Requested</TableHead>
                            <TableHead>Reviewed</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {adminRequests.filter(r => r.status !== 'pending').map(req => (
                            <TableRow key={req.id}>
                              <TableCell className="text-sm">{req.email}</TableCell>
                              <TableCell>
                                <Badge variant={req.status === 'approved' ? 'default' : 'destructive'} className={req.status === 'approved' ? 'bg-green-600' : ''}>
                                  {req.status === 'approved' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                                  {req.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">{req.reviewed_at ? new Date(req.reviewed_at).toLocaleDateString() : '-'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}

                {/* Direct Admin Creation */}
                <Card className="border-border/50 border-dashed border-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><Plus className="w-5 h-5 text-primary" /> Create New Admin (Direct)</CardTitle>
                    <CardDescription>Directly create a new admin account with email and password</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label>Email</Label><Input type="email" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)} placeholder="admin@example.com" /></div>
                      <div className="space-y-2"><Label>Password</Label><Input type="password" value={newAdminPassword} onChange={e => setNewAdminPassword(e.target.value)} placeholder="Min 6 characters" /></div>
                    </div>
                    <Button className="mt-4" variant="hero" onClick={createNewAdmin} disabled={creatingAdmin}>
                      {creatingAdmin ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Create Admin Account
                    </Button>
                  </CardContent>
                </Card>

                {/* All User Roles */}
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> All User Roles ({allUsers.length})</CardTitle>
                    <CardDescription>Manage user roles and admin access</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {allUsers.length === 0 ? (
                      <p className="text-muted-foreground text-sm">No user roles found.</p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>User ID</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {allUsers.map(ur => (
                            <TableRow key={ur.id}>
                              <TableCell className="font-mono text-xs max-w-[200px] truncate">{ur.user_id}</TableCell>
                              <TableCell>
                                <Badge variant={ur.role === 'admin' ? 'default' : 'secondary'} className={ur.role === 'admin' ? 'bg-primary' : ''}>
                                  {ur.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                                  {ur.role}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">{new Date(ur.created_at).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => removeUserRole(ur.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'forms' && (
              <Suspense fallback={<div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
                <FormEditorTab />
              </Suspense>
            )}

            {activeTab === 'ai-chat' && (
              <Card className="border-border/50 flex flex-col h-[calc(100vh-180px)] min-h-[500px]">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-base">AI Content Assistant</CardTitle>
                        <CardDescription className="text-xs">Manage all website content — AI asks permission before changes</CardDescription>
                      </div>
                    </div>
                    {chatMessages.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={clearChatHistory} className="text-xs text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear Chat
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                  <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatMessages.map(msg => (
                      <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'assistant' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                          {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        </div>
                        <div className={`max-w-[75%] p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'assistant' ? 'bg-muted text-foreground rounded-tl-sm' : 'bg-primary text-primary-foreground rounded-tr-sm'}`}>
                          {msg.role === 'assistant' ? (
                            <div className="prose prose-sm dark:prose-invert max-w-none">
                              <ReactMarkdown>{msg.content || ''}</ReactMarkdown>
                            </div>
                          ) : msg.content}
                          {!msg.content && chatLoading && msg.role === 'assistant' && <Loader2 className="w-4 h-4 animate-spin" />}
                        </div>
                      </div>
                    ))}
                    {chatLoading && chatMessages[chatMessages.length - 1]?.role === 'user' && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Bot className="w-4 h-4" /></div>
                        <div className="bg-muted p-3 rounded-2xl rounded-tl-sm"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
                      </div>
                    )}
                  </div>
                  {chatMessages.length <= 1 && (
                    <div className="px-4 pb-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Quick Actions:</p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: '🔍 Site Health Check', prompt: 'Run a site health check and suggest improvements' },
                          { label: '📋 Pending Enquiries', prompt: 'Show me a summary of all pending enquiries' },
                          { label: '📦 Add Product', prompt: 'Help me add a new pharmaceutical impurity product' },
                          { label: '❓ Add FAQ', prompt: 'Suggest and add 3 useful FAQs about our services' },
                          { label: '⭐ Add Testimonial', prompt: 'Generate and add a professional testimonial for a pharma client' },
                          { label: '🏠 Improve Hero', prompt: 'Suggest a better hero title and subtitle for our homepage and update it' },
                          { label: '📊 Update Stats', prompt: 'Review our current stats and suggest better numbers' },
                          { label: '🔑 SEO Suggestions', prompt: 'Analyze our content and suggest SEO improvements for each page' },
                        ].map(item => (
                          <button key={item.label} onClick={() => { setChatInput(item.prompt); chatInputRef.current?.focus(); }} className="text-xs px-3 py-1.5 bg-muted/80 hover:bg-primary/10 text-foreground rounded-full transition-colors border border-border/50 hover:border-primary/30">
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="p-4 border-t border-border/50">
                    <div className="flex gap-2">
                      <Input ref={chatInputRef} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); } }} placeholder="Ask AI to help with any content..." className="flex-1" disabled={chatLoading} />
                      <Button size="icon" variant="hero" onClick={sendChatMessage} disabled={!chatInput.trim() || chatLoading}><Send className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
