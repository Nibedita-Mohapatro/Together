/**
 * Together ♡ — End-to-End Live Platform Verification
 * Tests registration, login, profile, user search, friendships, couple connection,
 * private 1v1 room creation, friendship authorization enforcement, game actions, and chat.
 */

const API_BASE = 'http://localhost:4000/api/v1';

async function req(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

async function runLiveVerification() {
  console.log('--- 1. Health Checks ---');
  const health = await req('/health');
  console.log('Health:', health.status, health.data);
  if (!health.ok) throw new Error('Health check failed');

  const dbHealth = await req('/health/db');
  console.log('DB Health:', dbHealth.status, dbHealth.data);
  if (!dbHealth.ok) throw new Error('DB health check failed');

  console.log('\n--- 2. Register Player 1 (Mia) ---');
  const timestamp = Date.now();
  const miaEmail = `mia_${timestamp}@together.love`;
  const miaReg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: miaEmail,
      username: `mia_${timestamp}`,
      displayName: 'Mia Rose',
      password: 'Password123!',
    }),
  });
  console.log('Mia registered:', miaReg.status, miaReg.data?.user?.publicId);
  if (!miaReg.ok) throw new Error('Mia registration failed');
  const miaToken = miaReg.data.token;
  const miaPublicId = miaReg.data.user.publicId;
  const miaId = miaReg.data.user.id;

  console.log('\n--- 3. Register Player 2 (Leo) ---');
  const leoEmail = `leo_${timestamp}@together.love`;
  const leoReg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: leoEmail,
      username: `leo_${timestamp}`,
      displayName: 'Leo Cloud',
      password: 'Password123!',
    }),
  });
  console.log('Leo registered:', leoReg.status, leoReg.data?.user?.publicId);
  if (!leoReg.ok) throw new Error('Leo registration failed');
  const leoToken = leoReg.data.token;
  const leoPublicId = leoReg.data.user.publicId;
  const leoId = leoReg.data.user.id;

  console.log('\n--- 4. Search User by Public ID ---');
  const searchRes = await req(`/users/search?q=${encodeURIComponent(leoPublicId)}`, {
    headers: { Authorization: `Bearer ${miaToken}` },
  });
  console.log('Search status:', searchRes.status, 'Search data:', JSON.stringify(searchRes.data));
  if (!searchRes.ok || !Array.isArray(searchRes.data) || searchRes.data.length === 0) {
    throw new Error('User search failed');
  }

  console.log('\n--- 5. Send Friend Request (Mia -> Leo) ---');
  const friendReq = await req('/friends/request', {
    method: 'POST',
    headers: { Authorization: `Bearer ${miaToken}` },
    body: JSON.stringify({ receiverId: leoId }),
  });
  console.log('Friend request response:', friendReq.status, friendReq.data);
  if (!friendReq.ok || !friendReq.data?.friendshipId) throw new Error('Friend request failed');
  const friendshipId = friendReq.data.friendshipId;

  console.log('\n--- 6. Accept Friend Request (Leo accepts Mia) ---');
  const acceptReq = await req(`/friends/accept/${friendshipId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${leoToken}` },
  });
  console.log('Friend request accepted:', acceptReq.status, acceptReq.data);
  if (!acceptReq.ok || !acceptReq.data?.success) throw new Error('Accepting friend request failed');

  console.log('\n--- 7. Verify Mutual Friends List ---');
  const miaFriends = await req('/friends', {
    headers: { Authorization: `Bearer ${miaToken}` },
  });
  console.log('Mia has', miaFriends.data?.length, 'friends. First friend is:', miaFriends.data?.[0]?.displayName);
  if (!miaFriends.ok || miaFriends.data?.length === 0) throw new Error('Friends list query failed');

  console.log('\n--- 8. Activate Couple Connection (Mia activates with Leo) ---');
  const coupleReq = await req('/friends/couple/activate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${miaToken}` },
    body: JSON.stringify({
      partnerId: leoId,
      anniversaryDate: new Date('2024-02-14').toISOString(),
    }),
  });
  console.log('Couple connection response:', coupleReq.status, 'Status:', coupleReq.data?.status);
  if (!coupleReq.ok || coupleReq.data?.status !== 'ACTIVE') throw new Error('Couple connection failed');

  console.log('\n--- 9. Create 1v1 Private Game Room (Ludo) ---');
  const roomCreate = await req('/rooms', {
    method: 'POST',
    headers: { Authorization: `Bearer ${miaToken}` },
    body: JSON.stringify({
      gameType: 'ludo',
    }),
  });
  console.log('Room created with code:', roomCreate.data?.code, 'Status:', roomCreate.data?.status);
  if (!roomCreate.ok || !roomCreate.data?.code) throw new Error('Room creation failed');
  const roomCode = roomCreate.data.code;

  console.log('\n--- 10. Join Room (Leo joins Mia) ---');
  const roomJoin = await req('/rooms/join', {
    method: 'POST',
    headers: { Authorization: `Bearer ${leoToken}` },
    body: JSON.stringify({ code: roomCode }),
  });
  console.log('Leo joined room:', roomJoin.status, 'New status:', roomJoin.data?.room?.status);
  if (!roomJoin.ok || roomJoin.data?.room?.status !== 'ACTIVE') throw new Error('Room join failed');

  console.log('\n--- 11. Strict 1v1 Capacity Check: Reject 3rd Player ---');
  const strangerTimestamp = Date.now() + 10;
  const strangerReg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: `stranger_${strangerTimestamp}@together.love`,
      username: `stranger_${strangerTimestamp}`,
      displayName: 'Unauthorized Stranger',
      password: 'Password123!',
    }),
  });
  const strangerToken = strangerReg.data.token;
  const rejectJoin = await req('/rooms/join', {
    method: 'POST',
    headers: { Authorization: `Bearer ${strangerToken}` },
    body: JSON.stringify({ code: roomCode }),
  });
  console.log('Stranger join rejected as expected:', rejectJoin.status, rejectJoin.data?.error?.message || rejectJoin.data?.message);
  if (rejectJoin.ok) throw new Error('Security flaw: 3rd player was not rejected!');

  console.log('\n--- 12. Authoritative Game Action (Roll Dice) ---');
  const diceRoll = await req(`/rooms/${roomCode}/action`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${miaToken}` },
    body: JSON.stringify({
      actionType: 'ROLL_DICE',
      payload: {},
    }),
  });
  console.log('Dice roll applied:', diceRoll.status, 'Response:', JSON.stringify(diceRoll.data));
  if (!diceRoll.ok || typeof diceRoll.data?.newState?.currentDice !== 'number') {
    throw new Error('Authoritative action failed');
  }

  console.log('\n--- 13. Direct & Room Chat Messages ---');
  const convo = await req(`/chat/direct/${leoId}`, {
    headers: { Authorization: `Bearer ${miaToken}` },
  });
  console.log('Conversation ready:', convo.status, 'ID:', convo.data?.id);

  const sendMsg = await req(`/chat/${convo.data.id}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${miaToken}` },
    body: JSON.stringify({
      text: 'Can you believe how cozy this is? ♡',
    }),
  });
  console.log('Message delivered:', sendMsg.status, 'Text:', sendMsg.data?.text);
  if (!sendMsg.ok || !sendMsg.data?.text) throw new Error('Chat message failed');

  console.log('\n======================================================');
  console.log('🎉 ALL TOGETHER ♡ E2E LIVE PLATFORM CHECKS PASSED 100%!');
  console.log('======================================================\n');
}

runLiveVerification().catch((err) => {
  console.error('❌ E2E VERIFICATION ERROR:', err);
  process.exit(1);
});
