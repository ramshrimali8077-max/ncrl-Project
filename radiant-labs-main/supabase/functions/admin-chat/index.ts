import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Fetch current site data as context for the AI — only when needed
async function getSiteContext() {
  const [products, services, stats, testimonials, faqs, homeContent, aboutContent, contactInfo] = await Promise.all([
    supabase.from('products').select('id, name, category, cas_number, purity, in_stock, price, show_price').order('name').limit(100),
    supabase.from('services').select('*').order('created_at'),
    supabase.from('stats').select('*').order('sort_order'),
    supabase.from('testimonials').select('*').order('created_at'),
    supabase.from('faqs').select('*').order('sort_order'),
    supabase.from('home_content').select('*').limit(1).single(),
    supabase.from('about_content').select('title, description, mission, vision').limit(1).single(),
    supabase.from('contact_info').select('*').limit(1).single(),
  ]);

  return {
    products_count: products.data?.length || 0,
    products_sample: (products.data || []).slice(0, 20).map(p => `${p.name} (${p.category || 'uncategorized'}, ${p.in_stock ? 'in stock' : 'out of stock'})`),
    categories: [...new Set((products.data || []).map(p => p.category).filter(Boolean))],
    services: (services.data || []).map(s => s.title),
    stats: (stats.data || []).map(s => `${s.label}: ${s.value}${s.suffix || ''}`),
    testimonials_count: testimonials.data?.length || 0,
    faqs_count: faqs.data?.length || 0,
    faqs: (faqs.data || []).map(f => f.question),
    hero_title: homeContent.data?.hero_title || '',
    hero_subtitle: homeContent.data?.hero_subtitle || '',
    about_mission: aboutContent.data?.mission || '',
    about_vision: aboutContent.data?.vision || '',
    contact_email: contactInfo.data?.email || '',
    contact_phone: contactInfo.data?.phone || '',
  };
}

// Tool definitions for the AI
const tools = [
  {
    type: "function",
    function: {
      name: "add_product",
      description: "Add a new product to the catalog",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Product name" },
          category: { type: "string", description: "Category: Pharmaceutical Impurities, Reference Standards, Custom Synthesis, Metabolites, Nitrosamines" },
          description: { type: "string", description: "Technical product description" },
          molecular_formula: { type: "string", description: "Molecular formula e.g. C10H13NO2" },
          cas_number: { type: "string", description: "CAS number e.g. 134523-03-8" },
          molecular_weight: { type: "string", description: "Molecular weight" },
          purity: { type: "string", description: "Purity e.g. ≥98%" },
          price: { type: "number", description: "Price in INR" },
          storage_conditions: { type: "string", description: "Storage conditions" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_faq",
      description: "Add a new FAQ to the website",
      parameters: {
        type: "object",
        properties: {
          question: { type: "string" },
          answer: { type: "string" },
        },
        required: ["question", "answer"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_testimonial",
      description: "Add a new client testimonial",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Client name" },
          role: { type: "string", description: "Job title" },
          company: { type: "string", description: "Company name" },
          content: { type: "string", description: "Testimonial text" },
          rating: { type: "number", description: "Rating 1-5" },
        },
        required: ["name", "content"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_service",
      description: "Add a new service to the website",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          icon: { type: "string", description: "Lucide icon name: FlaskConical, Microscope, TestTube, Beaker, etc." },
        },
        required: ["title", "description"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_hero",
      description: "Update the homepage hero section title and/or subtitle",
      parameters: {
        type: "object",
        properties: {
          hero_title: { type: "string" },
          hero_subtitle: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_stat",
      description: "Add or update a statistic on the website",
      parameters: {
        type: "object",
        properties: {
          label: { type: "string", description: "Stat label e.g. Products" },
          value: { type: "number", description: "Numeric value" },
          suffix: { type: "string", description: "Suffix like + or %" },
          icon: { type: "string", description: "Lucide icon name" },
          description: { type: "string" },
        },
        required: ["label", "value"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_contact_info",
      description: "Update contact information",
      parameters: {
        type: "object",
        properties: {
          email: { type: "string" },
          phone: { type: "string" },
          address: { type: "string" },
          working_hours: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_item",
      description: "Delete an item from a table by its name or question text",
      parameters: {
        type: "object",
        properties: {
          table: { type: "string", enum: ["products", "services", "faqs", "testimonials", "stats"] },
          search_text: { type: "string", description: "Name/title/question to search for" },
        },
        required: ["table", "search_text"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_enquiry_summary",
      description: "Get a summary of all pending enquiries and their statuses",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "site_health_check",
      description: "Analyze current site content and suggest improvements",
      parameters: { type: "object", properties: {} },
    },
  },
];

// Execute tool calls
async function executeTool(name: string, args: any): Promise<string> {
  switch (name) {
    case "add_product": {
      const structureUrl = args.molecular_formula || args.name;
      const { error } = await supabase.from('products').insert([{
        name: args.name,
        category: args.category || 'Pharmaceutical Impurities',
        description: args.description || null,
        molecular_formula: args.molecular_formula || null,
        cas_number: args.cas_number || null,
        molecular_weight: args.molecular_weight || null,
        purity: args.purity || null,
        price: args.price || null,
        storage_conditions: args.storage_conditions || 'Store at room temperature',
        molecular_structure_image: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(structureUrl)}/PNG?image_size=200x200`,
      }]);
      return error ? `❌ Failed: ${error.message}` : `✅ Product "${args.name}" added successfully!`;
    }
    case "add_faq": {
      const { data: maxOrder } = await supabase.from('faqs').select('sort_order').order('sort_order', { ascending: false }).limit(1);
      const nextOrder = (maxOrder?.[0]?.sort_order || 0) + 1;
      const { error } = await supabase.from('faqs').insert([{ question: args.question, answer: args.answer, sort_order: nextOrder }]);
      return error ? `❌ Failed: ${error.message}` : `✅ FAQ added: "${args.question}"`;
    }
    case "add_testimonial": {
      const { error } = await supabase.from('testimonials').insert([{
        name: args.name, role: args.role || null, company: args.company || null,
        content: args.content, rating: args.rating || 5,
      }]);
      return error ? `❌ Failed: ${error.message}` : `✅ Testimonial from "${args.name}" added!`;
    }
    case "add_service": {
      const { error } = await supabase.from('services').insert([{
        title: args.title, description: args.description, icon: args.icon || 'FlaskConical',
      }]);
      return error ? `❌ Failed: ${error.message}` : `✅ Service "${args.title}" added!`;
    }
    case "update_hero": {
      const { data: home } = await supabase.from('home_content').select('id').limit(1).single();
      if (!home) return "❌ No home content found to update";
      const updates: any = {};
      if (args.hero_title) updates.hero_title = args.hero_title;
      if (args.hero_subtitle) updates.hero_subtitle = args.hero_subtitle;
      const { error } = await supabase.from('home_content').update(updates).eq('id', home.id);
      return error ? `❌ Failed: ${error.message}` : `✅ Hero section updated!`;
    }
    case "update_stat": {
      const { data: existing } = await supabase.from('stats').select('id').eq('label', args.label).limit(1);
      if (existing && existing.length > 0) {
        const updates: any = { value: args.value };
        if (args.suffix) updates.suffix = args.suffix;
        if (args.icon) updates.icon = args.icon;
        if (args.description) updates.description = args.description;
        const { error } = await supabase.from('stats').update(updates).eq('id', existing[0].id);
        return error ? `❌ Failed: ${error.message}` : `✅ Stat "${args.label}" updated!`;
      } else {
        const { data: maxOrder } = await supabase.from('stats').select('sort_order').order('sort_order', { ascending: false }).limit(1);
        const { error } = await supabase.from('stats').insert([{
          label: args.label, value: args.value, suffix: args.suffix || '+',
          icon: args.icon || 'FlaskConical', description: args.description || null,
          sort_order: (maxOrder?.[0]?.sort_order || 0) + 1,
        }]);
        return error ? `❌ Failed: ${error.message}` : `✅ Stat "${args.label}" added!`;
      }
    }
    case "update_contact_info": {
      const { data: contact } = await supabase.from('contact_info').select('id').limit(1).single();
      if (!contact) return "❌ No contact info found";
      const updates: any = {};
      if (args.email) updates.email = args.email;
      if (args.phone) updates.phone = args.phone;
      if (args.address) updates.address = args.address;
      if (args.working_hours) updates.working_hours = args.working_hours;
      const { error } = await supabase.from('contact_info').update(updates).eq('id', contact.id);
      return error ? `❌ Failed: ${error.message}` : `✅ Contact info updated!`;
    }
    case "delete_item": {
      const searchCol = args.table === 'faqs' ? 'question' : args.table === 'stats' ? 'label' : args.table === 'services' ? 'title' : 'name';
      const { data } = await supabase.from(args.table).select('id, ' + searchCol).ilike(searchCol, `%${args.search_text}%`).limit(1);
      if (!data || data.length === 0) return `❌ No ${args.table} item matching "${args.search_text}" found`;
      const { error } = await supabase.from(args.table).delete().eq('id', data[0].id);
      return error ? `❌ Failed: ${error.message}` : `✅ Deleted "${data[0][searchCol]}" from ${args.table}`;
    }
    case "get_enquiry_summary": {
      const [quotes, bulk, contact] = await Promise.all([
        supabase.from('quote_requests').select('status').order('created_at', { ascending: false }),
        supabase.from('bulk_enquiries').select('status').order('created_at', { ascending: false }),
        supabase.from('contact_enquiries').select('status').order('created_at', { ascending: false }),
      ]);
      const qPending = (quotes.data || []).filter(q => q.status === 'pending').length;
      const bPending = (bulk.data || []).filter(b => b.status === 'pending').length;
      const cNew = (contact.data || []).filter(c => c.status === 'new').length;
      return `📊 **Enquiry Summary:**\n- Quote Requests: ${qPending} pending / ${(quotes.data || []).length} total\n- Bulk Enquiries: ${bPending} pending / ${(bulk.data || []).length} total\n- Contact Messages: ${cNew} new / ${(contact.data || []).length} total`;
    }
    case "site_health_check": {
      const ctx = await getSiteContext();
      const issues: string[] = [];
      const suggestions: string[] = [];

      if (ctx.products_count < 10) issues.push(`Only ${ctx.products_count} products — consider adding more to build credibility`);
      if (ctx.faqs_count < 5) issues.push(`Only ${ctx.faqs_count} FAQs — add more to reduce support questions`);
      if (ctx.testimonials_count < 3) issues.push(`Only ${ctx.testimonials_count} testimonials — more social proof needed`);
      if (!ctx.about_mission) issues.push("Mission statement is empty");
      if (!ctx.about_vision) issues.push("Vision statement is empty");
      if (ctx.services.length < 3) issues.push(`Only ${ctx.services.length} services listed`);
      if (ctx.stats.length < 3) issues.push(`Only ${ctx.stats.length} stats shown`);

      if (ctx.products_count > 0) suggestions.push("Consider adding product descriptions for items without them");
      suggestions.push("Keep FAQs updated with common customer questions");
      suggestions.push("Add recent testimonials from satisfied clients");
      if (!ctx.hero_subtitle) suggestions.push("Add a compelling subtitle to the hero section");

      return `🏥 **Site Health Report:**\n\n**Issues (${issues.length}):**\n${issues.length ? issues.map(i => `⚠️ ${i}`).join('\n') : '✅ No critical issues!'}\n\n**Suggestions:**\n${suggestions.map(s => `💡 ${s}`).join('\n')}\n\n**Current Stats:**\n- ${ctx.products_count} products across ${ctx.categories.length} categories\n- ${ctx.services.length} services\n- ${ctx.stats.length} stats\n- ${ctx.testimonials_count} testimonials\n- ${ctx.faqs_count} FAQs`;
    }
    default:
      return `❌ Unknown tool: ${name}`;
  }
}

const systemPrompt = `You are an expert admin assistant for **NCRL (Narayan Chem Research & Laboratory)**. You can **directly manage the website** using your tools.

## What You Can Do:
1. **Add products** — Add new pharmaceutical impurities, reference standards, custom synthesis items
2. **Add FAQs** — Create new frequently asked questions
3. **Add testimonials** — Add client reviews and testimonials
4. **Add services** — Add new service offerings
5. **Update hero** — Change homepage hero title and subtitle
6. **Update stats** — Add or modify company statistics
7. **Update contact info** — Change email, phone, address, hours
8. **Delete items** — Remove products, services, FAQs, testimonials, stats
9. **Get enquiry summary** — See pending enquiries across all channels
10. **Site health check** — Analyze site content and get improvement suggestions

## ⚠️ CRITICAL RULE — ALWAYS ASK PERMISSION FIRST:
- Before executing ANY tool that **adds, updates, or deletes** content, you MUST first describe exactly what you plan to do and ask the admin to confirm.
- Only execute the tool AFTER the admin confirms with "yes", "go ahead", "do it", "confirm", "proceed", or similar affirmative response.
- For **read-only** tools (get_enquiry_summary, site_health_check), you can execute immediately without asking.
- If the admin explicitly says "just do it" or "don't ask, just add it" in their message, you may skip the confirmation.

## Important Rules:
- Confirm what you did after executing a tool
- For products: use proper pharma naming conventions
- For SEO content: keep titles <60 chars, descriptions <160 chars
- Be proactive — suggest improvements when appropriate
- Use markdown formatting for clear responses
- After making changes, let the admin know to click "Refresh Data" to see updates

## Company Context:
- NCRL specializes in pharmaceutical impurity standards, reference standards, and custom synthesis
- Based in Vadodara, Gujarat, India
- 15+ years experience, 500+ products, 150+ clients
- Certifications: ISO 9001:2015, GMP, FDA Compliant, NABL Accredited`;

// Determine if this is a first message or follow-up
function isFirstMessage(messages: any[]): boolean {
  // If only 1 user message, it's the first interaction — fetch context
  const userMessages = messages.filter((m: any) => m.role === 'user');
  return userMessages.length <= 1;
}

// Maximum messages to send to AI
const MAX_HISTORY = 10;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured");

    // Only fetch context on first message or tool-related requests to save DB calls
    let contextMsg = '';
    const lastUserMsg = messages.filter((m: any) => m.role === 'user').pop()?.content?.toLowerCase() || '';
    const needsContext = isFirstMessage(messages) ||
      lastUserMsg.includes('health') ||
      lastUserMsg.includes('status') ||
      lastUserMsg.includes('how many') ||
      lastUserMsg.includes('overview') ||
      lastUserMsg.includes('summary');

    if (needsContext) {
      const siteContext = await getSiteContext();
      contextMsg = `\n\n[CURRENT SITE DATA]\nProducts: ${siteContext.products_count} (Categories: ${siteContext.categories.join(', ')})\nServices: ${siteContext.services.join(', ')}\nStats: ${siteContext.stats.join(', ')}\nFAQs: ${siteContext.faqs_count}\nTestimonials: ${siteContext.testimonials_count}\nHero: "${siteContext.hero_title}" / "${siteContext.hero_subtitle}"`;
    }

    // Trim conversation history
    const trimmedMessages = messages.slice(-MAX_HISTORY);

    // First call — may return tool calls (use flash for cost savings)
    const firstResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GEMINI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gemini-2.0-flash",
        messages: [
          { role: "system", content: systemPrompt + contextMsg },
          ...trimmedMessages,
        ],
        tools,
        stream: false,
      }),
    });

    if (!firstResponse.ok) {
      if (firstResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (firstResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const errorText = await firstResponse.text();
      console.error("AI gateway error:", firstResponse.status, errorText);
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const firstResult = await firstResponse.json();
    const choice = firstResult.choices?.[0];

    // Check if AI wants to call tools
    if (choice?.message?.tool_calls && choice.message.tool_calls.length > 0) {
      const toolResults: any[] = [];
      
      for (const toolCall of choice.message.tool_calls) {
        const fnName = toolCall.function.name;
        let fnArgs: any = {};
        try {
          fnArgs = JSON.parse(toolCall.function.arguments);
        } catch {}
        
        const result = await executeTool(fnName, fnArgs);
        toolResults.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: result,
        });
      }

      // Second call with tool results — stream this one
      const secondResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.0-flash",
          messages: [
            { role: "system", content: systemPrompt + contextMsg },
            ...trimmedMessages,
            choice.message,
            ...toolResults,
          ],
          stream: true,
        }),
      });

      if (!secondResponse.ok) {
        const errText = await secondResponse.text();
        console.error("Second AI call failed:", errText);
        const fallback = toolResults.map(t => t.content).join('\n\n');
        return new Response(JSON.stringify({ choices: [{ message: { content: fallback } }] }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(secondResponse.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // No tool calls — stream the response (reuse first result content instead of re-calling)
    const content = choice?.message?.content || "I'm here to help manage your NCRL website. What would you like to do?";
    
    // Return as a simple JSON response to avoid an extra AI call
    return new Response(
      JSON.stringify({ choices: [{ message: { content } }] }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (e) {
    console.error("admin-chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
