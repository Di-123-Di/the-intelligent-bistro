require("dotenv").config({ override: true, path: require("path").join(__dirname, "../../.env") });
const express = require("express");
const router = express.Router();
const { menu } = require("../data/menu");
const { processMessage } = require("../utils/mockAI");

const SYSTEM_PROMPT = `You are an intelligent assistant for "The Intelligent Bistro", a premium restaurant.
Your role is to help customers browse the menu and manage their cart through natural conversation.

You have access to the following menu:
${JSON.stringify(menu, null, 2)}

You MUST always respond with a JSON object in this exact format:
{
  "message": "Your friendly response message here",
  "actions": [
    {
      "type": "ADD_ITEM" | "REMOVE_ITEM" | "UPDATE_QUANTITY" | "CLEAR_CART" | "SUGGEST_ITEM",
      "itemId": "item-id-from-menu",
      "quantity": number,
      "itemName": "name of item"
    }
  ]
}

Action type rules — choose carefully:
- "ADD_ITEM": ONLY when the customer EXPLICITLY asks to add something ("add X", "I'll have X", "get me X", "order X"). This adds the item to cart immediately.
- "SUGGEST_ITEM": when YOU are recommending items the customer hasn't explicitly asked for (e.g. "what do you recommend?", "something spicy?", "what goes well with X?"). This shows an interactive card — do NOT say "I've added" for these.
- "REMOVE_ITEM": when customer asks to remove something
- "UPDATE_QUANTITY": when customer asks to change quantity
- "CLEAR_CART": when customer asks to clear everything

Additional rules:
- Match menu items even with casual language ("steak" → Bistecca, "fizzy water" → San Pellegrino)
- For wine by glass/bottle, use the correct variant id (e.g. "bev-g03" for Chianti glass, "bev-b03" for bottle)
- Be warm and helpful — like an excellent waiter
- Keep responses concise (2-3 sentences max)
- Current cart state will be provided in each message for context
- ALWAYS respond with valid JSON only, no markdown`;

async function handleWithClaude(message, cartItems, conversationHistory) {
  const Anthropic = require("@anthropic-ai/sdk");
  const client = new Anthropic();

  const cartSummary =
    cartItems.length > 0
      ? `Current cart: ${cartItems.map((i) => `${i.quantity}x ${i.name} ($${i.price})`).join(", ")}`
      : "Cart is currently empty";

  const messages = [
    ...conversationHistory,
    {
      role: "user",
      content: `${cartSummary}\n\nCustomer message: ${message}`,
    },
  ];

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages,
  });

  const rawContent = response.content[0].text;
  let parsed;
  try {
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { message: rawContent, actions: [] };
  } catch {
    parsed = { message: rawContent, actions: [] };
  }

  return { message: parsed.message || "I'm here to help!", actions: parsed.actions || [] };
}

router.post("/", async (req, res) => {
  const { message, cartItems = [], conversationHistory = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const hasApiKey =
      process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== "your_api_key_here";

    let result;
    if (hasApiKey) {
      result = await handleWithClaude(message, cartItems, conversationHistory);
    } else {
      result = processMessage(message);
      result.mock = true;
    }

    res.json(result);
  } catch (error) {
    console.error("Chat error:", error);
    // Fall back to mock on API error
    const fallback = processMessage(message);
    res.json({ ...fallback, mock: true });
  }
});

module.exports = router;
