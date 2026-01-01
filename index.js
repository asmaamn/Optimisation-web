const express = require("express");
const { createClient } = require("redis");

const app = express();

const path = require("path");

// servir les fichiers statiques
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Redis
const redisClient = createClient({
  url: "redis://127.0.0.1:6379",
});

(async () => {
  await redisClient.connect();
  console.log("Redis connected");
})();

// Fake DB (mémoire)
const productsDB = [
  { name: "Produit A", price: 100 },
  { name: "Produit B", price: 200 },
];

// Route avec cache
app.get("/products", async (req, res) => {
  const cache = await redisClient.get("products");

  if (cache) {
    return res.json({ source: "cache", data: JSON.parse(cache) });
  }

  await redisClient.set("products", JSON.stringify(productsDB), {
    EX: 60,
  });

  res.json({ source: "db", data: productsDB });
});

app.listen(3000, () => {
  console.log("API running on port 3000");
});
