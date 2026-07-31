import { NextResponse } from 'next/server';
import { translate } from '@vitalets/google-translate-api';

export async function POST(request) {
  try {
    const { text, target } = await request.json();
    
    // Google Translate API call
    const { text: translatedText } = await translate(text, { to: target });

    return NextResponse.json({ translatedText }, {status: 200});
  } catch (error) {
    console.error("Translation Error:", error);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}