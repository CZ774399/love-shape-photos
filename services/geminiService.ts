import { GoogleGenAI, Type } from "@google/genai";

// Resize image to reduce token usage and speed up processing
const resizeImageForAI = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 128; // Small size is sufficient for color analysis
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error("Canvas context failed"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // Returns Data URL: data:image/png;base64,....
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

export const arrangeImagesWithGemini = async (files: File[]): Promise<number[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-2.5-flash";

  // Prepare images
  const imagePromises = files.map(async (file) => {
    const base64DataUrl = await resizeImageForAI(file);
    const base64String = base64DataUrl.split(',')[1];
    return {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64String
      }
    };
  });

  const imageParts = await Promise.all(imagePromises);

  const prompt = `
    I have ${files.length} images. I need to arrange them in a heart-shaped grid.
    The grid has slots numbered from 0 to ${files.length - 1}.
    
    Analyze the colors and visual content of these images.
    Return a JSON array of indices (from 0 to ${files.length - 1}) representing the new order of these images.
    
    The goal is to create the most aesthetically pleasing layout, such as a color gradient (hue or brightness) or grouping similar tones together.
    
    Example response format:
    [0, 5, 2, 8, ...]
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [...imageParts, { text: prompt }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.INTEGER
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");

    const indices = JSON.parse(jsonText) as number[];
    
    // Validate indices
    if (!Array.isArray(indices) || indices.length !== files.length) {
      // Fallback: return simple index if AI fails to return correct count
      return files.map((_, i) => i);
    }

    return indices;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};