const TOKEN_KEY = "studymunch_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const getTopics = () => request("/topics");

// POST /topics takes a Pydantic TopicCreate, so JSON body
export const createTopic = (name) =>
  request("/topics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });


//getting and sending chats
export const getChats = (topicID) => request(`/topics/${topicID}/chats`);

// POST /chats takes a Pydantic ChatCreate, so JSON body
export const createChat = (topicID, name) =>
  request(`/topics/${topicID}/chats`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

// delete a chat (and its messages). Returns 204 with no body.
export const deleteChat = (chatID) => request(`/chats/${chatID}`, { method: "DELETE" });

export const getMessages =(chatID) => request(`/chats/${chatID}/messages`);

export const sendMessage = (chatID, content) => 
request(`/chats/${chatID}/messages`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ content }),
});

// flashcard decks
export const getDecks = (topicID) => request(`/topics/${topicID}/decks`);

// cards in a deck
export const getCards = (deckID) => request(`/decks/${deckID}/cards`);

// delete a deck (and its cards). Returns 204 with no body.
export const deleteDeck = (deckID) => request(`/decks/${deckID}`, { method: "DELETE" });

// create a new deck in a topic
// options: { includeWikipedia, wikiQuery }
export const createDeck = (topicID, name, { includeWikipedia = false, wikiQuery = null } = {}) =>
  request(`/topics/${topicID}/decks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      include_wikipedia: includeWikipedia,
      wiki_query: includeWikipedia && wikiQuery ? wikiQuery : null,
    }),
  });

// a topics files
export const list_sources = (topicID) => request(`/topics/${topicID}/sources`);

// delete a source (and its chunks + uploaded file). Returns 204 with no body.
export const deleteSource = (sourceID) => request(`/sources/${sourceID}`, { method: "DELETE" });

// POST /topics/{id}/sources takes UploadFile = File(...), so MULTIPART body.
// The field name "file" must match the backend parameter name.
// Don't set Content-Type: the browser adds it with the multipart boundary.
export const upload_source = (topicID, file) => {
  const form = new FormData();
  form.append("file", file);
  return request(`/topics/${topicID}/sources`, {
    method: "POST",
    body: form,
  });
};

async function request(path, options = {}) {
  const headers = { ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => null); // some responses have no body

  if (!res.ok) {
    // HTTPException  → { detail: "Username already taken" }
    // Pydantic (422) → { detail: [{ msg: "String should have at least 8 characters", ... }] }
    const detail = data?.detail;
    const message = Array.isArray(detail) ? detail[0]?.msg : detail;
    throw new Error(message || `Request failed (${res.status})`);
  }
  return data;
}

// JSON body, because register() takes a Pydantic UserCreate
export function register(username, password) {
  return request("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

// FORM body, because login() takes OAuth2PasswordRequestForm
export async function login(username, password) {
  const data = await request("/auth/token", {
    method: "POST",
    body: new URLSearchParams({ username, password }),
  });
  setToken(data.access_token);
}

export const getMe = () => request("/auth/me");