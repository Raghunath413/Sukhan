import Sanscript from '@indic-transliteration/sanscript';

export const transliterate = (text: string, target: 'roman' | 'urdu' | 'hindi') => {
  if (!text) return "";

  try {
    // Sanscript uses 'devanagari' as the default source for Hindi
    if (target === 'roman') {
      // 'itrans' or 'iast' are common Romanization schemes
      return Sanscript.t(text, 'devanagari', 'itrans'); 
    }
    
    if (target === 'urdu') {
      // Sanscript supports 'urdu' as a target script
      return Sanscript.t(text, 'devanagari', 'urdu');
    }
  } catch (error) {
    console.error("Transliteration Error:", error);
    return text;
  }

  return text; // Default (remains Devanagari/Hindi)
};
