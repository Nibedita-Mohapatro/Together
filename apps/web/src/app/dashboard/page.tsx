'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useGetMeQuery,
  useGetFriendsQuery,
  useGetCoupleStatusQuery,
  useGetMyActiveRoomsQuery,
  useGetPendingRequestsQuery,
  useAcceptFriendRequestMutation,
  useDeclineFriendRequestMutation,
  useCreateRoomMutation,
  useJoinRoomMutation,
} from '@/store/apiSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout } from '@/store/authSlice';
import { GAME_CATALOG, GameType } from '@together/shared';
import {
  Heart,
  Plus,
  KeyRound,
  Users,
  LogOut,
  Copy,
  Check,
  Gamepad2,
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: meData, isLoading: meLoading } = useGetMeQuery();
  const { data: friendsData, refetch: refetchFriends } = useGetFriendsQuery(undefined, { pollingInterval: 3000 });
  const { data: coupleData } = useGetCoupleStatusQuery();
  const { data: activeRoomsData, refetch: refetchRooms } = useGetMyActiveRoomsQuery(undefined, { pollingInterval: 3000 });
  const { data: requestsData } = useGetPendingRequestsQuery(undefined, { pollingInterval: 2000 });

  const [acceptRequest] = useAcceptFriendRequestMutation();
  const [declineRequest] = useDeclineFriendRequestMutation();
  const [createRoom, { isLoading: isCreating }] = useCreateRoomMutation();
  const [joinRoom, { isLoading: isJoining }] = useJoinRoomMutation();

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGameType, setSelectedGameType] = useState<GameType>('ludo');
  const [copiedPublicId, setCopiedPublicId] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!meLoading && !meData && typeof window !== 'undefined' && !localStorage.getItem('together_token')) {
      router.push('/login');
    }
  }, [meData, meLoading, router]);

  const handleCopyPublicId = () => {
    if (meData?.publicId) {
      navigator.clipboard?.writeText(meData.publicId);
      setCopiedPublicId(true);
      setTimeout(() => setCopiedPublicId(false), 2000);
    }
  };

  const handleCreateRoom = async () => {
    setErrorMessage('');
    try {
      const res = await createRoom({ gameType: selectedGameType }).unwrap();
      router.push(`/room/${res.code}`);
    } catch (err: any) {
      setErrorMessage(err?.data?.error?.message || err?.data?.message || 'Failed to create room');
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      const res = await joinRoom({ code: joinCodeInput.trim().toUpperCase() }).unwrap();
      router.push(`/room/${res.room.code}`);
    } catch (err: any) {
      setErrorMessage(err?.data?.error?.message || err?.data?.message || 'Could not join room');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  if (meLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cozy-bg">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-cozy-rose border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-cozy-dark">Loading your cozy space...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cozy-bg flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-cozy-rose/20 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender flex items-center justify-center text-white shadow-sm">
              <Heart className="w-4 h-4 fill-white" />
            </div>
            <span className="font-display font-bold text-2xl text-cozy-dark">
              Together <span className="text-cozy-rose">♡</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-cozy-dark-muted">
            <Link href="/dashboard" className="text-cozy-dark font-bold">
              Lobby
            </Link>
            <Link href="/friends" className="hover:text-cozy-dark transition-colors flex items-center gap-1.5 relative">
              <Users className="w-3.5 h-3.5" />
              <span>Friends</span>
              {requestsData?.received && requestsData.received.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-black animate-bounce">
                  {requestsData.received.length}
                </span>
              )}
            </Link>
            <Link href="/couple" className="hover:text-cozy-dark transition-colors flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-cozy-rose" /> Couple Mode
            </Link>
            <Link href="/profile" className="hover:text-cozy-dark transition-colors">
              Profile
            </Link>
          </nav>

          {/* User Info & Logout */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyPublicId}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cozy-cream border border-cozy-cream-dark text-xs font-mono font-bold text-cozy-dark hover:bg-cozy-rose-light/40 transition-colors"
              title="Click to copy your unique ID"
            >
              <span>{meData?.publicId || 'TOGETHER#USER'}</span>
              {copiedPublicId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-cozy-dark-muted" />}
            </button>

            <Link href="/profile" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-sm shadow-xs overflow-hidden">
                {meData?.profile?.avatarUrl ? (
                  <img src={meData.profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  meData?.profile?.displayName?.[0] || 'U'
                )}
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl text-cozy-dark-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-8 space-y-8">
        
        {/* Incoming Friend Requests Alert Banner */}
        {requestsData?.received && requestsData.received.length > 0 && (
          <div className="bg-gradient-to-r from-rose-100 via-rose-50 to-cozy-cream border-2 border-cozy-rose rounded-3xl p-5 shadow-cozy space-y-3 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl animate-bounce">💌</span>
                <div>
                  <h3 className="font-display font-bold text-base text-cozy-dark">
                    Incoming Friend Request ({requestsData.received.length})
                  </h3>
                  <p className="text-xs text-cozy-dark-muted">
                    Someone wants to connect with you and play games together!
                  </p>
                </div>
              </div>
              <Link href="/friends" className="text-xs font-bold text-cozy-rose-dark hover:underline">
                View in Friends →
              </Link>
            </div>

            <div className="space-y-2 pt-1">
              {requestsData.received.map((req: any) => (
                <div
                  key={req.requestId}
                  className="p-3.5 bg-white rounded-2xl border border-cozy-rose/30 flex items-center justify-between shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-xs">
                      {req.displayName?.[0] || 'U'}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-cozy-dark block">{req.displayName}</span>
                      <span className="text-[10px] text-cozy-dark-muted font-mono">{req.publicId}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await acceptRequest(req.requestId);
                        refetchFriends();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center gap-1 shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => declineRequest(req.requestId)}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Welcome & Quick Room Creation */}
        <div className="bg-gradient-to-tr from-cozy-rose via-cozy-lavender to-cozy-cream-dark rounded-4xl p-6 sm:p-10 text-white shadow-cozy flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" /> 100% Private 1v1 World
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl">
              Hello, {meData?.profile?.displayName || 'Friend'} ♡
            </h1>
            <p className="text-white/90 text-sm max-w-lg">
              Start a private game session with your special person or enter a friend&apos;s secret room code.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3.5 rounded-2xl bg-white text-cozy-dark font-semibold text-sm shadow-cozy hover:bg-cozy-cream transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-cozy-rose" /> Create 1v1 Room
            </button>

            <button
              type="button"
              onClick={() => setShowJoinModal(true)}
              className="px-6 py-3.5 rounded-2xl bg-black/20 hover:bg-black/30 backdrop-blur-md text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" /> Join With Code
            </button>
          </div>
        </div>

        {/* Optional Couple Connection Banner */}
        {coupleData && (
          <div className="bg-white rounded-3xl p-5 border border-cozy-rose/30 shadow-cozy-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shadow-xs">
                <Heart className="w-6 h-6 fill-rose-500" />
              </div>
              <div>
                <span className="text-xs font-bold text-cozy-dark block">
                  Together with {coupleData.partnerName} ♡
                </span>
                <span className="text-xs text-rose-600 font-semibold">
                  Day {coupleData.daysTogether} together • Anniversary:{' '}
                  {new Date(coupleData.anniversaryDate || coupleData.activatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <Link
              href="/couple"
              className="px-4 py-2 rounded-xl bg-cozy-cream hover:bg-cozy-rose-light/40 text-xs font-bold text-cozy-dark transition-colors"
            >
              View Memories & Settings
            </Link>
          </div>
        )}

        {/* Active Rooms Grid (if any) */}
        {activeRoomsData && activeRoomsData.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg text-cozy-dark">Your Active Rooms</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeRoomsData.map((room: any) => (
                <div
                  key={room.id}
                  className="bg-white p-5 rounded-3xl border border-cozy-rose/20 shadow-cozy-sm flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-cozy-rose-dark uppercase tracking-wider block">
                      {room.gameType.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-base font-bold text-cozy-dark">Code: {room.code}</span>
                    <span className="text-[11px] text-cozy-dark-muted block">Status: {room.status}</span>
                  </div>
                  <Link
                    href={`/room/${room.code}`}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white text-xs font-bold shadow-xs flex items-center gap-1"
                  >
                    Resume &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accepted Friends Strip */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-cozy-dark flex items-center gap-2">
              <Users className="w-5 h-5 text-cozy-lavender-dark" />
              <span>Your Friends</span>
            </h3>
            <Link href="/friends" className="text-xs font-bold text-cozy-rose-dark hover:underline">
              Manage & Add Friends &rarr;
            </Link>
          </div>

          {friendsData && friendsData.length > 0 ? (
            <div className="flex items-center gap-4 overflow-x-auto pb-2">
              {friendsData.map((f: any) => (
                <div
                  key={f.friendshipId}
                  className="bg-white px-4 py-3 rounded-2xl border border-cozy-rose/20 shadow-cozy-sm flex items-center gap-3 shrink-0"
                >
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-cozy-lavender text-white flex items-center justify-center font-bold text-sm">
                      {f.avatarUrl ? <img src={f.avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" /> : f.displayName[0]}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        f.isOnline ? 'bg-emerald-500' : 'bg-gray-300'
                      }`}
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-cozy-dark block">{f.displayName}</span>
                    <span className="text-[10px] text-cozy-dark-muted font-mono">{f.publicId}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-white rounded-3xl border border-dashed border-cozy-rose/40 text-center space-y-2">
              <p className="text-xs text-cozy-dark-muted">
                You haven&apos;t added any friends yet. Search other users by their unique ID to connect!
              </p>
              <Link
                href="/friends"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-cozy-cream text-xs font-bold text-cozy-dark hover:bg-cozy-rose-light/50"
              >
                Search & Add Friends
              </Link>
            </div>
          )}
        </div>

        {/* 13 Games Catalog */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-xl text-cozy-dark flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-cozy-rose" />
              <span>All 13 Multiplayer Games</span>
            </h3>
            <span className="text-xs text-cozy-dark-muted">Strictly 1v1 • Verified Server Logic</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {GAME_CATALOG.map((game) => (
              <div
                key={game.id}
                className="bg-white rounded-3xl p-6 border border-cozy-rose/20 shadow-cozy-sm hover:shadow-cozy transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ backgroundColor: `${game.accentColor}25`, color: '#352D35' }}
                    >
                      {game.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-cozy-dark-muted flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> ~{game.estimatedMinutes}m
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-xl text-cozy-dark group-hover:text-cozy-rose-dark transition-colors">
                      {game.title}
                    </h4>
                    <p className="text-xs text-cozy-rose-dark font-medium mt-0.5">{game.tagline}</p>
                  </div>

                  <p className="text-xs text-cozy-dark-muted leading-relaxed line-clamp-2">
                    {game.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-cozy-dark-muted font-medium capitalize">
                    {game.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGameType(game.id);
                      setShowCreateModal(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-cozy-cream hover:bg-gradient-to-r hover:from-cozy-rose hover:to-cozy-lavender hover:text-white text-xs font-bold text-cozy-dark transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>Play 1v1</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-4xl p-6 sm:p-8 space-y-5 shadow-cozy-lg border border-cozy-rose/30">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-cozy-dark">Create 1v1 Private Room</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-cozy-dark-muted hover:text-cozy-dark font-bold"
              >
                ✕
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-cozy-dark">Choose Game:</label>
              <select
                value={selectedGameType}
                onChange={(e) => setSelectedGameType(e.target.value as GameType)}
                className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 text-sm font-semibold text-cozy-dark bg-white focus:outline-none"
              >
                {GAME_CATALOG.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title} ({g.tagline})
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-cozy-dark-muted leading-relaxed">
              🔒 Generates a secure, hard-to-guess invitation code. Only your accepted friends can enter. A 3rd player is strictly blocked.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-cozy-dark"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateRoom}
                disabled={isCreating}
                className="flex-2 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white text-xs font-bold shadow-cozy disabled:opacity-50"
              >
                {isCreating ? 'Generating Room...' : 'Start Private Room'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Room Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleJoinRoom}
            className="w-full max-w-md bg-white rounded-4xl p-6 sm:p-8 space-y-5 shadow-cozy-lg border border-cozy-rose/30"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-cozy-dark">Join Game Room</h3>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                className="text-xs text-cozy-dark-muted hover:text-cozy-dark font-bold"
              >
                ✕
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-cozy-dark">Enter 8-Character Invitation Code:</label>
              <input
                type="text"
                required
                placeholder="e.g. COZY-8924"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 text-base font-mono font-bold text-cozy-dark uppercase focus:outline-none focus:ring-2 focus:ring-cozy-rose/50"
              />
            </div>

            <p className="text-xs text-cozy-dark-muted leading-relaxed">
              Note: You must be accepted friends with the room host to join their private 1v1 room.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                className="flex-1 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-cozy-dark"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isJoining || !joinCodeInput.trim()}
                className="flex-2 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white text-xs font-bold shadow-cozy disabled:opacity-50"
              >
                {isJoining ? 'Verifying...' : 'Join Game'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
