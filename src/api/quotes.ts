// src/api/quotes.ts

import axios from 'axios';

// Interface para definir a estrutura da resposta da API de citações
interface QuoteResponse {
  _id: string;
  content: string;
  author: string;
}

// Função assíncrona que busca os dados da API
// O TanStack Query irá chamar esta função
export const fetchQuote = async (): Promise<QuoteResponse> => {
  try {
    const response = await axios.get('https://api.quotable.io/random?maxLength=100');
    return response.data;
  } catch (error) {
    console.error("Error fetching quote:", error);
    // Lança o erro para que o TanStack Query possa capturá-lo
    throw new Error('Failed to fetch quote');
  }
};