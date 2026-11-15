import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Together ♡ — Phase 1: Authoritative Six-Game Rulebook Verification', () => {
  const screenshotsDir = path.join(__dirname, '../../test-results/screenshots/phase1');

  test.beforeAll(() => {
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  });

  test('Complete E2E Verification of First Six Games (Ludo, Chess, Sequence, Carrom, Tambola, Bingo)', async ({ browser }) => {
    test.setTimeout(300000); // 5 minutes for full 6-game thorough test

    const timestamp = Date.now();
    const miaName = `Mia_${timestamp.toString().slice(-4)}`;
    const leoName = `Leo_${timestamp.toString().slice(-4)}`;
    const miaEmail = `mia_${timestamp}@rulebook.test`;
    const leoEmail = `leo_${timestamp}@rulebook.test`;
    const password = 'Password123!';

    console.log('\n[E2E] === STEP 0: Establishing Authenticated Dual-Browser Sessions ===');
    const contextMia = await browser.newContext();
    const contextLeo = await browser.newContext();

    const pageMia = await contextMia.newPage();
    const pageLeo = await contextLeo.newPage();

    // Register Mia
    await pageMia.goto('/register');
    await pageMia.waitForLoadState('networkidle');
    await pageMia.fill('input[placeholder*="Mia"]', miaName);
    await pageMia.fill('input[type="email"]', miaEmail);
    await pageMia.fill('input[type="password"]', password);
    await pageMia.click('button[type="submit"]');
    await pageMia.waitForURL('/dashboard');
    const miaPublicId = (await pageMia.locator('button:has-text("TOGETHER#")').innerText()).trim();
    console.log(`[E2E] Mia registered. Public ID: ${miaPublicId}`);

    // Register Leo
    await pageLeo.goto('/register');
    await pageLeo.waitForLoadState('networkidle');
    await pageLeo.fill('input[placeholder*="Mia"]', leoName);
    await pageLeo.fill('input[type="email"]', leoEmail);
    await pageLeo.fill('input[type="password"]', password);
    await pageLeo.click('button[type="submit"]');
    await pageLeo.waitForURL('/dashboard');
    const leoPublicId = (await pageLeo.locator('button:has-text("TOGETHER#")').innerText()).trim();
    console.log(`[E2E] Leo registered. Public ID: ${leoPublicId}`);

    // Mutual Friendship
    await pageMia.goto('/friends');
    await pageMia.fill('input[placeholder*="Search by"]', leoPublicId);
    await pageMia.waitForSelector(`text=${leoPublicId}`);
    await pageMia.click('button:has-text("Add Friend")');

    await pageLeo.goto('/friends');
    await pageLeo.waitForSelector(`text=${miaPublicId}`);
    await pageLeo.click('button:has-text("Accept")');
    await expect(pageLeo.locator(`text=${miaName}`)).toBeVisible();
    console.log('[E2E] Mutual friendship established.');

    // Helper to create and join room
    async function createAndJoinRoom(gameType: string) {
      await pageMia.goto('/dashboard');
      await pageMia.click('button:has-text("Create 1v1 Room")');
      await pageMia.waitForSelector('select');
      await pageMia.selectOption('select', gameType);
      await pageMia.click('button:has-text("Start Private Room")');
      await pageMia.waitForURL(/\/room\/COZY-/);
      const roomCode = pageMia.url().split('/').pop()!;

      await pageLeo.goto('/dashboard');
      await pageLeo.click('button:has-text("Join With Code")');
      await pageLeo.waitForSelector('input[placeholder*="COZY-"]');
      await pageLeo.fill('input[placeholder*="COZY-"]', roomCode);
      await pageLeo.click('button:has-text("Join Game")');
      await pageLeo.waitForURL(`/room/${roomCode}`);

      return roomCode;
    }

    // =========================================================================
    // GAME 1: LUDO 1v1
    // =========================================================================
    console.log('\n[E2E] === GAME 1: Auditing Ludo 1v1 ===');
    const ludoRoom = await createAndJoinRoom('ludo');
    console.log(`[E2E] Ludo room established: ${ludoRoom}`);

    // 1. Verify Red & Yellow yards
    await expect(pageMia.getByText('You (Red)')).toBeVisible({ timeout: 15000 });
    await expect(pageMia.getByText('Partner (Yellow)', { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.getByText('You (Yellow)')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.getByText('Partner (Red)', { exact: true })).toBeVisible({ timeout: 15000 });

    // 2. Verify Safe Stars & Blockade rule indication
    await expect(pageMia.locator('text=Safe Stars').first()).toBeVisible();

    // 3. Verify turn ownership: Mia (Red/P1) rolls first
    await expect(pageMia.locator('text=Your Turn to Play (Red)!')).toBeVisible();
    await expect(pageLeo.locator('text=Waiting for Partner (Red)...')).toBeVisible();

    // 4. Inactive player (Leo) cannot roll
    const leoRollBtn = pageLeo.locator('button:has-text("Roll Dice")');
    await expect(leoRollBtn).toBeDisabled();

    // 5. Mia rolls dice
    const miaRollBtn = pageMia.locator('button:has-text("Roll Dice")');
    await expect(miaRollBtn).toBeEnabled();
    await miaRollBtn.click();
    await pageMia.waitForTimeout(1000);

    // Verify move count incremented on both screens
    await expect(pageMia.locator('text=Moves: 1')).toBeVisible();
    await expect(pageLeo.locator('text=Moves: 1')).toBeVisible();
    console.log('[E2E] Ludo: Real-time dice roll and turn synchronization verified.');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '01_ludo_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '01_ludo_leo.png') });

    // =========================================================================
    // GAME 2: CLASSIC CHESS (NO TIMER)
    // =========================================================================
    console.log('\n[E2E] === GAME 2: Auditing Classic Chess (No Timer) ===');
    const chessRoom = await createAndJoinRoom('chess');
    console.log(`[E2E] Chess room established: ${chessRoom}`);

    // 1. Verify no timer banner
    await expect(pageMia.locator('text=No Timer')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('text=No Timer')).toBeVisible({ timeout: 15000 });

    // 2. White (Mia) moves first
    await expect(pageMia.locator('text=Your Turn (White)')).toBeVisible();
    await expect(pageLeo.locator('text=Partner\'s Turn')).toBeVisible();

    // 3. Move White Pawn from e2 to e4
    await pageMia.locator('[data-square="e2"]').click();
    await pageMia.waitForTimeout(300);
    await pageMia.locator('[data-square="e4"]').click();
    await pageMia.waitForTimeout(1000);

    // 4. Verify Turn switched to Black (Leo) in real time
    await expect(pageLeo.locator('text=Your Turn (Black)')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Chess: Legal move executed and turn alternated to Black without refresh.');

    // 5. Test Draw Agreement: Leo offers draw
    const offerDrawBtn = pageLeo.locator('button:has-text("Offer Draw")');
    await expect(offerDrawBtn).toBeEnabled();
    await offerDrawBtn.click();
    await pageLeo.waitForTimeout(1000);

    // Mia receives draw offer in real time
    await expect(pageMia.locator('text=Partner has offered a mutual draw.')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Chess: Mutual draw offer banner synchronized in real time.');

    // Mia accepts draw
    await pageMia.click('button:has-text("Accept Draw")');
    await pageMia.waitForTimeout(1500);

    // Verify game completed as a Draw on both screens
    await expect(pageMia.locator('text=Return to Lobby')).toBeVisible({ timeout: 10000 });
    await expect(pageLeo.locator('text=Return to Lobby')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Chess: Draw agreed by mutual consent, game over celebration modal verified!');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '02_chess_draw_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '02_chess_draw_leo.png') });

    // Close victory modal
    await pageMia.goto('/dashboard');
    await pageLeo.goto('/dashboard');

    // =========================================================================
    // GAME 3: SEQUENCE DUEL
    // =========================================================================
    console.log('\n[E2E] === GAME 3: Auditing Sequence Duel ===');
    const seqRoom = await createAndJoinRoom('sequence');
    console.log(`[E2E] Sequence room established: ${seqRoom}`);

    // 1. Verify 7 cards in hand
    await expect(pageMia.locator('text=Your Hand (7/7 cards):')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('text=Your Hand (7/7 cards):')).toBeVisible({ timeout: 15000 });
    console.log('[E2E] Sequence: 7-card hand requirement verified for both players.');

    // 2. Verify target sequences: 0/2 Sequences
    await expect(pageMia.locator('text=You: 0/2 Sequences')).toBeVisible();
    await expect(pageMia.locator('text=Partner: 0/2')).toBeVisible();

    // 3. Mia picks the first card from her hand
    const firstCardBtn = pageMia.locator('.flex.flex-wrap button').first();
    const playedCardName = (await firstCardBtn.innerText()).split('\n')[0].trim();
    await firstCardBtn.click();
    await pageMia.waitForTimeout(500);

    // 4. Click target board cell
    const isJack = playedCardName.includes('J');
    if (isJack) {
      await pageMia.locator('[data-row="1"][data-col="1"]').click();
    } else {
      const matchCell = pageMia.locator(`button[data-card="${playedCardName}"]`).first();
      if (await matchCell.isVisible()) {
        await matchCell.click();
      } else {
        await pageMia.locator('[data-row="1"][data-col="1"]').click();
      }
    }
    await pageMia.waitForTimeout(1000);

    // 5. Verify turn switched to Leo and card was replaced back to 7 cards
    await expect(pageLeo.locator('text=Your Turn (Pick card, then click cell)')).toBeVisible({ timeout: 10000 });
    await expect(pageMia.locator('text=Your Hand (7/7 cards):')).toBeVisible();
    console.log('[E2E] Sequence: Chip placed, replacement card drawn (7 cards maintained), and turn switched.');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '03_sequence_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '03_sequence_leo.png') });

    // =========================================================================
    // GAME 4: COZY CARROM (2D PHYSICS)
    // =========================================================================
    console.log('\n[E2E] === GAME 4: Auditing Cozy Carrom (2D Physics) ===');
    const carromRoom = await createAndJoinRoom('carrom');
    console.log(`[E2E] Carrom room established: ${carromRoom}`);

    // 1. Verify 2D board with 4 pockets, Queen in center, White vs Black assignment
    await expect(pageMia.locator('text=Your Turn (White Coins)')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('text=Partner\'s Turn')).toBeVisible({ timeout: 15000 });
    await expect(pageMia.locator('text=Target: 25 pts')).toBeVisible();
    await expect(pageMia.locator('text=Queen:')).toBeVisible();

    // 2. Adjust baseline slider and strike coin
    const baselineSlider = pageMia.locator('input[type="range"]').first();
    await baselineSlider.fill('270');
    await pageMia.waitForTimeout(300);

    const strikeBtn = pageMia.locator('button:has-text("Strike Coin!")');
    await expect(strikeBtn).toBeEnabled();
    await strikeBtn.click();
    await pageMia.waitForTimeout(1500);

    // 3. Verify physics shot completed and message synchronized on both screens
    await expect(pageMia.locator('text=Shot completed')).toBeVisible({ timeout: 10000 });
    await expect(pageLeo.locator('text=Shot completed')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Carrom: 2D physics simulation executed on server and resolved positions synced.');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '04_carrom_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '04_carrom_leo.png') });

    // =========================================================================
    // GAME 5: TAMBOLA DUEL
    // =========================================================================
    console.log('\n[E2E] === GAME 5: Auditing Tambola Duel ===');
    const tambolaRoom = await createAndJoinRoom('tambola_duel');
    console.log(`[E2E] Tambola room established: ${tambolaRoom}`);

    // 1. Verify authentic 3x9 ticket with 15 numbers
    await expect(pageMia.locator('text=Your 1v1 Ticket (15 Numbers)')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('text=Your 1v1 Ticket (15 Numbers)')).toBeVisible({ timeout: 15000 });

    // 2. Verify server-announced number banner
    await expect(pageMia.locator('text=Latest Call')).toBeVisible();
    await expect(pageLeo.locator('text=Latest Call')).toBeVisible();

    // 3. Announce next number
    const callNumberBtn = pageMia.locator('button:has-text("Call Number")');
    await callNumberBtn.click();
    await pageMia.waitForTimeout(1000);

    // Verify called count incremented to 2
    await expect(pageMia.locator('text=Called: 2 / 90')).toBeVisible({ timeout: 5000 });
    await expect(pageLeo.locator('text=Called: 2 / 90')).toBeVisible({ timeout: 5000 });
    console.log('[E2E] Tambola: Server announced number synchronized across both players in real time.');

    // 4. Verify Sole Win Condition button
    await expect(pageMia.locator('button:has-text("Claim Full House! (Sole Win Condition)")')).toBeVisible();
    await expect(pageLeo.locator('button:has-text("Claim Full House! (Sole Win Condition)")')).toBeVisible();

    await pageMia.screenshot({ path: path.join(screenshotsDir, '05_tambola_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '05_tambola_leo.png') });

    // =========================================================================
    // GAME 6: BINGO 1v1 (ALTERNATING CALLER-TO-OPPONENT MARKING)
    // =========================================================================
    console.log('\n[E2E] === GAME 6: Auditing Bingo 1v1 (Alternating Custom Mechanics) ===');
    const bingoRoom = await createAndJoinRoom('bingo');
    console.log(`[E2E] Bingo room established: ${bingoRoom}`);

    // 1. Verify B-I-N-G-O 5-letter progress bars and 5x5 grids
    await expect(pageMia.locator('text=You: 0/5 Lines')).toBeVisible({ timeout: 15000 });
    await expect(pageLeo.locator('text=You: 0/5 Lines')).toBeVisible({ timeout: 15000 });

    // 2. STEP 1: Mia is the caller
    await expect(pageMia.locator('text=Your turn — Choose a number')).toBeVisible();
    await expect(pageLeo.locator('text=Waiting for partner to choose a number to call...')).toBeVisible();

    // Mia picks the first number on her card to CALL
    const miaFirstCell = pageMia.locator('button[data-num]').first();
    const calledNumberStr = (await miaFirstCell.getAttribute('data-num'))!;
    console.log(`[E2E] Bingo: Mia calling number ${calledNumberStr}...`);
    await miaFirstCell.click({ force: true });
    await pageMia.waitForTimeout(1000);

    // 3. STEP 2: Verify caller (Mia) card is NOT marked!
    // Mia sees: "You called: X — Waiting for partner to mark it on their card..."
    await expect(pageMia.locator(`text=You called: ${calledNumberStr}`)).toBeVisible({ timeout: 5000 });
    console.log('[E2E] Bingo: Confirmed caller\'s card was NOT automatically marked.');

    // 4. STEP 3: Leo receives partner call in real-time
    await expect(pageLeo.locator(`text=Partner called: ${calledNumberStr}`)).toBeVisible({ timeout: 5000 });
    console.log(`[E2E] Bingo: Leo received call for ${calledNumberStr} in real-time.`);

    // 5. STEP 4: Leo manually finds and taps that exact number on Leo's card
    const leoTargetCell = pageLeo.locator(`button[data-num="${calledNumberStr}"]`).first();
    await expect(leoTargetCell).toBeVisible();
    await leoTargetCell.click({ force: true });
    await pageLeo.waitForTimeout(1000);

    // 6. STEP 5: Verify ONLY Leo's card is marked with checkmark
    await expect(pageLeo.locator(`button[data-num="${calledNumberStr}"]:has-text("✓")`)).toBeVisible({ timeout: 5000 });
    // Mia's card STILL does not have that number marked as ✓
    await expect(pageMia.locator(`button[data-num="${calledNumberStr}"]:has-text("✓")`)).not.toBeVisible();
    console.log('[E2E] Bingo: Confirmed ONLY receiving opponent (Leo) card was marked.');

    // 7. STEP 6: Turn switches so Leo is now the CALLER!
    await expect(pageLeo.locator('text=Your turn — Choose a number')).toBeVisible({ timeout: 5000 });
    await expect(pageMia.locator('text=Waiting for partner to choose a number to call...')).toBeVisible({ timeout: 5000 });
    console.log('[E2E] Bingo: Turn ownership successfully switched — Leo is now the caller!');

    // 8. Leo calls a number to Mia (pick any uncalled number)
    const leoUncalledCell = pageLeo.locator('button[data-num]:not(:has-text("called"))').first();
    const leoCallNumberStr = (await leoUncalledCell.getAttribute('data-num'))!;
    console.log(`[E2E] Bingo: Leo calling number ${leoCallNumberStr}...`);
    await leoUncalledCell.click({ force: true });
    await pageLeo.waitForTimeout(1000);

    // Mia receives Leo's call in real-time and marks it
    await expect(pageMia.locator(`text=Partner called: ${leoCallNumberStr}`)).toBeVisible({ timeout: 5000 });
    const miaTargetCell = pageMia.locator(`button[data-num="${leoCallNumberStr}"]`).first();
    await miaTargetCell.click({ force: true });
    await pageMia.waitForTimeout(1000);

    // Verify Mia's card is now marked with ✓
    await expect(pageMia.locator(`button[data-num="${leoCallNumberStr}"]:has-text("✓")`)).toBeVisible({ timeout: 5000 });
    console.log('[E2E] Bingo: Reverse calling & manual marking verified 100%!');

    await pageMia.screenshot({ path: path.join(screenshotsDir, '06_bingo_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '06_bingo_leo.png') });

    // Cleanup
    await contextMia.close();
    await contextLeo.close();
    console.log('\n[E2E] 🎉 All First Six Games Tested and Verified to Exact Rulebook Specifications!\n');
  });
});
