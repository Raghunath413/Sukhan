import { transliterate } from "@indic-tools/hindi-transliterate";

const text = "हम उससे कैसे कहें खुश रहो हमारे बग़ैर";

const roman = transliterate(text);

console.log("Original:", text);
console.log("Roman:", roman);