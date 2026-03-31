import { describe, test, expect } from 'vitest'
import fc from 'fast-check'
import { generateSKU, isValidSKU, parseSKU } from '../sku'

describe('SKU utilities', () => {
  test('generateSKU creates valid SKU format', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1, maxLength: 50 }),
      fc.string({ minLength: 1, maxLength: 50 }),
      (assetName, categoryName) => {
        const sku = generateSKU(assetName, categoryName)
        expect(isValidSKU(sku)).toBe(true)
        expect(sku).toMatch(/^[A-Z]{3}-[A-Z]{3}-\d{4}$/)
      }
    ), { numRuns: 20 })
  })

  test('parseSKU correctly extracts components from valid SKU', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1, maxLength: 50 }),
      fc.string({ minLength: 1, maxLength: 50 }),
      (assetName, categoryName) => {
        const sku = generateSKU(assetName, categoryName)
        const parsed = parseSKU(sku)
        
        expect(parsed).not.toBeNull()
        expect(parsed!.categoryPrefix).toMatch(/^[A-Z]{3}$/)
        expect(parsed!.assetPrefix).toMatch(/^[A-Z]{3}$/)
        expect(parsed!.number).toMatch(/^\d{4}$/)
      }
    ), { numRuns: 20 })
  })

  test('isValidSKU validates correct format', () => {
    expect(isValidSKU('HAR-LAP-1234')).toBe(true)
    expect(isValidSKU('PER-MOU-5678')).toBe(true)
    expect(isValidSKU('invalid-sku')).toBe(false)
    expect(isValidSKU('HAR-LAP-12')).toBe(false)
    expect(isValidSKU('HA-LAP-1234')).toBe(false)
  })
})
