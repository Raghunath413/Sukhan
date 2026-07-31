import { toPng } from 'html-to-image';
import download from 'downloadjs';

export const exportAsImage = async (element: HTMLElement, fileName: string) => {
  try {
    const dataUrl = await toPng(element, { 
      cacheBust: true,
      quality: 0.95,
      pixelRatio: 2, // Double resolution for crisp text
    });
    download(dataUrl, `${fileName}.png`);
  } catch (err) {
    console.error('Oops, something went wrong!', err);
  }
};