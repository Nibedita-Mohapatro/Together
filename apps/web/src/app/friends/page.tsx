'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  useGetFriendsQuery,
  useGetPendingRequestsQuery,
  useSearchUsersQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useDeclineFriendRequestMutation,
  useRemoveFriendMutation,
  useBlockUserMutation,
  useActivateCoupleMutation,
  useCreateRoomMutation,
} from '@/store/apiSlice';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  UserPlus,
  Check,
  X,
  Heart,
  Gamepad2,
  Trash2,
  ShieldAlert,
  Users,
} from 'lucide-react';

export default function FriendsPage() {
  const router = useRouter();
  const { data: friendsData, refetch: refetchFriends } = useGetFriendsQuery();
  const { data: requestsData, refetch: refetchRequests } = useGetPendingRequestsQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const { data: searchResults, isFetching: isSearching } = useSearchUsersQuery(searchQuery, {
    skip: searchQuery.trim().length < 2,
  });

  const [sendFriendRequest, { isLoading: isSending }] = useSendFriendRequestMutation();
  const [acceptRequest] = useAcceptFriendRequestMutation();
  const [declineRequest] = useDeclineFriendRequestMutation();
  const [removeFriend] = useRemoveFriendMutation();
  const [blockUser] = useBlockUserMutation();
  const [activateCouple] = useActivateCoupleMutation();
  const [createRoom] = useCreateRoomMutation();

  const [messageNotice, setMessageNotice] = useState('');

  const handleSendRequest = async (receiverId: string) => {
    try {
      await sendFriendRequest({ receiverId }).unwrap();
      setMessageNotice('Friend request sent!');
      refetchRequests();
      setTimeout(() => setMessageNotice(''), 3000);
    } catch (err: any) {
      alert(err?.data?.error?.message || err?.data?.message || 'Could not send request');
    }
  };

  const handleAccept = async (id: string) => {
    await acceptRequest(id);
    refetchFriends();
    refetchRequests();
  };

  const handleDecline = async (id: string) => {
    await declineRequest(id);
    refetchRequests();
  };

  const handleRemove = async (friendshipId: string) => {
    if (confirm('Remove this friend?')) {
      await removeFriend(friendshipId);
      refetchFriends();
    }
  };

  const handleBlock = async (targetUserId: string) => {
    if (confirm('Are you sure you want to block this user?')) {
      await blockUser({ targetUserId });
      refetchFriends();
    }
  };

  const handleInviteToGame = async () => {
    try {
      const res = await createRoom({ gameType: 'ludo' }).unwrap();
      router.push(`/room/${res.code}`);
    } catch (err: any) {
      alert('Could not create game room');
    }
  };

  const handleStartCouple = async (partnerId: string) => {
    if (confirm('Activate mutual Couple Connection with this friend?')) {
      try {
        await activateCouple({ partnerId }).unwrap();
        router.push('/couple');
      } catch (err: any) {
        alert(err?.data?.error?.message || err?.data?.message || 'Could not activate couple connection');
      }
    }
  };

  return (
    <div className="min-h-screen bg-cozy-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-cozy-rose/20 py-4 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-bold text-cozy-dark hover:text-cozy-rose transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="font-display font-bold text-xl text-cozy-dark flex items-center gap-2">
            <Users className="w-5 h-5 text-cozy-lavender-dark" /> Friends & Connections
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-4 sm:p-8 space-y-8">
        {messageNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl text-center">
            {messageNotice}
          </div>
        )}

        {/* Search Users by Public ID or Name */}
        <div className="bg-white rounded-3xl p-6 border border-cozy-rose/25 shadow-cozy space-y-4">
          <h2 className="font-display font-bold text-lg text-cozy-dark flex items-center gap-2">
            <Search className="w-4 h-4 text-cozy-rose" /> Search Users by Unique ID or Name
          </h2>

          <div className="relative">
            <input
              type="text"
              placeholder="Enter public ID (e.g. TOGETHER#4819) or display name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-10 rounded-2xl border border-cozy-rose/30 text-sm text-cozy-dark bg-white focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 uppercase"
            />
            <Search className="w-4 h-4 text-cozy-dark-muted absolute left-3.5 top-3.5" />
          </div>

          {/* Search Results */}
          {searchQuery.trim().length >= 2 && (
            <div className="space-y-2 pt-2">
              {isSearching ? (
                <div className="text-xs text-cozy-dark-muted">Searching...</div>
              ) : searchResults && searchResults.length > 0 ? (
                searchResults.map((u: any) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-2xl bg-cozy-cream/60 border border-cozy-cream-dark flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-xs">
                        {u.profile?.displayName?.[0] || 'U'}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-cozy-dark block">{u.profile?.displayName}</span>
                        <span className="text-[10px] text-cozy-dark-muted font-mono">{u.publicId}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSendRequest(u.id)}
                      disabled={isSending}
                      className="px-3.5 py-1.5 rounded-xl bg-cozy-dark text-white text-xs font-bold hover:bg-cozy-rose transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> Add Friend
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-xs text-cozy-dark-muted py-2">No user found matching &ldquo;{searchQuery}&rdquo;</div>
              )}
            </div>
          )}
        </div>

        {/* Incoming Friend Requests */}
        {requestsData?.received && requestsData.received.length > 0 && (
          <div className="bg-white rounded-3xl p-6 border border-cozy-rose/25 shadow-cozy space-y-4">
            <h2 className="font-display font-bold text-lg text-cozy-dark">
              Friend Requests ({requestsData.received.length})
            </h2>
            <div className="space-y-2">
              {requestsData.received.map((req: any) => (
                <div
                  key={req.requestId}
                  className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-sm">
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
                      onClick={() => handleAccept(req.requestId)}
                      className="p-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                      title="Accept"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecline(req.requestId)}
                      className="p-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                      title="Decline"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accepted Friends List */}
        <div className="bg-white rounded-3xl p-6 border border-cozy-rose/25 shadow-cozy space-y-4">
          <h2 className="font-display font-bold text-lg text-cozy-dark">
            Your Friends ({friendsData?.length || 0})
          </h2>

          {friendsData && friendsData.length > 0 ? (
            <div className="space-y-3">
              {friendsData.map((friend: any) => (
                <div
                  key={friend.friendshipId}
                  className="p-4 rounded-2xl bg-cozy-bg border border-cozy-rose/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full bg-cozy-lavender text-white flex items-center justify-center font-bold text-base shadow-xs overflow-hidden">
                        {friend.avatarUrl ? (
                          <img src={friend.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          friend.displayName[0]
                        )}
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          friend.isOnline ? 'bg-emerald-500' : 'bg-gray-300'
                        }`}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-cozy-dark">{friend.displayName}</span>
                        {friend.isCouple && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                            Couple ♡
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-cozy-dark-muted font-mono">{friend.publicId}</span>
                      {friend.statusMessage && (
                        <p className="text-[11px] text-cozy-dark-muted mt-0.5">{friend.statusMessage}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleInviteToGame}
                      className="px-3.5 py-2 rounded-xl bg-cozy-cream hover:bg-cozy-rose-light/50 text-xs font-bold text-cozy-dark transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 text-cozy-rose" />
                      <span>Play 1v1</span>
                    </button>

                    {!friend.isCouple && (
                      <button
                        type="button"
                        onClick={() => handleStartCouple(friend.friendId)}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 transition-colors flex items-center gap-1.5"
                        title="Activate Couple Connection"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                        <span>Couple</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemove(friend.friendshipId)}
                      className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove Friend"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBlock(friend.friendId)}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                      title="Block User"
                    >
                      <ShieldAlert className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-cozy-dark-muted py-4 text-center">
              No friends connected yet. Search by unique ID above to invite your partner or best friend!
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
