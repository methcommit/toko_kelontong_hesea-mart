const express = require("express");
const { getSupabase } = require("../config/supabase");

const router = express.Router();

function supabaseError(error) {
  const result = new Error(error.message);
  result.status = 502;
  return result;
}

async function listTable(table, options = {}) {
  let query = getSupabase().from(table).select("*");
  if (options.order) query = query.order(options.order, options.orderOptions);
  return query;
}

router.get("/", (req, res) => {
  res.json({ ok: true, message: "Server HeseaMart aktif!" });
});

router.get("/products", async (req, res, next) => {
  try {
    const { data, error } = await listTable("products", {
      order: "id",
      orderOptions: { ascending: true },
    });
    if (error) throw supabaseError(error);
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
});

router.post("/products", async (req, res, next) => {
  try {
    const { data, error } = await getSupabase()
      .from("products")
      .insert([req.body])
      .select();
    if (error) throw supabaseError(error);
    res.status(201).json({ ok: true, data: data[0] });
  } catch (error) {
    next(error);
  }
});

router.put("/products/:id", async (req, res, next) => {
  try {
    const { data, error } = await getSupabase()
      .from("products")
      .update(req.body)
      .eq("id", req.params.id)
      .select();
    if (error) throw supabaseError(error);
    res.json({ ok: true, data: data[0] });
  } catch (error) {
    next(error);
  }
});

router.delete("/products/:id", async (req, res, next) => {
  try {
    const { error } = await getSupabase()
      .from("products")
      .delete()
      .eq("id", req.params.id);
    if (error) throw supabaseError(error);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

for (const resource of [
  { route: "orders", table: "orders" },
  { route: "debts", table: "debts" },
  { route: "damaged", table: "damaged_items" },
  { route: "sales", table: "sales" },
]) {
  router.get(`/${resource.route}`, async (req, res, next) => {
    try {
      const { data, error } = await listTable(resource.table);
      if (error) throw supabaseError(error);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  });

  router.post(`/${resource.route}`, async (req, res, next) => {
    try {
      const { data, error } = await getSupabase()
        .from(resource.table)
        .insert([req.body])
        .select();
      if (error) throw supabaseError(error);
      res.status(201).json({ ok: true, data: data[0] });
    } catch (error) {
      next(error);
    }
  });
}

router.patch("/orders/:id/status", async (req, res, next) => {
  try {
    const { data, error } = await getSupabase()
      .from("orders")
      .update(req.body)
      .eq("id", req.params.id)
      .select();
    if (error) throw supabaseError(error);
    res.json({ ok: true, data: data[0] });
  } catch (error) {
    next(error);
  }
});

router.put("/debts/:id", async (req, res, next) => {
  try {
    const { data, error } = await getSupabase()
      .from("debts")
      .update(req.body)
      .eq("id", req.params.id)
      .select();
    if (error) throw supabaseError(error);
    res.json({ ok: true, data: data[0] });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
