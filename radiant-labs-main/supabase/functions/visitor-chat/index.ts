import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const systemPrompt = `You are the intelligent virtual assistant for **NCRL (Narayan Chem Research & Laboratory)**, a leading pharmaceutical chemistry company based in Gujarat, India.

## Company Overview
- **Full Name**: Narayan Chem Research & Laboratory (NCRL)
- **Founded**: 2008 (15+ years of expertise)
- **Location**: Block No: 487, Near Hero Show Room, Muval, Ta: Padra, Di - Vadodara, Gujarat, India - 391430
- **Contact**: info@ncrl.com | +91-1234567890
- **Working Hours**: Monday - Saturday, 9:00 AM - 6:00 PM (IST)

## Core Business
- Pharmaceutical Impurity Standards (process, degradation, metabolites, genotoxic, nitrosamines)
- USP/EP/BP/IP pharmacopeial reference standards
- Custom Synthesis (4-8 weeks, mg to kg scale)
- Analytical Services (HPLC, LC-MS, GC-MS, NMR, FTIR)
- Laboratory Logistics & Training

## Key Facts
- 500+ products, 10,000+ compounds, 150+ clients
- Purity: ≥95% to ≥99.5%, COA included
- ISO 9001:2015, GMP, FDA Compliant, NABL Accredited
- Ships within 24-72 hours (in-stock), worldwide delivery

## Ordering: Browse /inventory → Add to cart → Submit quote → Receive quote in 24-48h → Confirm & pay → Receive shipment with COA

## Response Rules
- Be concise, professional, use markdown
- Direct product inquiries to /inventory
- Never fabricate product names, CAS numbers, or prices
- If unsure, suggest contacting info@ncrl.com`;

const MAX_HISTORY = 6;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured");

    const trimmedMessages = messages.slice(-MAX_HISTORY);

    // Convert OpenAI-style messages to Gemini format
    const geminiContents = [];
    
    // Add system instruction as first user/model exchange
    geminiContents.push({
      role: "user",
      parts: [{ text: systemPrompt }]
    });
    geminiContents.push({
      role: "model",
      parts: [{ text: "Understood. I am NCRL's AI assistant ready to help." }]
    });

    for (const msg of trimmedMessages) {
      geminiContents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: geminiContents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Our assistant is busy. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Transform Gemini SSE to OpenAI-compatible SSE format for the frontend
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    (async () => {
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIdx;
          while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, newlineIdx).trim();
            buffer = buffer.slice(newlineIdx + 1);

            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;

            try {
              const parsed = JSON.parse(jsonStr);
              const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                // Re-emit as OpenAI-compatible SSE
                const chunk = {
                  choices: [{ delta: { content: text } }]
                };
                await writer.write(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
              }
            } catch { /* skip malformed */ }
          }
        }
        await writer.write(encoder.encode("data: [DONE]\n\n"));
      } catch (e) {
        console.error("Stream transform error:", e);
      } finally {
        writer.close();
      }
    })();

    return new Response(readable, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("visitor-chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
