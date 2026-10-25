import { GoogleGenAI } from '@google/genai';
import { TicketPriority } from '@/types';

// Initialize Google Gen AI client
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || 'dummy-key-for-fallback',
});

// BookLeaf Knowledge Base context
const BOOKLEAF_KNOWLEDGE_BASE = `
Company Overview:
- BookLeaf Publishing is a self-publishing company operating in India and the US.
- Packages: Standard Free (no upfront cost) and Bestseller Breakthrough (premium, paid package with marketing/distribution add-ons).
- In-house printing facility and warehouse are located in Delhi. Print partners include Repro India and Epitome Books.

Royalty Policy:
- 80/20 royalty split: 80% of net profit per book goes to the author, 20% to BookLeaf.
- Net profit = MRP minus printing cost, platform commission (Amazon/Flipkart), and shipping charges.
- Calculated quarterly and paid within 45 days of quarter ending. Minimum payout threshold: ₹1,000 (rolls over if below).
- Paid via bank transfer linked in dashboard.

ISBN Policy:
- Unique ISBN assigned by BookLeaf under BookLeaf's publisher imprint.
- ISBN errors (duplicate, wrong book linked) are TREATED AS HIGH PRIORITY and escalated to production.

Printing & Quality:
- Standard print turnaround: 5-7 business days from order confirmation.
- Quality issues (misprints, binding defects): Arrange free reprint after photo verification.

Distribution & Availability:
- Listed on Amazon India, Flipkart, Amazon US, Amazon UK, and BookLeaf Store. New listings live in 7-10 days.
- Unavailable book status usually indicates a stock sync issue (triggers re-sync within 24-48 hours).

Communication Tone Guidelines:
- Empathetic and professional. Authors are partners, not customers to be managed.
- Acknowledge concerns before jumping to solutions. Be specific with actual numbers, dates, and statuses.
- Own mistakes directly (no corporate deflection). Give clear timelines (e.g., 48 hours) for investigations.
`;

export interface AIAnalysisResult {
    category: string;
    priority: TicketPriority;
    ai_drafted_response: string;
}


export async function analyzeAndDraftTicket(
    authorName: string,
    bookTitle: string,
    subject: string,
    description: string
): Promise<AIAnalysisResult> {
    const fallbackResult: AIAnalysisResult = {
        category: 'General Inquiry',
        priority: 'Medium',
        ai_drafted_response: `Dear ${authorName},\n\nThank you for reaching out to BookLeaf Publishing. We have received your query regarding "${subject}" and our support team is reviewing it. We will get back to you within 48 hours.\n\nWarm regards,\nBookLeaf Support Team`,
    };

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'dummy-key-for-fallback') {
        console.warn('Gemini API key missing. Using fallback response generation.');
        return fallbackResult;
    }

    try {
        const prompt = `
You are an expert AI support operations manager for BookLeaf Publishing. 
Analyze the following author support query and return a strict JSON object with three fields:
1. "category": Must be strictly one of these exact categories:
   - "Royalty & Payments"
   - "ISBN & Metadata Issues"
   - "Printing & Quality"
   - "Distribution & Availability"
   - "Book Status & Production Updates"
   - "General Inquiry"
2. "priority": Must be strictly one of: "Critical", "High", "Medium", "Low".
3. "ai_drafted_response": A professional, empathetic response written following BookLeaf's tone guidelines and Knowledge Base policies. Acknowledge the author's concern, provide specific next steps or timelines (e.g., 48 hours, 5-7 business days), and sign off warmly.

Use the following Knowledge Base for context:
${BOOKLEAF_KNOWLEDGE_BASE}

Author Name: ${authorName}
Book Title: ${bookTitle || 'General / Account Level'}
Ticket Subject: ${subject}
Ticket Description: ${description}

Return ONLY valid JSON matching this exact structure:
{
  "category": "...",
  "priority": "...",
  "ai_drafted_response": "..."
}
`;

        // Using Gemini Flash model for rapid and cost-effective generation
        const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                temperature: 0.3,
            },
        });

        const content = response.text;
        if (!content) {
            console.warn('Empty response returned from Gemini.')
            return fallbackResult;
        }

        const parsed = JSON.parse(content);
        return {
            category: parsed.category || fallbackResult.category,
            priority: parsed.priority || fallbackResult.priority,
            ai_drafted_response: parsed.ai_drafted_response || fallbackResult.ai_drafted_response,
        };
    } catch (error) {
        console.error('Gemini API Error (Graceful Degradation triggered):', error);
        return fallbackResult;
    }
}