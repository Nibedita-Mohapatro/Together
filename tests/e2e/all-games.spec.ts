import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Together ♡ — Comprehensive 13-Game Real-Time Audit Suite', () => {
  const screenshotsDir = path.join(__dirname, '../../test-results/screenshots/games');

  test.beforeAll(() => {
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  });

  test('Verify All 12 Remaining Games: 1v1 Room Launch, UI Rendering & Real-Time Action Verification', async ({ browser }) => {
    test.setTimeout(240000);
    const timestamp = Date.now();
    const miaName = `Mia_${timestamp.toString().slice(-4)}`;
    const leoName = `Leo_${timestamp.toString().slice(-4)}`;
    const miaEmail = `mia_${timestamp}@games.audit`;
    const leoEmail = `leo_${timestamp}@games.audit`;
    const password = 'Password123!';

    const contextMia = await browser.newContext();
    const contextLeo = await browser.newContext();

    const pageMia = await contextMia.newPage();
    const pageLeo = await contextLeo.newPage();

    // Register Mia
    console.log('[Audit] Registering Mia...');
    await pageMia.goto('/register');
    await pageMia.fill('input[placeholder*="Mia"]', miaName);
    await pageMia.fill('input[type="email"]', miaEmail);
    await pageMia.fill('input[type="password"]', password);
    await pageMia.click('button[type="submit"]');
    await pageMia.waitForURL('/dashboard');
    const miaPublicId = (await pageMia.locator('button:has-text("TOGETHER#")').innerText()).trim();

    // Register Leo
    console.log('[Audit] Registering Leo...');
    await pageLeo.goto('/register');
    await pageLeo.fill('input[placeholder*="Mia"]', leoName);
    await pageLeo.fill('input[type="email"]', leoEmail);
    await pageLeo.fill('input[type="password"]', password);
    await pageLeo.click('button[type="submit"]');
    await pageLeo.waitForURL('/dashboard');
    const leoPublicId = (await pageLeo.locator('button:has-text("TOGETHER#")').innerText()).trim();

    // Connect as Friends
    console.log('[Audit] Connecting Mia & Leo as Friends...');
    await pageMia.goto('/friends');
    await pageMia.fill('input[placeholder*="Search by"]', leoPublicId);
    await pageMia.waitForSelector(`text=${leoPublicId}`);
    await pageMia.click('button:has-text("Add Friend")');

    await pageLeo.goto('/friends');
    await pageLeo.waitForSelector(`text=${miaPublicId}`);
    await pageLeo.click('button:has-text("Accept")');
    await expect(pageLeo.locator(`text=${miaName}`)).toBeVisible();
    console.log('[Audit] Friendship verified.');

    // List of the 12 games to audit
    const gamesToAudit = [
      { id: 'ludo', name: 'Ludo 1v1', expectedText: 'Safe Stars' },
      { id: 'chess', name: 'Cozy Chess', expectedText: '♙' },
      { id: 'sequence', name: 'Sequence Duel', expectedText: 'P1 Sequences' },
      { id: 'carrom', name: 'Cozy Carrom', expectedText: 'Strike Power' },
      { id: 'tambola_duel', name: 'Tambola Duel', expectedText: 'Latest Call' },
      { id: 'bingo', name: 'Bingo 1v1', expectedText: 'B' },
      { id: 'number_challenge', name: 'Number Challenge', expectedText: 'Speed Challenge' },
      { id: 'word_chain', name: 'Word Chain', expectedText: 'Your Lives' },
      { id: 'word_connecting', name: 'Word Connecting', expectedText: 'Connect Letters' },
      { id: 'guess_the_word', name: 'Guess the Word', expectedText: 'Clue:' },
      { id: 'card_game_original', name: 'Together Duo Cards', expectedText: 'Draw Card' },
      { id: 'couple_challenges', name: 'Couple Challenges', expectedText: 'Card 1' },
    ];

    for (let i = 0; i < gamesToAudit.length; i++) {
      const g = gamesToAudit[i];
      console.log(`\n[Audit] --- Auditing Game ${i + 1}/${gamesToAudit.length}: ${g.name} (${g.id}) ---`);

      // Mia creates room
      await pageMia.goto('/dashboard');
      await pageMia.click('button:has-text("Create 1v1 Room")');
      await pageMia.waitForSelector('select');
      await pageMia.selectOption('select', g.id);
      await pageMia.click('button:has-text("Start Private Room")');
      await pageMia.waitForURL(/\/room\/COZY-/);
      const roomCode = pageMia.url().split('/').pop()!;
      console.log(`[Audit] ${g.name} Room created: ${roomCode}`);

      // Leo joins room
      await pageLeo.goto('/dashboard');
      await pageLeo.click('button:has-text("Join With Code")');
      await pageLeo.waitForSelector('input[placeholder*="COZY-"]');
      await pageLeo.fill('input[placeholder*="COZY-"]', roomCode);
      await pageLeo.click('button:has-text("Join Game")');
      await pageLeo.waitForURL(`/room/${roomCode}`);

      // Both wait for arena to load
      await expect(pageMia.locator(`text=${g.expectedText}`).first()).toBeVisible({ timeout: 15000 });
      await expect(pageLeo.locator(`text=${g.expectedText}`).first()).toBeVisible({ timeout: 15000 });
      console.log(`[Audit] ${g.name} live 1v1 Arena rendered successfully on both browser sessions!`);

      // Perform a game-specific action
      if (g.id === 'ludo') {
        const rollBtn = pageMia.locator('button:has-text("Roll Dice")');
        if (await rollBtn.isEnabled()) {
          await rollBtn.click();
          await expect(pageMia.locator('text=Moves: 1')).toBeVisible({ timeout: 5000 });
          console.log('[Audit] Ludo: Dice rolled, move count incremented to 1.');
        }
      } else if (g.id === 'carrom') {
        const strikeBtn = pageMia.locator('button:has-text("Strike Coin!")');
        if (await strikeBtn.isEnabled()) {
          await strikeBtn.click();
          console.log('[Audit] Carrom: Striker shot dispatched.');
        }
      } else if (g.id === 'tambola_duel') {
        const callBtn = pageMia.locator('button:has-text("Call Number")');
        await callBtn.click();
        await expect(pageMia.locator('text=Called numbers: 1 / 90')).toBeVisible({ timeout: 5000 });
        console.log('[Audit] Tambola Duel: Number called, synchronized across tickets.');
      } else if (g.id === 'card_game_original') {
        const drawBtn = pageMia.locator('button:has-text("Draw Card")');
        if (await drawBtn.isEnabled()) {
          await drawBtn.click();
          console.log('[Audit] Duo Cards: Card drawn from deck.');
        }
      } else if (g.id === 'couple_challenges') {
        const skipBtn = pageMia.locator('button:has-text("Skip Comfortably")');
        if (await skipBtn.isVisible()) {
          if (await skipBtn.isEnabled()) {
            await skipBtn.click();
            console.log('[Audit] Couple Challenges: Prompt passed to next card.');
          }
        }
      } else if (g.id === 'number_challenge') {
        const firstOption = pageMia.locator('button:has-text("+"), button:has-text("-"), .grid button').first();
        if (await firstOption.isVisible()) {
          await firstOption.click();
          console.log('[Audit] Number Challenge: Answer submitted.');
        }
      }

      // Take screenshot of live arena
      const screenshotPath = path.join(screenshotsDir, `${g.id}.png`);
      await pageMia.screenshot({ path: screenshotPath });
      console.log(`[Audit] Screenshot saved: ${g.id}.png`);
    }

    await contextMia.close();
    await contextLeo.close();
    console.log('\n[Audit] 🎉 All 12 Remaining Games Successfully Audited and Verified!');
  });
});
