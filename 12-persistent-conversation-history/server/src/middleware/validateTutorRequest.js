const MAX_ID = 100;
const MAX_PROMPT = 10000;

export function validateChatPayload(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Request body must be a JSON object." });
  }
  const { conversationId, prompt } = body;
  if (typeof conversationId !== "string" || !conversationId.trim() || conversationId.trim().length > MAX_ID) {
    return res.status(400).json({ error: "conversationId is required and must be a non-empty string." });
  }
  if (typeof prompt !== "string" || !prompt.trim() || prompt.trim().length > MAX_PROMPT) {
    return res.status(400).json({ error: "prompt is required and must be a non-empty string." });
  }
  req.validatedBody = { conversationId: conversationId.trim(), prompt: prompt.trim() };
  return next();
}

export function validateConversationIdParam(req, res, next) {
  const { id } = req.params;
  if (typeof id !== "string" || !id.trim() || id.trim().length > MAX_ID) {
    return res.status(400).json({ error: "Valid conversation id parameter is required." });
  }
  req.conversationId = id.trim();
  return next();
}
