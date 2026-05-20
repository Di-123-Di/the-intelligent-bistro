require("dotenv").config({ override: true, path: require("path").join(__dirname, "../../.env") });
const express = require("express");
const router = express.Router();
const Anthropic = require("@anthropic-ai/sdk");
const { menu } = require("../data/menu");

const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
const client = hasApiKey ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) : null;

// Build a flat list of glass-pour options from the new variants structure
const WINES_BY_GLASS = menu
  .filter((i) => i.category === "Bevande" && Array.isArray(i.variants))
  .map((i) => {
    const glass = i.variants.find((v) => v.label === "Glass");
    if (!glass) return null;
    return { ...glass, name: `${i.name} · Glass`, description: i.description, imageUrl: i.imageUrl, image: i.image, category: i.category };
  })
  .filter(Boolean);

function mockRecommend(cartItems) {
  const ids = cartItems.map((i) => i.id);
  const names = cartItems.map((i) => i.name.toLowerCase()).join(" ");

  const hasBeef = ids.some((id) => ["ent-001", "ent-003", "pas-005"].includes(id));
  const hasSeafood = ids.some((id) => ["ant-003", "ant-005", "ent-002", "pas-002"].includes(id));
  const hasPasta = cartItems.some((i) => i.category === "Pasta");
  const hasPizza = cartItems.some((i) => i.category === "Pizza");

  if (hasBeef) {
    return {
      itemId: "bev-g04",
      reason: "A bold Barolo is the perfect match for red meat — its firm tannins cut through the richness beautifully.",
    };
  }
  if (hasSeafood) {
    return {
      itemId: "bev-g02",
      reason: "A crisp Pinot Grigio is a classic pairing with seafood — clean and refreshing.",
    };
  }
  if (hasPasta || hasPizza) {
    return {
      itemId: "bev-g03",
      reason: "Chianti Classico is the soul of Tuscany — a natural companion to Italian pasta and pizza.",
    };
  }
  return {
    itemId: "bev-g01",
    reason: "Start your meal with a glass of Prosecco — light, festive, and pairs with everything.",
  };
}

router.post("/", async (req, res) => {
  const { cartItems } = req.body;
  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ error: "No cart items provided" });
  }

  if (!hasApiKey) {
    const mock = mockRecommend(cartItems);
    const item = WINES_BY_GLASS.find((w) => w.id === mock.itemId);
    return res.json({ item, reason: mock.reason, mock: true });
  }

  try {
    const dishList = cartItems.map((i) => i.name).join(", ");
    const wineList = WINES_BY_GLASS.map((w) => `${w.id}: ${w.name} ($${w.price})`).join("\n");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `You are a sommelier at an Italian restaurant. The guest has ordered: ${dishList}.

Available wines by the glass:
${wineList}

Recommend the single best wine pairing. Reply ONLY with valid JSON, no markdown:
{"itemId": "<id>", "reason": "<one sentence pairing note, max 15 words>"}`,
        },
      ],
    });

    const parsed = JSON.parse(response.content[0].text.trim());
    const item = WINES_BY_GLASS.find((w) => w.id === parsed.itemId);
    if (!item) throw new Error("Unknown item id");
    res.json({ item, reason: parsed.reason });
  } catch (err) {
    const mock = mockRecommend(cartItems);
    const item = WINES_BY_GLASS.find((w) => w.id === mock.itemId);
    res.json({ item, reason: mock.reason, mock: true });
  }
});

module.exports = router;
