import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const extractClothing = async (imageBase64: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: 'image/jpeg',
            },
          },
          {
            text: 'Hãy đóng vai chuyên gia tách ảnh. Tách duy nhất bộ quần áo trong ảnh này và đặt trên nền trắng trơn. Giữ nguyên chi tiết, màu sắc, chất liệu.',
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: '1:1',
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error('No image found in the response.');
  } catch (error) {
    console.error('Error extracting clothing:', error);
    throw error;
  }
};

export const virtualTryOn = async (
  clothingBase64: string | null,
  modelBase64: string,
  background: string,
  pose: string,
  aspectRatio: string,
  accessoryBase64s: string[] = []
): Promise<string> => {
  try {
    const cleanModelBase64 = modelBase64.includes(',') ? modelBase64.split(',')[1] : modelBase64;
    const cleanAccessoryBase64s = accessoryBase64s.map(acc => acc.includes(',') ? acc.split(',')[1] : acc);

    let prompt = '';
    const parts: any[] = [];

    if (clothingBase64) {
      const cleanClothingBase64 = clothingBase64.includes(',') ? clothingBase64.split(',')[1] : clothingBase64;
      
      // Add clothing image first (Image 1)
      parts.push({
        inlineData: {
          data: cleanClothingBase64,
          mimeType: 'image/jpeg',
        },
      });

      // Add model image second (Image 2)
      parts.push({
        inlineData: {
          data: cleanModelBase64,
          mimeType: 'image/jpeg',
        },
      });

      prompt = `Mặc bộ đồ ở Ảnh 1 cho người mẫu ở Ảnh 2.`;
    } else {
      // Only model image (Image 1)
      parts.push({
        inlineData: {
          data: cleanModelBase64,
          mimeType: 'image/jpeg',
        },
      });

      prompt = `Giữ nguyên trang phục của người mẫu ở Ảnh 1.`;
    }

    if (cleanAccessoryBase64s.length > 0) {
      prompt += ` Thêm các phụ kiện từ các ảnh tiếp theo (giày, đồng hồ, kính, mũ...) vào người mẫu một cách hợp lý.`;
    }
    
    prompt += ` Giữ nguyên khuôn mặt người mẫu. Tạo bối cảnh ${background}. Đảm bảo nếp nhăn quần áo tự nhiên theo dáng người ${pose}.`;

    // Add accessory images
    cleanAccessoryBase64s.forEach(accData => {
      parts.push({
        inlineData: {
          data: accData,
          mimeType: 'image/jpeg',
        },
      });
    });

    // Add prompt
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error('No image found in the response.');
  } catch (error) {
    console.error('Error in virtual try-on:', error);
    throw error;
  }
};
