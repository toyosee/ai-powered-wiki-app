import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

export const fetchSummary = (query) =>
  axios.get(`${BASE_URL}/summary?query=${encodeURIComponent(query)}`);

export const fetchSections = (query) =>
  axios.get(`${BASE_URL}/sections?query=${encodeURIComponent(query)}`);

export const fetchImage = (query) =>
  axios.get(`${BASE_URL}/image?query=${encodeURIComponent(query)}`);

export const fetchDetails = (query) =>
  axios.get(`${BASE_URL}/details?query=${encodeURIComponent(query)}`);

// Fetch category from your Flask endpoint
export const fetchCategory = (query) =>
  axios.get(`${BASE_URL}/category?query=${encodeURIComponent(query)}`);

// Fetch books from Open Library
export const fetchBooks = async (query) => {
  const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=100`);
  const data = await response.json();
  return data.docs; // Return all books (up to 100)
};

// AI-powered conversational query
export const fetchAIResponse = (query) =>
  axios.post(`${BASE_URL}/ai-query`, { query }, {
    headers: {
      'Content-Type': 'application/json'
    }
  });