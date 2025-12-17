import { GoogleGenAI } from "@google/genai";
import { ArtStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getStyleDescription = (style: ArtStyle): string => {
  switch (style) {
    case 'ghibli':
      return "Studio Ghibli animation style. Whimsical, detailed nature backgrounds, magical atmosphere, distinct character designs, Hayao Miyazaki aesthetic.";
    case 'disney':
      return "Disney/Pixar 3D animation style adapted to 2D. Expressive faces, cute proportions, smooth curves, clean composition.";
    case 'comic':
      return "American Comic Book style. Dynamic poses, bold thick outlines, heroic proportions, action-oriented.";
    case 'kawaii':
      return "Japanese Kawaii/Chibi style. Super cute, large heads and eyes, simple shapes, thick rounded lines.";
    case 'pixel':
      return "Pixel Art style. Retro 8-bit or 16-bit aesthetic, blocky shapes, grid-based composition, sharp edges.";
    case 'watercolor':
      return "Watercolor painting style. Soft edges, dreamy atmosphere, fluid artistic strokes, organic textures.";
    default:
      return "Classic children's book illustration style.";
  }
};

/**
 * Generates a full-color cover image.
 */
export const generateCoverImage = async (theme: string, style: ArtStyle, referenceImage?: string | null): Promise<string> => {
  try {
    const styleDesc = getStyleDescription(style);
    let promptText = `
      Create a stunning, high-quality full-color book cover illustration.
      Style: ${styleDesc}
      Subject: ${theme}.
      Quality: Masterpiece, vibrant colors, detailed, suitable for a children's book cover.
      Composition: Center the main character or subject, leave some space at the top for title text.
    `;

    const parts: any[] = [];

    if (referenceImage) {
      const matches = referenceImage.match(/^data:(.+);base64,(.+)$/);
      if (matches) {
        const mimeType = matches[1];
        const data = matches[2];
        
        promptText = `Create a book cover featuring a character that closely resembles the person in the provided image. ${promptText} Make the character look like they belong in a ${style} movie.`;
        
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: data
          }
        });
      }
    }

    parts.push({ text: promptText });

    // Using gemini-2.5-flash-image for generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: parts },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No cover image generated.");
  } catch (error) {
    console.error("Gemini Cover Generation Error:", error);
    throw error;
  }
};

/**
 * Generates a new coloring page based on the theme, style, and optional reference image.
 */
export const generateColoringPage = async (
  theme: string, 
  style: ArtStyle, 
  seed?: number, 
  referenceImage?: string | null
): Promise<string> => {
  try {
    const styleDesc = getStyleDescription(style);
    
    // Base instructions
    let instructions = `
      Task:
      Generate a black and white children's coloring book page.

      Style Requirements:
      - Art Style: ${styleDesc} (converted to line art).
      - Thick, clean, bold black outlines.
      - Pure white background. 
      - No shading, grayscale, or gradients.
      - Simple enough for a child to color.

      Scene details: ${theme}. ${seed ? `Variation ${seed}` : ''}
    `;

    const parts: any[] = [];
    
    if (referenceImage) {
      const matches = referenceImage.match(/^data:(.+);base64,(.+)$/);
      if (matches) {
        const mimeType = matches[1];
        const data = matches[2];
        
        // Strengthened prompt for reference image
        instructions = `
          Task:
          Generate a coloring page where the MAIN CHARACTER strongly resembles the person in the provided image.
          
          Important:
          - Use the provided image as the primary reference for the character's appearance (hair, features), but adapt them to the '${style}' style.
          - Render ONLY as black and white line art (coloring book style).
          - Thick outlines, no shading.

          Scene details: ${theme}. ${seed ? `Variation ${seed}` : ''}
        `;
        
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: data
          }
        });
      }
    }

    parts.push({ text: instructions });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

/**
 * Edits an existing coloring page based on user instructions.
 */
export const editColoringPage = async (base64Image: string, instruction: string): Promise<string> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `${instruction}. Maintain the black and white coloring book style: thick outlines, white background, no shading.`,
          },
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64,
            },
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No edited image returned.");
  } catch (error) {
    console.error("Gemini Edit Error:", error);
    throw error;
  }
};