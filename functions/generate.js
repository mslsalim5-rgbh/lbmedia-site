export async function onRequest(context) {
    const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Content-Type": "application/json"
    };

    if (context.request.method === "OPTIONS") {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    if (context.request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405, headers: corsHeaders });
    }

    try {
        let body = {};
        try {
            body = await context.request.json();
        } catch (e) {
            body = {};
        }

        const promptText = body.promptText || "";
        const systemInstruction = body.systemInstruction || "";
        const API_KEY = context.env.GEMINI_API_KEY;

        if (!API_KEY) {
            return new Response(
                JSON.stringify({ error: "لم يتم العثور على GEMINI_API_KEY في إعدادات Cloudflare" }),
                { status: 400, headers: corsHeaders }
            );
        }

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

        const payload = {
            contents: [{ role: "user", parts: [{ text: promptText }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2000 }
        };

        if (systemInstruction) {
            payload.systemInstruction = { parts: [{ text: systemInstruction }] };
        }

        const apiResponse = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await apiResponse.json();

        return new Response(JSON.stringify(data), {
            status: apiResponse.status,
            headers: corsHeaders
        });

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message || "حدث خطأ غير متوقع" }),
            { status: 500, headers: corsHeaders }
        );
    }
}
