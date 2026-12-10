import { PACKAGE_TYPES, PRODUCT_CATALOG } from "./catalog.js";

export const CODE_LENGTH = 40;

export function normalizeCodes(rawValue) {
  return String(rawValue ?? "").replace(/\s/g, "").trim();
}

export function splitCodes(rawValue) {
  const normalized = normalizeCodes(rawValue);

  if (!normalized) {
    throw new Error("Insira um código antes de processar.");
  }

  if (normalized.length % CODE_LENGTH !== 0) {
    const remainder = normalized.length % CODE_LENGTH;
    throw new Error(
      `Código inconsistente: foram recebidos ${normalized.length} caracteres. ` +
      `Cada código deve ter ${CODE_LENGTH}; faltam ${CODE_LENGTH - remainder} para completar o último.`
    );
  }

  return Array.from(
    { length: normalized.length / CODE_LENGTH },
    (_, index) => normalized.slice(index * CODE_LENGTH, (index + 1) * CODE_LENGTH)
  );
}

function formatExpiration(rawDate) {
  return `${rawDate.slice(4, 6)}/${rawDate.slice(2, 4)}/${rawDate.slice(0, 2)}`;
}

export function parseCode(code) {
  const packageCode = code.slice(0, 8);
  const productCode = code.slice(8, 14);
  const expiration = formatExpiration(code.slice(17, 23));
  const batch = code.slice(30, 40);
  const packageType = PACKAGE_TYPES[packageCode];

  return {
    code,
    productCode,
    productName: PRODUCT_CATALOG[productCode] ?? `Produto ${productCode}`,
    batch,
    expiration,
    units: packageType?.units ?? 1,
    packageLabel: packageType?.label ?? "UN",
  };
}

export function createInventory() {
  return new Map();
}

export function addCodes(inventory, codes) {
  let addedUnits = 0;

  for (const code of codes) {
    const item = parseCode(code);
    addedUnits += item.units;

    if (!inventory.has(item.productCode)) {
      inventory.set(item.productCode, {
        productCode: item.productCode,
        productName: item.productName,
        units: 0,
        batches: new Map(),
      });
    }

    const product = inventory.get(item.productCode);
    product.units += item.units;

    const batchKey = `${item.batch}|${item.expiration}`;
    const existingBatch = product.batches.get(batchKey);

    if (existingBatch) {
      existingBatch.quantity += item.units;
    } else {
      product.batches.set(batchKey, {
        batch: item.batch,
        expiration: item.expiration,
        quantity: item.units,
      });
    }
  }

  return addedUnits;
}

export function formatInventory(inventory) {
  return [...inventory.values()]
    .map((product) => {
      const batches = [...product.batches.values()]
        .map((item) => ` ${item.quantity} un L ${item.batch}  V: ${item.expiration}`)
        .join("");
      return `UN: ${product.units} ${product.productName}${batches}`;
    })
    .join("\n")
    .trim();
}

export function summarizeInventory(inventory, totalCodes) {
  const units = [...inventory.values()].reduce((sum, product) => sum + product.units, 0);
  return { codes: totalCodes, products: inventory.size, units };
}
