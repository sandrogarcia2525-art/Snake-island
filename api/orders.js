const { list, put } = require("@vercel/blob");
const seed = require("../catalog-products.js");

async function readCatalog(token) {
  const found = await list({ prefix: "snake-island/catalog.json", token });
  if (!found.blobs.length) return seed.map(product => ({ ...product }));
  const response = await fetch(found.blobs[0].url, { cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo leer el inventario.");
  const data = await response.json();
  if (!Array.isArray(data.products)) throw new Error("El formato del inventario no es válido.");
  return data.products;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Método no permitido." }); }
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return res.status(503).json({ error: "El inventario compartido no está configurado." });
  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) return res.status(400).json({ error: "La bolsa no contiene artículos válidos." });
  try {
    const products = await readCatalog(token);
    const next = products.map(product => ({ ...product }));
    const normalized = [];
    for (const item of items) {
      const quantity = Number(item && item.quantity);
      if (!item || typeof item.name !== "string" || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ error: "Cantidad de producto no válida." });
      const product = next.find(entry => entry.name === item.name);
      if (!product) return res.status(409).json({ error: "El producto " + item.name + " ya no está en el catálogo." });
      const units = Math.max(1, Number(product.units) || 1);
      const stock = Math.max(0, Number(product.stock) || 0);
      const needed = quantity * units;
      if (needed > stock) return res.status(409).json({ error: "Existencias insuficientes para " + item.name + ". Disponibles: " + stock + "." });
      product.stock = stock - needed;
      normalized.push({ name: product.name, quantity, units: needed, unitPrice: Number(product.price) || 0, sizes: Array.isArray(item.sizes) ? item.sizes.slice(0, 20) : [] });
    }
    const orderId = "SI-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    await put("snake-island/catalog.json", JSON.stringify({ products: next, updatedAt: new Date().toISOString(), lastOrderId: orderId }), { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", token });
    await put("snake-island/orders/" + orderId + ".json", JSON.stringify({ orderId, status: "pending_whatsapp_confirmation", createdAt: new Date().toISOString(), items: normalized, kind: String(req.body.kind || "whatsapp").slice(0, 24) }), { access: "public", addRandomSuffix: false, allowOverwrite: false, contentType: "application/json", token });
    return res.status(200).json({ success: true, orderId, products: next, message: "Existencias reservadas para confirmar el pedido por WhatsApp." });
  } catch (error) {
    console.error("Order inventory reservation failed:", error);
    return res.status(503).json({ error: error.message || "No se pudo actualizar el inventario. Intenta nuevamente." });
  }
};
