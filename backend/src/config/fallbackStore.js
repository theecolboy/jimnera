const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "..", "data");
const FILE = path.join(DATA_DIR, "fallback.json");

const createState = () => ({
  products: [],
  orders: [],
  admins: [],
  seeded: false
});

let state = createState();

try {
  const raw = fs.readFileSync(FILE, "utf8").replace(/^\uFEFF/, "")
  state = { ...createState(), ...JSON.parse(raw) }
} catch {
  // First run: start with an empty fallback store.
}

const persist = () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(state, null, 2));
};

module.exports = {
  get products() {
    return state.products;
  },
  set products(value) {
    state.products = value;
  },
  get orders() {
    return state.orders;
  },
  set orders(value) {
    state.orders = value;
  },
  get admins() {
    return state.admins;
  },
  get seeded() {
    return state.seeded;
  },
  set seeded(value) {
    state.seeded = value;
  },
  persist
};