export function getJumboSearchUrl(ingredientName: string): string {
  const searchTerms = encodeURIComponent(ingredientName.toLowerCase().trim());
  return `https://www.jumbo.com/producten/?searchType=keyword&searchTerms=${searchTerms}`;
}
