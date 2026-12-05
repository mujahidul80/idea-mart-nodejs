import rawData from "./demo-data.json";

type Row = Record<string, any>;

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function makeId(prefix = "demo"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function matchesWhere(row: Row, where?: Row): boolean {
  if (!where) return true;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === "OR" && Array.isArray(cond)) {
      if (!cond.some((c) => matchesWhere(row, c))) return false;
      continue;
    }
    if (key === "AND" && Array.isArray(cond)) {
      if (!cond.every((c) => matchesWhere(row, c))) return false;
      continue;
    }
    if (key === "NOT" && cond) {
      if (matchesWhere(row, cond)) return false;
      continue;
    }

    const val = row[key];
    if (cond !== null && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
      if ("in" in cond && Array.isArray(cond.in)) {
        if (!cond.in.includes(val)) return false;
      }
      if ("notIn" in cond && Array.isArray(cond.notIn)) {
        if (cond.notIn.includes(val)) return false;
      }
      if ("contains" in cond && typeof cond.contains === "string") {
        if (typeof val !== "string" || !val.toLowerCase().includes(cond.contains.toLowerCase())) {
          return false;
        }
      }
      if ("equals" in cond) {
        if (val !== cond.equals) return false;
      }
      if ("not" in cond) {
        if (val === cond.not) return false;
      }
      if ("gt" in cond && !(val > cond.gt)) return false;
      if ("gte" in cond && !(val >= cond.gte)) return false;
      if ("lt" in cond && !(val < cond.lt)) return false;
      if ("lte" in cond && !(val <= cond.lte)) return false;
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

function sortRows(rows: Row[], orderBy?: any): Row[] {
  if (!orderBy) return rows;
  const orders = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const o of orders) {
      for (const [field, dir] of Object.entries(o)) {
        const av = a[field];
        const bv = b[field];
        if (av === bv) continue;
        const cmp = av > bv ? 1 : -1;
        return dir === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function applySelect(row: Row, select?: Row): Row {
  if (!select) return row;
  const out: Row = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = row[k];
  }
  return out;
}

export function createDemoPrismaClient() {
  const db: Record<string, Row[]> = {
    category: clone((rawData as any).categories || []),
    subcategory: clone((rawData as any).subcategories || []),
    product: clone((rawData as any).products || []),
    variant: clone((rawData as any).variants || []),
    banner: clone((rawData as any).banners || []),
    blog: clone((rawData as any).blogs || []),
    paymentMethod: clone((rawData as any).paymentMethods || []),
    storeSettings: clone((rawData as any).storeSettings || []),
    user: clone((rawData as any).users || []),
    order: clone((rawData as any).orders || []),
    orderItem: clone((rawData as any).orderItems || []),
  };

  function hydrateIncludes(model: string, row: Row, include?: Row): Row {
    const res = clone(row);
    if (!include) return res;

    if (model === "product") {
      if (include.variants) {
        let vars = db.variant.filter((v) => v.productId === row.id);
        if (typeof include.variants === "object" && include.variants.take) {
          vars = vars.slice(0, include.variants.take);
        }
        res.variants = clone(vars);
      }
      if (include.category) {
        res.category = clone(db.category.find((c) => c.id === row.categoryId) || null);
      }
      if (include.subcategory) {
        res.subcategory = clone(db.subcategory.find((s) => s.id === row.subcategoryId) || null);
      }
    } else if (model === "category") {
      if (include.subcategories) {
        res.subcategories = clone(db.subcategory.filter((s) => s.categoryId === row.id));
      }
      if (include.products) {
        let prods = db.product.filter((p) => p.categoryId === row.id);
        if (typeof include.products === "object" && include.products.where) {
          prods = prods.filter((p) => matchesWhere(p, include.products.where));
        }
        if (typeof include.products === "object" && include.products.include) {
          prods = prods.map((p) => hydrateIncludes("product", p, include.products.include));
        }
        res.products = clone(prods);
      }
    } else if (model === "subcategory") {
      if (include.category) {
        res.category = clone(db.category.find((c) => c.id === row.categoryId) || null);
      }
      if (include.products) {
        let prods = db.product.filter((p) => p.subcategoryId === row.id);
        if (typeof include.products === "object" && include.products.include) {
          prods = prods.map((p) => hydrateIncludes("product", p, include.products.include));
        }
        res.products = clone(prods);
      }
    } else if (model === "blog") {
      if (include.category) {
        res.category = clone(db.category.find((c) => c.id === row.categoryId) || null);
      }
      if (include.subcategory) {
        res.subcategory = clone(db.subcategory.find((s) => s.id === row.subcategoryId) || null);
      }
    } else if (model === "order") {
      if (include.items) {
        let items = db.orderItem.filter((i) => i.orderId === row.id);
        if (typeof include.items === "object" && include.items.include) {
          items = items.map((i) => hydrateIncludes("orderItem", i, include.items.include));
        }
        res.items = clone(items);
      }
      if (include.user) {
        res.user = clone(db.user.find((u) => u.id === row.userId) || null);
      }
    } else if (model === "orderItem") {
      if (include.variant) {
        const v = db.variant.find((vr) => vr.id === row.variantId) || null;
        if (v && typeof include.variant === "object" && include.variant.include) {
          res.variant = hydrateIncludes("variant", v, include.variant.include);
        } else {
          res.variant = clone(v);
        }
      }
    } else if (model === "variant") {
      if (include.product) {
        res.product = clone(db.product.find((p) => p.id === row.productId) || null);
      }
    } else if (model === "user") {
      if (include.orders) {
        res.orders = clone(db.order.filter((o) => o.userId === row.id));
      }
    }

    return res;
  }

  function makeDelegate(model: string) {
    return {
      async findMany(args: Row = {}) {
        let rows = db[model].filter((r) => matchesWhere(r, args.where));
        rows = sortRows(rows, args.orderBy);
        if (typeof args.skip === "number") rows = rows.slice(args.skip);
        if (typeof args.take === "number") rows = rows.slice(0, args.take);
        return rows.map((r) => {
          const hydrated = hydrateIncludes(model, r, args.include);
          return args.select ? applySelect(hydrated, args.select) : hydrated;
        });
      },
      async findFirst(args: Row = {}) {
        const list = await this.findMany({ ...args, take: 1 });
        return list[0] || null;
      },
      async findUnique(args: Row = {}) {
        return this.findFirst(args);
      },
      async count(args: Row = {}) {
        return db[model].filter((r) => matchesWhere(r, args.where)).length;
      },
      async create(args: Row = {}) {
        const data = clone(args.data || {});
        const now = new Date().toISOString();
        const nestedVariants = data.variants?.create;
        const nestedItems = data.items?.create;
        delete data.variants;
        delete data.items;

        const record: Row = {
          id: data.id || makeId(model),
          createdAt: data.createdAt || now,
          updatedAt: data.updatedAt || now,
          ...data,
        };
        db[model].push(record);

        if (model === "product" && Array.isArray(nestedVariants)) {
          for (const v of nestedVariants) {
            db.variant.push({ id: makeId("var"), productId: record.id, ...v });
          }
        }
        if (model === "order" && Array.isArray(nestedItems)) {
          for (const it of nestedItems) {
            db.orderItem.push({ id: makeId("item"), orderId: record.id, ...it });
          }
        }
        return hydrateIncludes(model, record, args.include);
      },
      async createMany(args: Row = {}) {
        const list = Array.isArray(args.data) ? args.data : [];
        for (const item of list) {
          await this.create({ data: item });
        }
        return { count: list.length };
      },
      async update(args: Row = {}) {
        const idx = db[model].findIndex((r) => matchesWhere(r, args.where));
        if (idx === -1) throw new Error(`Record not found in ${model}`);
        const updated = { ...db[model][idx], ...clone(args.data || {}), updatedAt: new Date().toISOString() };
        db[model][idx] = updated;
        return hydrateIncludes(model, updated, args.include);
      },
      async updateMany(args: Row = {}) {
        let count = 0;
        db[model] = db[model].map((r) => {
          if (matchesWhere(r, args.where)) {
            count++;
            return { ...r, ...clone(args.data || {}) };
          }
          return r;
        });
        return { count };
      },
      async upsert(args: Row = {}) {
        const existing = db[model].find((r) => matchesWhere(r, args.where));
        if (existing) {
          return this.update({ where: args.where, data: args.update || {} });
        }
        return this.create({ data: args.create || {} });
      },
      async delete(args: Row = {}) {
        const idx = db[model].findIndex((r) => matchesWhere(r, args.where));
        if (idx === -1) return null;
        const [removed] = db[model].splice(idx, 1);
        return clone(removed);
      },
      async deleteMany(args: Row = {}) {
        const before = db[model].length;
        db[model] = db[model].filter((r) => !matchesWhere(r, args.where));
        return { count: before - db[model].length };
      },
    };
  }

  const client: any = {
    category: makeDelegate("category"),
    subcategory: makeDelegate("subcategory"),
    product: makeDelegate("product"),
    variant: makeDelegate("variant"),
    banner: makeDelegate("banner"),
    blog: makeDelegate("blog"),
    paymentMethod: makeDelegate("paymentMethod"),
    storeSettings: makeDelegate("storeSettings"),
    user: makeDelegate("user"),
    order: makeDelegate("order"),
    orderItem: makeDelegate("orderItem"),
    async $transaction(arg: any) {
      if (typeof arg === "function") return arg(client);
      if (Array.isArray(arg)) return Promise.all(arg);
      return null;
    },
    async $disconnect() {},
    async $connect() {},
  };

  return client;
}
