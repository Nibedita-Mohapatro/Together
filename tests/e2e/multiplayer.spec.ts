import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Together ♡ — Dual-Browser Real-Time Multiplayer E2E Audit', () => {
  const screenshotsDir = path.join(__dirname, '../../test-results/screenshots');

  test.beforeAll(() => {
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  });

  test('Complete 1v1 Lifecycle: Register 2 Users -> Friendship -> Private Room -> Real-time Game Play -> Victory -> Security Check', async ({ browser }) => {
    const timestamp = Date.now();
    const miaName = `Mia_${timestamp.toString().slice(-4)}`;
    const leoName = `Leo_${timestamp.toString().slice(-4)}`;
    const miaEmail = `mia_${timestamp}@playwright.test`;
    const leoEmail = `leo_${timestamp}@playwright.test`;
    const password = 'Password123!';

    // --- STEP A: Create Two Independent Browser Contexts ---
    console.log('\n[E2E] 1. Creating independent browser contexts for Mia and Leo...');
    const contextMia = await browser.newContext();
    const contextLeo = await browser.newContext();

    const pageMia = await contextMia.newPage();
    const pageLeo = await contextLeo.newPage();

    // Register User 1: Mia
    console.log('[E2E] 2. Registering User 1: Mia...');
    await pageMia.goto('/register');
    await pageMia.waitForSelector('form');
    await pageMia.fill('input[placeholder*="Mia"]', miaName);
    await pageMia.fill('input[type="email"]', miaEmail);
    await pageMia.fill('input[type="password"]', password);
    await pageMia.click('button[type="submit"]');

    // Wait for Mia's dashboard
    await pageMia.waitForURL('/dashboard');
    await pageMia.waitForSelector('text=All 13 Multiplayer Games');
    const miaPublicIdBtn = pageMia.locator('button:has-text("TOGETHER#")');
    await expect(miaPublicIdBtn).toBeVisible();
    const miaPublicId = (await miaPublicIdBtn.innerText()).trim();
    console.log(`[E2E] Mia registered successfully. Public ID: ${miaPublicId}`);
    await pageMia.screenshot({ path: path.join(screenshotsDir, '01_mia_dashboard.png') });

    // Register User 2: Leo
    console.log('[E2E] 3. Registering User 2: Leo...');
    await pageLeo.goto('/register');
    await pageLeo.waitForSelector('form');
    await pageLeo.fill('input[placeholder*="Mia"]', leoName);
    await pageLeo.fill('input[type="email"]', leoEmail);
    await pageLeo.fill('input[type="password"]', password);
    await pageLeo.click('button[type="submit"]');

    // Wait for Leo's dashboard
    await pageLeo.waitForURL('/dashboard');
    await pageLeo.waitForSelector('text=All 13 Multiplayer Games');
    const leoPublicIdBtn = pageLeo.locator('button:has-text("TOGETHER#")');
    await expect(leoPublicIdBtn).toBeVisible();
    const leoPublicId = (await leoPublicIdBtn.innerText()).trim();
    console.log(`[E2E] Leo registered successfully. Public ID: ${leoPublicId}`);
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '02_leo_dashboard.png') });

    // --- STEP B: Establish Friendship ---
    console.log('\n[E2E] 4. Establishing Friendship: Mia searches for Leo and sends friend request...');
    await pageMia.goto('/friends');
    await pageMia.waitForSelector('input[placeholder*="Search by"]');

    // Mia searches for Leo using Leo's Public ID
    await pageMia.fill('input[placeholder*="Search by"]', leoPublicId);
    await pageMia.waitForSelector(`text=${leoPublicId}`);
    await pageMia.screenshot({ path: path.join(screenshotsDir, '03_mia_search_leo.png') });

    // Mia clicks "Add Friend"
    await pageMia.click('button:has-text("Add Friend")');
    await expect(pageMia.locator('text=Friend request sent')).toBeVisible();
    console.log('[E2E] Mia sent friend request to Leo.');
    await pageMia.screenshot({ path: path.join(screenshotsDir, '04_mia_request_sent.png') });

    // Leo checks Dashboard / Friends
    console.log('[E2E] 5. Leo receives incoming friend request in real-time...');
    await pageLeo.goto('/friends');
    await pageLeo.waitForSelector(`text=${miaPublicId}`);
    console.log(`[E2E] Leo sees incoming friend request from ${miaPublicId}.`);
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '05_leo_received_request.png') });

    // Leo accepts friend request
    await pageLeo.click('button:has-text("Accept")');
    console.log('[E2E] Leo clicked Accept.');

    // Verify both appear in each other's friends lists
    await expect(pageLeo.locator(`text=${miaName}`)).toBeVisible();
    console.log('[E2E] Leo sees Mia in his friends list.');
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '06_leo_friends_list.png') });

    await pageMia.reload();
    await expect(pageMia.locator(`text=${leoName}`)).toBeVisible();
    console.log('[E2E] Mia sees Leo in her friends list.');
    await pageMia.screenshot({ path: path.join(screenshotsDir, '07_mia_friends_list.png') });

    // --- STEP C: Create and Join a Private 1v1 Room ---
    console.log('\n[E2E] 6. Mia creates a private 1v1 Guess the Number game room...');
    await pageMia.goto('/dashboard');
    await pageMia.click('button:has-text("Create 1v1 Room")');
    await pageMia.waitForSelector('select');

    // Select Guess the Number
    await pageMia.selectOption('select', 'guess_the_number');
    await pageMia.click('button:has-text("Start Private Room")');

    // Wait for room page
    await pageMia.waitForURL(/\/room\/COZY-/);
    const roomUrl = pageMia.url();
    const roomCode = roomUrl.split('/').pop()!;
    console.log(`[E2E] Private Room created with code: ${roomCode}`);
    await expect(pageMia.locator('text=Waiting for Your Person')).toBeVisible();
    await pageMia.screenshot({ path: path.join(screenshotsDir, '08_mia_waiting_room.png') });

    // Leo joins using the secret room code
    console.log(`[E2E] 7. Leo joins room ${roomCode} with invitation code...`);
    await pageLeo.goto('/dashboard');
    await pageLeo.click('button:has-text("Join With Code")');
    await pageLeo.waitForSelector('input[placeholder*="COZY-"]');
    await pageLeo.fill('input[placeholder*="COZY-"]', roomCode);
    await pageLeo.click('button:has-text("Join Game")');

    await pageLeo.waitForURL(`/room/${roomCode}`);
    console.log('[E2E] Leo successfully entered room.');

    // Verify both users are in the live room arena
    await expect(pageLeo.getByTestId('min-bound')).toBeVisible({ timeout: 15000 });
    await expect(pageMia.getByTestId('min-bound')).toBeVisible({ timeout: 15000 });
    console.log('[E2E] Both players are now connected to the live 1v1 Game Arena!');
    await pageMia.screenshot({ path: path.join(screenshotsDir, '09_arena_mia_view.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '10_arena_leo_view.png') });

    // --- STEP D: Real-Time Communication: Chat and Floating Emoji Reactions ---
    console.log('\n[E2E] 8. Testing Real-Time in-room Chat and Emoji Reactions...');
    // Mia opens chat drawer and sends a message
    await pageMia.click('button[title="Toggle Chat"]');
    const miaChatInput = pageMia.locator('input[placeholder*="Type a sweet message"]');
    await miaChatInput.waitFor({ state: 'visible' });
    await miaChatInput.fill('Hello Leo! Good luck ♡');
    await miaChatInput.press('Enter');

    // Leo opens chat and verifies Mia's message
    await pageLeo.click('button[title="Toggle Chat"]');
    await expect(pageLeo.locator('text=Hello Leo! Good luck ♡')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Chat message synchronized across browsers in real time without refreshing!');
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '11_realtime_chat_leo.png') });

    // Leo sends floating reaction
    await pageLeo.click('button[title="Send 💖"]');
    console.log('[E2E] Leo sent floating heart reaction.');
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '12_floating_reaction_sent.png') });

    // Close chat drawers
    await pageMia.click('button[title="Toggle Chat"]');
    await pageLeo.click('button[title="Toggle Chat"]');

    // --- STEP E: Play Guess the Number to Genuine Completion ---
    console.log('\n[E2E] 9. Playing Guess the Number through browser UI to genuine victory...');
    let isGameOver = false;
    let roundCount = 0;

    while (!isGameOver && roundCount < 15) {
      roundCount++;

      // Check if victory modal is visible on either page
      if (await pageMia.locator('text=Return to Lobby').isVisible() || await pageLeo.locator('text=Return to Lobby').isVisible()) {
        isGameOver = true;
        break;
      }

      // Identify active player (whose turn it is)
      let isMiaTurn = await pageMia.locator('text=Your Turn to Guess!').isVisible();
      let isLeoTurn = await pageLeo.locator('text=Your Turn to Guess!').isVisible();

      if (!isMiaTurn && !isLeoTurn) {
        await pageMia.waitForTimeout(800);
        isMiaTurn = await pageMia.locator('text=Your Turn to Guess!').isVisible();
        isLeoTurn = await pageLeo.locator('text=Your Turn to Guess!').isVisible();
      }

      const activePage = isMiaTurn ? pageMia : pageLeo;
      const waitingPage = isMiaTurn ? pageLeo : pageMia;
      const activeName = isMiaTurn ? miaName : leoName;
      const waitingName = isMiaTurn ? leoName : miaName;

      // Read current narrowed bounds from active page
      const minText = await activePage.getByTestId('min-bound').innerText();
      const maxText = await activePage.getByTestId('max-bound').innerText();
      const min = parseInt(minText.trim(), 10);
      const max = parseInt(maxText.trim(), 10);

      // Binary search guess
      const guess = Math.floor((min + max) / 2);
      console.log(`[E2E] Round ${roundCount}: ${activeName}'s Turn -> Submitting Guess: ${guess} (Current Bounds: [${min}, ${max}])...`);

      // Fill guess and submit
      const guessInput = activePage.getByTestId('guess-input');
      await guessInput.fill(guess.toString());
      await activePage.getByTestId('guess-submit').click();

      // Verify that after submission, turn alternates or game ends in real-time
      await activePage.waitForTimeout(1000);

      if (await pageMia.locator('text=Return to Lobby').isVisible() || await pageLeo.locator('text=Return to Lobby').isVisible()) {
        isGameOver = true;
        console.log(`[E2E] 🎉 Exact secret number matched! Game completed in ${roundCount} rounds!`);
        break;
      }

      // Verify turn alternation on waiting page
      await expect(waitingPage.locator('text=Your Turn to Guess!')).toBeVisible({ timeout: 5000 });
      console.log(`[E2E] Turn successfully alternated to ${waitingName}.`);
    }

    // Verify Victory / Game Over Modal on both browser windows
    await expect(pageMia.locator('text=Return to Lobby')).toBeVisible({ timeout: 10000 });
    await expect(pageLeo.locator('text=Return to Lobby')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Victory celebration modal verified on both players\' browser screens simultaneously!');
    await pageMia.screenshot({ path: path.join(screenshotsDir, '13_game_over_mia.png') });
    await pageLeo.screenshot({ path: path.join(screenshotsDir, '14_game_over_leo.png') });

    // --- STEP F: Room Security — Reject Unauthorized 3rd Player ---
    console.log('\n[E2E] 10. Testing Security: Stranger tries to join full private room...');
    const contextStranger = await browser.newContext();
    const pageStranger = await contextStranger.newPage();

    // Register Stranger
    const strangerTimestamp = Date.now() + 50;
    await pageStranger.goto('/register');
    await pageStranger.fill('input[placeholder*="Mia"]', 'Stranger');
    await pageStranger.fill('input[type="email"]', `stranger_${strangerTimestamp}@test.com`);
    await pageStranger.fill('input[type="password"]', password);
    await pageStranger.click('button[type="submit"]');
    await pageStranger.waitForURL('/dashboard');

    // Stranger attempts to enter Mia & Leo's private room
    await pageStranger.goto(`/room/${roomCode}`);
    await expect(pageStranger.locator('text=Access Restricted')).toBeVisible({ timeout: 10000 });
    console.log('[E2E] Security confirmed: 3rd player / unauthorized stranger is rejected with Access Restricted!');
    await pageStranger.screenshot({ path: path.join(screenshotsDir, '15_stranger_rejected.png') });

    // Cleanup contexts
    await contextMia.close();
    await contextLeo.close();
    await contextStranger.close();

    console.log('\n[E2E] 🎉 Two-User Real-time Multiplayer Browser Test Completed Successfully!\n');
  });
});
