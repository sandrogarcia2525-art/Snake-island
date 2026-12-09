const catalog = {
  "Dounots 1 pz": {
    "price": 700,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Dona 50 pz": {
    "price": 15000,
    "units": 1,
    "category": "accessories",
    "stock": 500
  },
  "Cuadro 1 pz": {
    "price": 200,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Sluguerss 1 pz": {
    "price": 750,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Higmam 50 pz": {
    "price": 15000,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Nena 3 pz": {
    "price": 250,
    "units": 1,
    "category": "accessories",
    "stock": 10000
  },
  "Pepe": {
    "price": 1000,
    "units": 1,
    "category": "accessories",
    "stock": 10000
  },
  "Babys 1 pz": {
    "price": 650,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Plumas": {
    "price": 650,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Mochila 1 pz": {
    "price": 700,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Litro Selecto": {
    "price": 7500,
    "units": 1,
    "category": "accessories",
    "stock": 10000
  },
  "Litros normal exterior": {
    "price": 4000,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Mayoreo": {
    "price": 20000,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Estampilla Green": {
    "price": 25,
    "units": 1,
    "category": "collectibles",
    "stock": 1000
  },
  "Second edition mood darkness full stock": {
    "price": 1500,
    "units": 1,
    "category": "wear",
    "stock": 1000
  },
  "First edition production by Blue World inc": {
    "price": 1500,
    "units": 1,
    "category": "wear",
    "stock": 1000
  },
  "Mayoreo babys": {
    "price": 12500,
    "units": 1,
    "category": "accessories",
    "stock": 1000
  },
  "Jetter 1 pz": {
    "price": 500,
    "units": 1,
    "category": "collectibles",
    "stock": 1000
  },
  "Caja Jetter 25 pz": {
    "price": 9500,
    "units": 1,
    "category": "collectibles",
    "stock": 1000
  }
};
const sizes = new Set(["chica", "mediana", "grande"]);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido." });
  }
  if (process.env.SNAKE_CATALOG_CONFIRMED !== "true" || process.env.SNAKE_DELIVERY_CONFIRMED !== "true") {
    return res.status(503).json({ error: "Checkout pausado: faltan validar precios, existencias y condiciones de entrega." });
  }
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return res.status(503).json({ error: "El pago con tarjeta aún no está configurado." });

  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    return res.status(400).json({ error: "La bolsa no contiene artículos válidos." });
  }

  const preferenceItems = [];
  for (const item of items) {
    const product = catalog[item && item.name];
    const quantity = Number(item && item.quantity);
    if (!product || !Number.isFinite(product.price) || product.price <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: "Uno de los artículos no está disponible para pago en línea." });
    }
    if (product.units * quantity > 1000) return res.status(400).json({ error: "La cantidad supera las existencias configuradas." });
    if (product.category === "wear" && (!Array.isArray(item.sizes) || item.sizes.length !== product.units || item.sizes.some(size => !sizes.has(size)))) {
      return res.status(400).json({ error: "Indica las tallas requeridas: chica, mediana o grande." });
    }
    preferenceItems.push({
      title: item.name + (item.sizes && item.sizes.length ? " / Tallas " + item.sizes.join(", ") : ""),
      quantity,
      currency_id: "MXN",
      unit_price: product.price
    });
  }

  try {
    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        items: preferenceItems,
        statement_descriptor: "SNAKE ISLAND"
      })
    });
    const data = await response.json();
    if (!response.ok || !data.init_point) {
      console.error("Mercado Pago preference error:", data);
      return res.status(502).json({ error: "Mercado Pago no pudo crear el pago. Intenta de nuevo." });
    }
    return res.status(200).json({ init_point: data.init_point });
  } catch (error) {
    console.error("Mercado Pago connection error:", error);
    return res.status(502).json({ error: "No se pudo conectar con Mercado Pago." });
  }
};
