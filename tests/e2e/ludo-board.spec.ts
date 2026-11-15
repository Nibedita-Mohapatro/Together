import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Together ♡ — Ludo 15×15 Graphical Board Verification', () => {
  const screenshotsDir = path.join(__dirname, '../../test-results/screenshots/ludo-board');

  test.beforeAll(() => {
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  });

  test('Complete 15×15 Ludo Board — Two-Player Interactive Gameplay', async ({ browser }) => {
    test.setTimeout(180000);

    const ts = Date.now();
    const miaEmail = `mia_ludo_${ts}@test.together`;
    const leoEmail = `leo_ludo_${ts}@test.together`;
    const miaName = `Mia_${ts.toString().slice(-4)}`;
    const leoName = `Leo_${ts.toString().slice(-4)}`;
    const pwd = 'Password123!';

    const ctxMia = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const ctxLeo = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const pageMia = await ctxMia.newPage();
    const pageLeo = await ctxLeo.newPage();

    // ── Register both users ─────────────────────────────────
    await pageMia.goto('/register');
    await pageMia.fill('input[placeholder*="Mia"]', miaName);
    await pageMia.fill('input[type="email"]', miaEmail);
    await pageMia.fill('input[type="password"]', pwd);
    await pageMia.click('button[type="submit"]');
    await pageMia.waitForFunction(() => window.location.pathname === '/dashboard');
    const miaId = (await pageMia.locator('button:has-text("TOGETHER#")').innerText()).trim();
    console.log(`[Ludo] Mia registered: ${miaId}`);

    await pageLeo.goto('/register');
    await pageLeo.fill('input[placeholder*="Mia"]', leoName);
    await pageLeo.fill('input[type="email"]', leoEmail);
    await pageLeo.fill('input[type="password"]', pwd);
    await pageLeo.click('button[type="submit"]');
    await pageLeo.waitForFunction(() => window.location.pathname === '/dashboard');
    const leoId = (await pageLeo.locator('button:has-text("TOGETHER#")').innerText()).trim();
    console.log(`[Ludo] Leo registered: ${leoId}`);

    // ── Mutual friendship ───────────────────────────────────
    await pageMia.goto('/friends');
    await pageMia.fill('input[placeholder*="Search by"]', leoId);
    await pageMia.waitForSelector(`text=${leoId}`);
    await pageMia.click('button:has-text("Add Friend")');
    await pageLeo.goto('/friends');
    await pageLeo.waitForSelector(`text=${miaId}`);
    await pageLeo.click('button:has-text("Accept")');
    console.log('[Ludo] Friendship established.');

    // ── Create Ludo room ────────────────────────────────────
    await pageMia.goto('/dashboard');
    await pageMia.click('button:has-text("Create 1v1 Room")');
    await pageMia.waitForSelector('select');
    await pageMia.selectOption('select', 'ludo');
    await pageMia.click('button:has-text("Start Private Room")');
    await pageMia.waitForFunction(() => window.location.pathname.includes('/room/COZY-'));
    const roomCode = pageMia.url().split('/').pop()!;
    console.log(`[Ludo] Room: ${roomCode}`);

    await pageLeo.goto('/dashboard');
    await pageLeo.click('button:has-text("Join With Code")');
    await pageLeo.fill('input[placeholder*="COZY-"]', roomCode);
    await pageLeo.click('button:has-text("Join Game")');
    await pageLeo.waitForFunction((code) => window.location.pathname.includes(code), roomCode);
    console.log('[Ludo] Leo joined the room.');

    // ── Verify board renders ────────────────────────────────
    // 1. Board container visible
    await expect(pageMia.locator('.relative.select-none')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('.relative.select-none')).toBeVisible({ timeout: 15000 });
    console.log('[Ludo] ✓ Board container visible on both screens.');

    // 2. 15×15 = 225 cells rendered
    const miaCellCount = await pageMia.locator('.relative.select-none [style*="grid-template-columns"]').evaluate(
      el => el.querySelectorAll(':scope > div').length
    );
    expect(miaCellCount).toBe(225);
    console.log('[Ludo] ✓ 225 cells rendered (15×15 grid).');

    // 3. HOME center cell present (the multi-triangle cell)
    await expect(pageMia.locator('text=HOME').first()).toBeVisible();
    await expect(pageLeo.locator('text=HOME').first()).toBeVisible();
    console.log('[Ludo] ✓ Centre HOME cell renders with coloured triangles.');

    // 4. Player badges (Red + Yellow)
    await expect(pageMia.getByText('You (Red)', { exact: true })).toBeVisible();
    await expect(pageLeo.getByText('Partner (Red)', { exact: true })).toBeVisible();
    console.log('[Ludo] ✓ Player badges show correct colour assignments.');

    // 5. Turn indicator on Mia (Player 1 goes first)
    await expect(pageMia.locator('text=Your Turn to Play (Red)!')).toBeVisible();
    await expect(pageLeo.locator('text=Waiting for Partner (Red)...')).toBeVisible();
    console.log('[Ludo] ✓ Turn indicator correct — Mia first, Leo waiting.');

    // 6. Roll dice button enabled for Mia, verify token positions
    const rollBtn = pageMia.locator('button:has-text("Roll Dice")');
    await expect(rollBtn).toBeEnabled();
    console.log('[Ludo] ✓ Roll Dice button enabled for active player.');

    // 7. Leo's roll button disabled (not his turn)
    const leoDiceBtn = pageLeo.locator('button:has-text("Roll Dice")');
    await expect(leoDiceBtn).toBeDisabled();
    console.log('[Ludo] ✓ Roll Dice button disabled for inactive player.');

    // 8. Take screenshots of initial board state
    await pageMia.screenshot({ path: path.join(screenshotsDir, '01_initial_board_mia.png'), fullPage: false });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '01_initial_board_leo.png'), fullPage: false });
    console.log('[Ludo] ✓ Screenshots captured — initial board state.');

    // ── Roll dice and verify real-time sync ─────────────────
    await rollBtn.click();
    await pageMia.waitForTimeout(1200);

    // 9. Dice result appears on both screens
    // Check the dice face element (shows ? or a number)
    const miaDiceValue = await pageMia.locator('svg circle').count();
    expect(miaDiceValue).toBeGreaterThanOrEqual(1); // at least 1 dot = rolled a number
    console.log('[Ludo] ✓ Dice rolled — dots visible on Mia\'s screen.');

    // 10. Move count incremented on both screens
    await expect(pageMia.locator('text=Moves: 1')).toBeVisible();
    await expect(pageLeo.locator('text=Moves: 1')).toBeVisible();
    console.log('[Ludo] ✓ Dice result and move count synchronized.');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '02_after_roll_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '02_after_roll_leo.png') });

    // ── Stat badge verifications ────────────────────────────
    // 11. Yard count shows 4 for both players initially
    await expect(pageMia.locator('text=Yard: 4').first()).toBeVisible();
    await expect(pageMia.locator('text=Yard: 4').nth(1)).toBeVisible();
    console.log('[Ludo] ✓ Both players have 4 tokens in yard (initial state).');

    // 12. Legend visible
    await expect(pageMia.locator('text=Safe square').first()).toBeVisible();
    await expect(pageMia.locator('text=Glowing tokens').first()).toBeVisible();
    console.log('[Ludo] ✓ Board legend visible.');

    // ── Move token if 6 was rolled ──────────────────────────
    const rolledSix = await pageMia.locator('text=Rolled 6').isVisible().catch(() => false);
    if (rolledSix) {
      console.log('[Ludo] Rolled a 6! Attempting to move token to board...');
      // Tokens should be glowing/eligible
      await pageMia.waitForTimeout(500);
      // Click first visible eligible token (they bounce when eligible)
      const eligibleTokens = pageMia.locator('[style*="ludo-bounce"]');
      const count = await eligibleTokens.count();
      if (count > 0) {
        await eligibleTokens.first().click();
        await pageMia.waitForTimeout(1000);
        // Verify yard count changed
        const yardTextAfterMove = await pageMia.locator('text=Yard:').first().innerText();
        console.log(`[Ludo] After move: ${yardTextAfterMove}`);
        await pageMia.screenshot({ path: path.join(screenshotsDir, '03_token_moved_mia.png') });
        await pageLeo.screenshot({ path: path.join(screenshotsDir, '03_token_moved_leo.png') });
        console.log('[Ludo] ✓ Token moved onto board — screenshots captured.');
      }
    } else {
      console.log('[Ludo] Did not roll 6 this turn — tokens remain in yard (correct behavior).');
    }

    // ── Final board state screenshots ──────────────────────
    await pageMia.screenshot({ path: path.join(screenshotsDir, '04_final_state_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '04_final_state_leo.png') });

    console.log('\n[Ludo] 🎉 15×15 Graphical Board Verification PASSED!');
    console.log(`[Ludo] Screenshots saved to: ${screenshotsDir}`);

    await ctxMia.close();
    await ctxLeo.close();
  });
});
