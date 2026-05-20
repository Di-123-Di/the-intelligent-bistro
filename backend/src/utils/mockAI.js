const { menu } = require("../data/menu");

function findMenuItems(text) {
  const lower = text.toLowerCase();
  const matches = [];

  const aliases = {
    burger: "main-001",
    wagyu: "main-001",
    chicken: "main-002",
    spicy: "main-002",
    nashville: "main-002",
    salmon: "main-003",
    fish: "main-003",
    risotto: "main-004",
    mushroom: "main-004",
    steak: "main-005",
    ribeye: "main-005",
    arancini: "app-001",
    truffle: "app-001",
    tuna: "app-002",
    tartare: "app-002",
    burrata: "app-003",
    tomato: "app-003",
    fries: "side-001",
    salad: "side-002",
    "lava cake": "dessert-001",
    chocolate: "dessert-001",
    "crème brûlée": "dessert-002",
    brulee: "dessert-002",
    lemonade: "drink-001",
    water: "drink-002",
    wine: "drink-003",
    coffee: "drink-004",
    "cold brew": "drink-004",
  };

  for (const [keyword, id] of Object.entries(aliases)) {
    if (lower.includes(keyword)) {
      const item = menu.find((m) => m.id === id);
      if (item && !matches.find((m) => m.id === id)) {
        matches.push(item);
      }
    }
  }

  return matches;
}

function extractQuantity(text) {
  const patterns = [
    { regex: /\b(one|1)\b/i, qty: 1 },
    { regex: /\b(two|2)\b/i, qty: 2 },
    { regex: /\b(three|3)\b/i, qty: 3 },
    { regex: /\b(four|4)\b/i, qty: 4 },
    { regex: /\b(five|5)\b/i, qty: 5 },
    { regex: /\b(\d+)\b/, qty: null },
  ];
  for (const p of patterns) {
    const match = text.match(p.regex);
    if (match) return p.qty !== null ? p.qty : parseInt(match[1], 10);
  }
  return 1;
}

function processMessage(message) {
  const lower = message.toLowerCase();

  if (/clear|empty|start over|remove all/i.test(lower)) {
    return {
      message: "Your cart has been cleared! Ready to start fresh. What would you like to order?",
      actions: [{ type: "CLEAR_CART" }],
    };
  }

  if (/recommend|popular|best|what.*good|what.*try|suggest/i.test(lower)) {
    return {
      message:
        "Great choices tonight! ⭐ Our top picks are:\n\n🍔 **Wagyu Beef Burger** ($28) — an absolute crowd-pleaser\n🥩 **Ribeye Steak** ($52) — premium perfection\n🍗 **Spicy Nashville Chicken** ($22) — bold and unforgettable\n🍫 **Dark Chocolate Lava Cake** ($11) — save room for this!\n\nWould you like to add any of these?",
      actions: [],
    };
  }

  if (/dessert|sweet/i.test(lower)) {
    return {
      message:
        "Our dessert menu is divine! 🍫\n\n• **Dark Chocolate Lava Cake** ($11) — warm, gooey, irresistible\n• **Crème Brûlée** ($10) — classic French elegance\n\nWhich one catches your eye?",
      actions: [],
    };
  }

  if (/vegetarian|vegan|meat.free/i.test(lower)) {
    const vegItems = menu.filter((m) => m.tags.includes("vegetarian"));
    return {
      message: `We have ${vegItems.length} vegetarian options! 🌿\n\n${vegItems.map((i) => `• **${i.name}** ($${i.price}) — ${i.description.split(",")[0]}`).join("\n")}\n\nWould you like to add any of these?`,
      actions: [],
    };
  }

  if (/add|order|want|get|i.ll have|i'd like|give me/i.test(lower)) {
    const items = findMenuItems(lower);
    if (items.length === 0) {
      return {
        message:
          "I couldn't quite place that order — could you be more specific? Try saying something like \"Add a wagyu burger\" or \"I'd like the salmon\".",
        actions: [],
      };
    }
    const qty = extractQuantity(lower);
    const actions = items.map((item) => ({
      type: "ADD_ITEM",
      itemId: item.id,
      itemName: item.name,
      quantity: qty,
    }));
    const itemList = items.map((i) => `${qty}x ${i.name}`).join(", ");
    return {
      message: `Perfect choice! I've added ${itemList} to your cart. 🎉 Anything else I can get for you?`,
      actions,
    };
  }

  if (/remove|delete|take off|cancel/i.test(lower)) {
    const items = findMenuItems(lower);
    if (items.length === 0) {
      return {
        message: "Which item would you like to remove? Just let me know the name.",
        actions: [],
      };
    }
    const actions = items.map((item) => ({
      type: "REMOVE_ITEM",
      itemId: item.id,
      itemName: item.name,
    }));
    return {
      message: `I've removed ${items.map((i) => i.name).join(", ")} from your cart.`,
      actions,
    };
  }

  if (/menu|what.*have|what.*serve|show me/i.test(lower)) {
    return {
      message:
        "Here's what we're serving tonight:\n\n🥗 **Appetizers** — Truffle Arancini, Spicy Tuna Tartare, Burrata\n🍔 **Mains** — Wagyu Burger, Nashville Chicken, Salmon, Risotto, Ribeye\n🍟 **Sides** — Truffle Fries, House Salad\n🍫 **Desserts** — Lava Cake, Crème Brûlée\n🍷 **Drinks** — Lemonade, Water, Wine, Cold Brew\n\nSee the Menu tab for full details and prices!",
      actions: [],
    };
  }

  if (/hello|hi|hey|good evening|good morning/i.test(lower)) {
    return {
      message:
        "Good evening! Welcome to The Intelligent Bistro! 🍽️ I'm here to help you find the perfect meal. What are you in the mood for tonight?",
      actions: [],
    };
  }

  return {
    message:
      "I'm here to help! You can ask me to add items (\"Add a wagyu burger\"), get recommendations (\"What's popular?\"), or ask about the menu. What can I do for you?",
    actions: [],
  };
}

module.exports = { processMessage };
