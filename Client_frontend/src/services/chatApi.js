/* Module: chatApi.js. Contains frontend logic. */

const API_URL ="http://127.0.0.1:8000";
const DEFAULT_TIMEOUT_MS = 2500;

async function fetchWithTimeout(
  url,
  options = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error(
        "Backend did not respond in time",
        { cause: err }
      );
    }

    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function getApiUrl() {
  return API_URL;
}

export async function getBackendHealth() {
  const response = await fetchWithTimeout(
    `${API_URL}/health`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText || "Health check failed"
    );
  }

  return await response.json();
}

export async function getDebugStatus() {
  const response = await fetchWithTimeout(
    `${API_URL}/debug/status`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText || "Debug status failed"
    );
  }

  return await response.json();
}

export async function getDebugLogs() {
  const response = await fetchWithTimeout(
    `${API_URL}/debug/logs`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText || "Debug logs failed"
    );
  }

  return await response.json();
}

export async function createConversation(
  userId,
  title = "New Conversation"
) {
  const response = await fetchWithTimeout(
    `${API_URL}/conversations`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userId,
        title,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to create conversation"
    );
  }

  return await response.json();
}

export async function listConversations(userId) {
  const response = await fetchWithTimeout(
    `${API_URL}/conversations/${userId}`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to list conversations"
    );
  }

  return await response.json();
}

export async function getConversationHistory(
  userId,
  conversationId
) {
  const response = await fetchWithTimeout(
    `${API_URL}/history/${userId}/${conversationId}`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to load conversation history"
    );
  }

  return await response.json();
}

export async function deleteConversation(
  userId,
  conversationId
) {
  const response = await fetchWithTimeout(
    `${API_URL}/conversations/${userId}/${conversationId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to delete conversation"
    );
  }

  return await response.json();
}

export async function listMemories(userId) {
  const response = await fetchWithTimeout(
    `${API_URL}/memories/${userId}`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to list memories"
    );
  }

  return await response.json();
}

export async function searchMemories(userId, query) {
  const params = new URLSearchParams({
    user_id: userId,
    query,
  });

  const response = await fetchWithTimeout(
    `${API_URL}/memory/search?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to search memories"
    );
  }

  return await response.json();
}

export async function getMemoryStats(userId) {
  const response = await fetchWithTimeout(
    `${API_URL}/stats/${userId}`
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to load memory stats"
    );
  }

  return await response.json();
}

export async function deleteMemories(userId) {
  const response = await fetchWithTimeout(
    `${API_URL}/memories/${userId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error(
      response.statusText ||
        "Failed to delete memories"
    );
  }

  return await response.json();
}

export async function sendMessage(message, conversationId, userId) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      message,
      conversation_id: conversationId,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to contact server");
  }

  return await response.json();
}
