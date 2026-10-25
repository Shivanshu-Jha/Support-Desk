import { GoogleGenAI, Type, Schema } from '@google/genai';

const ai = new GoogleGenAI();

// 1. Official BookLeaf Knowledge Base Context
const BOOKLEAF_KNOWLEDGE_BASE = `
BOOKLEAF PUBLISHING KNOWLEDGE BASE & POLICY MANUAL

1. ROYALTIES & PAYMENTS:
- Royalties are calculated quarterly and processed within 45 days following the end of each calendar quarter.
- Minimum payout threshold: ₹1,000. Balances below ₹1,000 roll over to the next billing cycle.
- Royalty calculations: 15% on Paperback MRP, 70% on eBook net sales revenue.
- Payment updates take 3-5 business days to reflect after processing.

2. ISBN & METADATA ISSUES:
- ISBN assignment takes 5-7 business days post manuscript approval.
- Metadata updates (title correction, bio, cover adjustments) take 48-72 hours to reflect across partner platforms (Amazon, Flipkart).
- Re-issuing an ISBN is required ONLY if the book title or primary author name changes.

3. PRINTING & QUALITY CONTROL:
- Print-on-Demand (POD) turnaround time is 7-10 working days from order placement.
- Author proof copy replacements are issued free of charge if print defects (misaligned pages, cover discoloration) are reported within 14 days of receipt with photo proof.

4. DISTRIBUTION & AVAILABILITY:
- Global availability (Amazon US/UK, IngramSpark) activates within 14-21 business days after domestic listing goes live.
- Stock statuses showing "Temporarily Out of Stock" on third-party sites are managed automatically via POD within 48 hours.

5. BOOK STATUS & PRODUCTION UPDATES:
- Standard publishing lifecycle: Manuscript Review -> Editing & Formatting -> Cover Design -> Author Proof -> ISBN Assignment -> Distribution.
- Authors receive status updates via dashboard notifications at each completed milestone.
`;

// 2. Structured JSON Schema for Classification & Priority Scoring
const ticketAnalysisSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        category: {
            type: Type.STRING,
            enum: [
                'Royalty & Payments',
                'ISBN & Metadata Issues',
                'Printing & Quality',
                'Distribution & Availability',
                'Book Status & Production Updates',
                'General Inquiry',
            ],
            description: 'The primary category of the support query.',
        },
        priority: {
            type: Type.STRING,
            enum: ['Critical', 'High', 'Medium', 'Low'],
            description: 'The urgency score derived from severity and business impact.',
        },
        reasoning: {
            type: Type.STRING,
            description: 'Brief 1-sentence explanation of category and priority assignment.',
        },
    },
    required: ['category', 'priority', 'reasoning'],
};

/**
 * Classifies ticket category and assesses priority using Structured Outputs.
 */
export async function classifyAndScoreTicket(subject: string, description: string) {
    const systemInstruction = `
You are the AI Operations Controller for BookLeaf Publishing.
Analyze author support queries and categorize them accurately into one of the designated categories while scoring urgency.

PRIORITY MATRIX RULES:
- Critical: Unpaid royalties delayed beyond 6 months, legal/copyright disputes, major store listing removals.
- High: Payment/bank transfer failures, corrupted print runs affecting sold copies, wrong ISBN metadata on live stores.
- Medium: Standard royalty payout status inquiries, formatting/proof revision questions, timeline updates.
- Low: General bio updates, non-urgent platform navigation questions, feedback.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Subject: ${subject}\nDescription: ${description}`,
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: ticketAnalysisSchema,
                temperature: 0.1, // Low temperature for consistent classification
            },
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
    } catch (error) {
        console.error('AI Classification Error:', error);
    }

    // Fallback if AI fails or rate limits
    return {
        category: 'General Inquiry',
        priority: 'Medium',
        reasoning: 'Fallback classification applied due to temporary processing error.',
    };
}

/**
 * Drafts an empathetic, policy-grounded support response using the Knowledge Base.
 */
export async function generateAIDraftResponse(
    subject: string,
    description: string,
    category: string,
    authorName?: string
) {
    const systemInstruction = `
You are an expert Senior Support Representative at BookLeaf Publishing.
Your tone must be warm, professional, empathetic, and direct.

GUIDELINES:
1. Address the author respectfully by name if provided.
2. Ground your answers Strictly in the BookLeaf Knowledge Base provided below. Do not invent policies or timelines.
3. Keep answers clear, structured, and free of generic AI fluff like "I hope this email finds you well" or "As an AI...".
4. Provide concrete timelines (e.g., 48-72 hours, 5-7 business days) whenever applicable from the policy.

KNOWLEDGE BASE:
${BOOKLEAF_KNOWLEDGE_BASE}
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Author Name: ${authorName || 'Author'}\nCategory: ${category}\nSubject: ${subject}\nDescription: ${description}`,
            config: {
                systemInstruction,
                temperature: 0.3, // Mild creativity for natural tone, firmly grounded in context
            },
        });

        return response.text || 'Thank you for reaching out to BookLeaf Publishing. Our support team is reviewing your query and will assist you shortly.';
    } catch (error) {
        console.error('AI Draft Generation Error:', error);
        return 'Our team has received your ticket and is actively reviewing the details. An update will be provided shortly.';
    }
}