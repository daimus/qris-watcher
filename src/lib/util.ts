export function extractAmount(text : string) {
 const match = text.match(/Rp\s?(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/);
 if (match && match[1]) {
   const cleanedNumber = match[1].replace(/\./g, '');
   return parseFloat(cleanedNumber.replace(',', '.'));
 }
 return 0;
}