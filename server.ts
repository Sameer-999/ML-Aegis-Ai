import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock State
  let trades: any[] = [];
  let balance = 10000;
  let equity = 10000;
  let marketData: any[] = [];

  // Generate initial mock data
  const generateMockData = () => {
    let price = 1.1234;
    for (let i = 0; i < 100; i++) {
      price += (Math.random() - 0.5) * 0.001;
      marketData.push({
        time: Date.now() - (100 - i) * 60000,
        open: price,
        high: price + Math.random() * 0.0005,
        low: price - Math.random() * 0.0005,
        close: price + (Math.random() - 0.5) * 0.0002,
        volume: Math.floor(Math.random() * 1000)
      });
    }
  };
  generateMockData();

  // API Routes
  app.get("/api/status", (req, res) => {
    res.json({
      balance,
      equity,
      activeTrades: trades.filter(t => t.status === "OPEN"),
      history: trades.filter(t => t.status !== "OPEN"),
      marketData: marketData.slice(-50)
    });
  });

  app.post("/api/trade", (req, res) => {
    const { action, symbol, volume, price, sl, tp } = req.body;
    const newTrade = {
      id: Math.random().toString(36).substr(2, 9),
      time: Date.now(),
      action,
      symbol,
      volume,
      openPrice: price,
      sl,
      tp,
      status: "OPEN",
      profit: 0
    };
    trades.push(newTrade);
    res.json(newTrade);
  });

  app.post("/api/close-trade", (req, res) => {
    const { id, closePrice } = req.body;
    const trade = trades.find(t => t.id === id);
    if (trade) {
      trade.status = "CLOSED";
      trade.closePrice = closePrice;
      trade.profit = (trade.action === "BUY" ? (closePrice - trade.openPrice) : (trade.openPrice - closePrice)) * trade.volume * 100000;
      balance += trade.profit;
      equity = balance;
    }
    res.json({ success: true, trade });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
