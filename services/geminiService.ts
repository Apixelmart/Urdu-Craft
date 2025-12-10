
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to remove Markdown code blocks and extract JSON object
const cleanJson = (text: string): string => {
    if (!text) return "{}";
    
    // 1. Try to find the first '{' and last '}'
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    
    if (start !== -1 && end !== -1) {
        return text.substring(start, end + 1);
    }
    
    // 2. Fallback: simple cleanup
    let cleaned = text.trim();
    cleaned = cleaned.replace(/```json/g, '').replace(/```/g, '');
    return cleaned.trim();
}

// Smart Fallback generator if AI fails
const getFallbackContent = (topic: string): AutoPosterContent => {
    const lowerTopic = topic.toLowerCase();
    
    if (lowerTopic.includes('sale') || lowerTopic.includes('discount') || lowerTopic.includes('offer')) {
        return {
            headline: "شاندار سیل",
            subheadline: "50٪ تک کی بڑی رعایت",
            body: "محدود وقت کی پیشکش۔ آج ہی تشریف لائیں اور فائدہ اٹھائیں۔",
            cta: "ابھی خریدیں"
        };
    }
    
    if (lowerTopic.includes('food') || lowerTopic.includes('biryani') || lowerTopic.includes('restaurant')) {
        return {
            headline: "لاجواب ذائقہ",
            subheadline: "تازہ اور معیاری کھانے",
            body: "اپنے دوستوں اور فیملی کے ساتھ بہترین کھانوں کا لطف اٹھائیں۔",
            cta: "آرڈر کریں"
        };
    }

    if (lowerTopic.includes('tech') || lowerTopic.includes('mobile') || lowerTopic.includes('computer')) {
        return {
            headline: "جدید ٹیکنالوجی",
            subheadline: "بہترین گیجٹس مناسب قیمت پر",
            body: "ہمارے پاس تمام برانڈز کی جدید ترین مصنوعات دستیاب ہیں۔",
            cta: "رابطہ کریں"
        };
    }

    // Generic Fallback
    return {
        headline: "بہترین پیشکش",
        subheadline: "آپ کی پسند کے مطابق",
        body: "معیار اور بھروسے کا دوسرا نام۔ آج ہی آزمائیں۔",
        cta: "مزید جانیں"
    };
}

export const generateUrduContent = async (topic: string, type: 'headline' | 'body' | 'ideas'): Promise<string> => {
  try {
    let prompt = "";
    if (type === 'headline') {
      prompt = `Write a catchy, short, and professional advertising headline in Urdu for a poster about: "${topic}". Only return the Urdu text. No English translation.`;
    } else if (type === 'body') {
      prompt = `Write a short, persuasive marketing paragraph (max 2 sentences) in Urdu for a poster about: "${topic}". Only return the Urdu text.`;
    } else {
      prompt = `Give me 3 creative ideas for a poster design about "${topic}". Respond in English but suggest Urdu text to use.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "معذرت، مواد دستیاب نہیں";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "بہترین سروس دستیاب ہے"; // Generic fallback
  }
};

export interface AutoPosterContent {
  headline: string;
  subheadline: string;
  body: string;
  cta: string;
}

export const generateAutoPosterContent = async (topic: string): Promise<AutoPosterContent> => {
    try {
        const prompt = `
        You are an expert copywriter for Urdu marketing posters.
        I need content for a poster about: "${topic}".
        
        Return a valid JSON object with these fields (values in Urdu):
        - headline: Max 5 words.
        - subheadline: Max 7 words.
        - body: Max 15 words.
        - cta: Call to Action.

        Example JSON:
        { "headline": "...", "subheadline": "...", "body": "...", "cta": "..." }
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });

        const rawText = response.text || '{}';
        const cleanedText = cleanJson(rawText);
        
        let data;
        try {
            data = JSON.parse(cleanedText);
        } catch (e) {
            console.warn("JSON Parse Failed, using fallback", e);
            return getFallbackContent(topic);
        }
        
        // Ensure all fields exist
        return {
            headline: data.headline || "بہترین آفر",
            subheadline: data.subheadline || "آج ہی حاصل کریں",
            body: data.body || "ہمارے پاس بہترین معیار دستیاب ہے۔",
            cta: data.cta || "رابطہ کریں"
        };

    } catch (error) {
        console.error("Gemini Auto Gen Error (Text):", error);
        return getFallbackContent(topic);
    }
}

export const generatePosterBackground = async (topic: string, stylePrompt: string): Promise<string | null> => {
    try {
        if (!stylePrompt) return null;

        const prompt = `Generate a high quality background image for a poster about: "${topic}". 
        Style: ${stylePrompt}. 
        Important: It must be a background texture, abstract pattern, or scenic view. 
        It should NOT be a product shot. It should be suitable for placing text over (not too busy in the center).
        Aspect Ratio: Square.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            }
        });

        if (response.candidates && response.candidates[0].content.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64String = part.inlineData.data;
                    return `data:image/png;base64,${base64String}`;
                }
            }
        }
        return null;

    } catch (error) {
        console.error("Gemini Image Gen Error:", error);
        return null;
    }
}

export const generateProductImage = async (topic: string): Promise<string | null> => {
    try {
        const prompt = `Generate a high-quality, professional commercial advertising product photography image of: "${topic}".
        The image should focus SOLELY on the product/subject.
        Lighting: Studio lighting, cinematic, high contrast.
        Background: Simple, blurred, or solid color to make the product pop.
        Style: Realistic, 4k, advertising standard.
        Aspect Ratio: Square.
        Do not include text.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            }
        });

        if (response.candidates && response.candidates[0].content.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64String = part.inlineData.data;
                    return `data:image/png;base64,${base64String}`;
                }
            }
        }
        return null;

    } catch (error) {
        console.error("Gemini Product Image Gen Error:", error);
        return null;
    }
}

export interface SuggestedPalette {
    background: string;
    text: string;
    accent: string;
    reason: string;
}

export const suggestImprovedPalette = async (topic: string): Promise<SuggestedPalette | null> => {
    try {
        const prompt = `
        Act as a professional graphic designer. 
        Suggest a beautiful, high-contrast, harmonious color palette for a poster about: "${topic || 'General Marketing'}".
        
        Return JSON only:
        {
            "background": "#hex",
            "text": "#hex",
            "accent": "#hex",
            "reason": "short explanation"
        }
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });
        
        const cleaned = cleanJson(response.text || '{}');
        return JSON.parse(cleaned) as SuggestedPalette;

    } catch (e) {
        console.error("Color Suggestion Failed:", e);
        return null;
    }
}