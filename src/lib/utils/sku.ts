/**
 * Generate a unique SKU for an asset
 */
export function generateSKU(assetName: string, categoryName: string): string {
  // Take first 3 letters of category (uppercase)
  const categoryPrefix = categoryName
    .replace(/[^A-Za-z]/g, '')
    .substring(0, 3)
    .toUpperCase()
    .padEnd(3, 'X')

  // Take first 3 letters of asset name (uppercase)
  const assetPrefix = assetName
    .replace(/[^A-Za-z]/g, '')
    .substring(0, 3)
    .toUpperCase()
    .padEnd(3, 'X')

  // Generate random 4-digit number
  const randomSuffix = Math.floor(1000 + Math.random() * 9000)

  return `${categoryPrefix}-${assetPrefix}-${randomSuffix}`
}

/**
 * Validate SKU format
 */
export function isValidSKU(sku: string): boolean {
  // Format: XXX-XXX-XXXX (3 letters, 3 letters, 4 digits)
  const skuPattern = /^[A-Z]{3}-[A-Z]{3}-\d{4}$/
  return skuPattern.test(sku)
}

/**
 * Generate multiple SKU options for user to choose from
 */
export function generateSKUOptions(assetName: string, categoryName: string, count = 3): string[] {
  const options: string[] = []
  
  for (let i = 0; i < count; i++) {
    options.push(generateSKU(assetName, categoryName))
  }
  
  return options
}

/**
 * Extract components from SKU
 */
export function parseSKU(sku: string): {
  categoryPrefix: string
  assetPrefix: string
  number: string
} | null {
  const match = sku.match(/^([A-Z]{3})-([A-Z]{3})-(\d{4})$/)
  
  if (!match) return null
  
  return {
    categoryPrefix: match[1],
    assetPrefix: match[2],
    number: match[3],
  }
}