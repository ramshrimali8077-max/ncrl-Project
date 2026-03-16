import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query } = await req.json();

    if (!query) {
      return new Response(
        JSON.stringify({ error: "Missing query" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Step 1: SQL pre-filtering (free)
    const searchTerms = query.trim().split(/\s+/).filter((t: string) => t.length > 2);
    let dbMatches: any[] = [];

    if (searchTerms.length > 0) {
      const orConditions = searchTerms
        .map((term: string) => `name.ilike.%${term}%,category.ilike.%${term}%,description.ilike.%${term}%,cas_number.ilike.%${term}%,molecular_formula.ilike.%${term}%`)
        .join(',');

      const { data } = await supabase
        .from('products')
        .select('id, name, category, cas_number, description')
        .or(orConditions)
        .limit(50);

      dbMatches = data || [];
    }

    // If SQL found enough results, skip AI
    if (dbMatches.length >= 3) {
      return new Response(
        JSON.stringify({ matchedIds: dbMatches.map((p: any) => p.id) }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Step 2: Fall back to Gemini AI for semantic queries
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ matchedIds: dbMatches.map((p: any) => p.id) }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: allProducts } = await supabase
      .from('products')
      .select('id, name, category, cas_number, description')
      .order('name')
      .limit(200);

    const productSummary = (allProducts || []).map((p: any) =>
      `${p.id}|${p.name}|${p.cas_number || ''}|${p.category || ''}|${p.description?.slice(0, 80) || ''}`
    ).join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{
                text: `Return ONLY a JSON array of matching product IDs. Match by name, CAS, category, description. Max 50 results. No explanation.\n\nProducts:\n${productSummary}\n\nQuery: ${query}`
              }]
            }
          ],
          generationConfig: { temperature: 0.1 },
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ matchedIds: dbMatches.map((p: any) => p.id) }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

    const jsonMatch = content.match(/\[[\s\S]*?\]/);
    const matchedIds: string[] = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    return new Response(
      JSON.stringify({ matchedIds }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("ai-search error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
