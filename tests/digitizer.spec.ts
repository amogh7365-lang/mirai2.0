import { test, expect } from '@playwright/test'

test.describe('AI 3D Digitizer Lab', () => {
  
  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log('BROWSER_CONSOLE:', msg.text()));
    page.on('pageerror', err => console.log('BROWSER_ERROR:', err.message));
    // Navigate to the digitizer desktop page
    await page.goto('http://localhost:3000/labs/digitizer')
  })

  test('should load upload state and let user switch presets', async ({ page }) => {
    // Verify header exists
    await expect(page.locator('h1', { hasText: 'AI 3D DIGITIZER' })).toBeVisible()
    
    // Default preset is Gaussian Splat
    await expect(page.locator('button', { hasText: 'Gaussian Splat' })).toHaveClass(/bg-cyan-500/)
    
    // Switch to Neural SDF
    const sdfBtn = page.locator('button', { hasText: 'Neural SDF' })
    await sdfBtn.click()
    await expect(sdfBtn).toHaveClass(/bg-cyan-500/)
    await expect(page.locator('button', { hasText: 'Gaussian Splat' })).not.toHaveClass(/bg-cyan-500/)
  })

  test('should allow manual image preview, category calibration, and reconstruction', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('mirai-storage', JSON.stringify({
        state: {
          scanSession: {
            id: null,
            status: 'idle',
            framesCaptured: 0,
            framesTarget: 80,
            loadProgress: 0,
            sourceImageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
          }
        },
        version: 0
      }))
    })
    const storageBefore = await page.evaluate(() => localStorage.getItem('mirai-storage'))
    console.log('STORAGE_BEFORE_RELOAD:', storageBefore)

    // Reload page to read local storage state
    await page.reload()

    const storageAfter = await page.evaluate(() => localStorage.getItem('mirai-storage'))
    console.log('STORAGE_AFTER_RELOAD:', storageAfter)
    
    // Check if the image preview is shown
    await expect(page.locator('img[alt="Scan Target Source"]')).toBeVisible()
    
    // Calibrate target class: change from default 'chair' to 'drone' (Tactical Recon Drone)
    const droneCalibrationBtn = page.locator('button:has-text("Tactical Recon Drone")')
    await expect(droneCalibrationBtn).toBeVisible()
    await droneCalibrationBtn.click()
    await expect(droneCalibrationBtn).toHaveClass(/bg-cyan-500/)

    // Initiate reconstruction
    const reconstructBtn = page.locator('button:has-text("Begin 3D Reconstruction")')
    await expect(reconstructBtn).toBeVisible()
    await reconstructBtn.click()

    // Reconstruct HUD check
    await expect(page.locator('span:has-text("Neural")')).toBeVisible()
    await expect(page.locator('img[alt="Depth Scan Source"]')).toBeVisible()
    
    // Wait for progress to complete and show edit mode (simulates 30ms intervals)
    await expect(page.locator('button:has-text("Export to Studio")')).toBeEnabled({ timeout: 15000 })
    
    // Verify PiP (Picture in Picture) reference is loaded
    await expect(page.locator('img[alt="Input reference"]')).toBeVisible()
    
    // Verify Model Components are visible for drone
    await expect(page.locator('button:has-text("Head Sensor Array")')).toBeVisible()
    
    // Click on component to check semantic selection HUD card
    await page.locator('button:has-text("Head Sensor Array")').click()
    await expect(page.locator('p:has-text("Semantic Selection")')).toBeVisible()
    await expect(page.locator('p:has-text("Head Sensor Array")')).toBeVisible()
  })

  test('should automatically redirect to reconstruction from mobile scanner session sync', async ({ page }) => {
    // Simulate mobile scan session starting and finishing in local storage
    await page.evaluate(() => {
      localStorage.setItem('mirai-storage', JSON.stringify({
        state: {
          scanSession: {
            id: 'MIRAI-TEST-SESSION',
            status: 'reconstructing',
            framesCaptured: 80,
            framesTarget: 80,
            detectedType: 'orbital',
            fileName: 'MOBILE_SCAN_ORBITAL_123.RAW',
            sourceImageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
          }
        },
        version: 0
      }))
    })

    // Reload page to trigger local storage syncing
    await page.reload()

    // Desktop digitizer should see reconstruction step is active
    await expect(page.locator('span:has-text("Neural")')).toBeVisible()
    await expect(page.locator('img[alt="Depth Scan Source"]')).toBeVisible()

    // Wait until it advances to edit step
    await expect(page.locator('button:has-text("Export to Studio")')).toBeEnabled({ timeout: 15000 })

    // Verify Orbital model specific components are loaded
    await expect(page.locator('button:has-text("ISS Solar Arrays")')).toBeVisible()
  })

})
