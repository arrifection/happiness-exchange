import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import LevelProgressBar from '../components/LevelProgressBar.jsx'
import { RatingStars } from '../components/reputation.jsx'
import TrustBadge from '../components/TrustBadge.jsx'
import TrustLevelLadder from '../components/TrustLevelLadder.jsx'
import {
  Button,
  EmptyState,
  ErrorState,
  InlineLoadingNotice,
  RequestCardSkeletonList,
  StatusBadge,
  Surface,
} from '../components/ui.jsx'
import { asArray } from '../lib/api.js'
import { canDeletePreviousListing, selectPreviousListings } from '../lib/previousListings.js'

const MY_LISTINGS_HASH = 'my-listings'
export const MY_LISTINGS_PATH = `/dashboard#${MY_LISTINGS_HASH}`

function StatTile({ label, value, highlight, to, onClick }) {
  const navigate = useNavigate()

  function handleClick() {
    if (onClick) {
      onClick()
      return
    }
    if (to) navigate(to)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        'flex w-full flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:rounded-[20px] sm:p-4',
        highlight
          ? 'border-transparent bg-gradient-to-br from-[#6b3bd1] to-[#8c57f5] text-white shadow-[0_10px_22px_-12px_rgba(107,59,209,0.55)]'
          : 'border-he-border bg-he-surface text-he-ink shadow-[0_4px_16px_-14px_rgba(107,59,209,0.2)] hover:border-he-purple/35',
      ].join(' ')}
    >
      <span className={`text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${highlight ? 'text-white/80' : 'text-he-soft'}`}>
        {label}
      </span>
      <span className={`mt-1 text-xl font-extrabold leading-none sm:mt-1.5 sm:text-[26px] ${highlight ? 'text-white' : 'text-he-ink'}`}>
        {value}
      </span>
    </button>
  )
}

function ListingRow({ item, onDelete, deletePending, showDelete = false }) {
  return (
    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-he-border bg-he-surface p-2.5 transition hover:border-he-purple/30 hover:bg-he-surface-soft/50 sm:gap-3 sm:rounded-2xl sm:p-3.5">
      <Link to={`/items/${item.id}`} className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-he-ink hover:text-he-purple sm:text-sm">{item.title}</p>
        <p className="mt-0.5 truncate text-[11px] text-he-muted sm:text-xs">{item.category || 'Listing'}</p>
      </Link>
      <div className="flex shrink-0 items-center gap-2">
        <StatusBadge status={item.status} />
        {showDelete && canDeletePreviousListing(item) ? (
          <button
            type="button"
            disabled={deletePending}
            onClick={() => onDelete?.(item)}
            className="rounded-full px-2.5 py-1 text-[11px] font-bold text-he-danger transition hover:bg-he-danger/10 disabled:opacity-50"
          >
            Delete
          </button>
        ) : null}
      </div>
    </div>
  )
}

function RequestRow({ request, reviewContext, onOpenReview }) {
  return (
    <div className="rounded-xl border border-he-border bg-he-surface p-2.5 transition hover:border-he-purple/30 hover:bg-he-surface-soft/50 sm:rounded-2xl sm:p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-bold text-he-ink sm:text-sm">{request.item_title}</p>
          <p className="mt-0.5 text-[11px] text-he-muted sm:text-xs">
            {request.requester_name ? `Requester: ${request.requester_name.split(' ')[0]}` : 'Personal request'}
          </p>
        </div>
        <StatusBadge status={request.status} className="shrink-0 origin-top-right scale-90 sm:scale-100" />
      </div>

      {request.reason ? (
        <p className="mt-2 line-clamp-2 text-xs italic leading-relaxed text-he-muted">
          &ldquo;{request.reason}&rdquo;
        </p>
      ) : null}

      {request.status === 'approved' || reviewContext ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-he-border/70 pt-2.5">
          {request.status === 'approved' ? (
            <p className="text-[11px] text-he-muted">
              Admin will contact you via WhatsApp.
            </p>
          ) : (
            <span />
          )}
          {reviewContext ? (
            <Button
              type="button"
              variant="secondary"
              className="min-h-8 px-3.5 py-1 text-xs"
              onClick={() => onOpenReview?.(reviewContext)}
            >
              Leave Review
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default function DashboardPage({
  currentUser,
  myReputation,
  myItems,
  myRequests,
  ownerRequests,
  ownerExchangeOffers,
  onDeleteItem,
  ownerActionItemId,
  ownerItemsMessage,
  ownerItemsError,
  onOpenReview,
  getReviewContextForMyRequest,
  loadingRequests,
  requestsMessage,
  requestsError,
  loadRequestData,
}) {
  const location = useLocation()
  const [activeTab, setActiveTab] = useState('overview')

  const requestList = asArray(myRequests)
  const incomingRequests = asArray(ownerRequests)
  const incomingSwapOffers = asArray(ownerExchangeOffers)
  const incomingTotal = incomingRequests.length + incomingSwapOffers.length
  const pendingIncomingCount =
    incomingRequests.filter((r) => r.status === 'pending').length +
    incomingSwapOffers.filter((o) => String(o.status || '').toLowerCase() === 'pending').length
  const safeMyItems = asArray(myItems)
  const previousListings = selectPreviousListings(myItems)
  const displayName = currentUser?.name?.split(' ')[0] || 'Friend'

  const itemsSharedCount = safeMyItems.length
  const itemsRequestedCount = requestList.length
  const completedExchangesCount = myReputation?.completed_exchange_count || 0
  const trustPoints = myReputation?.trust_score || 0
  const reviewCount = myReputation?.review_count || 0
  const trustLevel = myReputation?.level || 'New Member'

  useEffect(() => {
    if (location.hash === `#${MY_LISTINGS_HASH}`) {
      setActiveTab('listings')
      const target = document.getElementById(MY_LISTINGS_HASH)
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      }
    }
  }, [location.hash, safeMyItems.length])

  if (!currentUser) {
    return (
      <Surface className="mx-auto max-w-md p-7 text-center">
        <h1 className="text-xl font-bold text-he-ink">Please log in</h1>
        <p className="mt-2 text-sm text-he-muted">Your dashboard appears after sign in.</p>
        <div className="mt-5">
          <Button as="link" to="/login">Log in</Button>
        </div>
      </Surface>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'requests', label: 'Requests', count: requestList.length },
    { id: 'listings', label: 'Listings', count: safeMyItems.length },
    { id: 'previous', label: 'Previous', count: previousListings.length },
  ]

  return (
    <div id={MY_LISTINGS_HASH} className="mx-auto max-w-5xl space-y-3 pb-6 scroll-mt-20 sm:space-y-5 sm:pb-8">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-he-border bg-gradient-to-br from-white via-he-surface-soft to-[#fff9df]/60 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-[24px] sm:p-5 dark:from-he-surface dark:via-he-surface-soft dark:to-[#221c33]">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-he-purple sm:text-[11px]">Dashboard</p>
          <h1 className="mt-0.5 font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold tracking-tight text-he-ink sm:text-[26px]">
            Hi, {displayName}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2">
            <TrustBadge
              level={trustLevel}
              trustScore={trustPoints}
              nextLevelPoints={myReputation?.next_level_points}
              size="sm"
            />
            {reviewCount > 0 ? (
              <RatingStars rating={myReputation?.average_rating || 0} reviewCount={reviewCount} />
            ) : (
              <span className="text-[11px] text-he-muted sm:text-xs">No reviews yet</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <Button as="link" to="/give" className="min-h-9 px-3 py-1.5 text-xs sm:min-h-10 sm:px-5 sm:text-sm">
            + List Item
          </Button>
          <Button as="link" to="/browse" variant="secondary" className="min-h-9 px-3 py-1.5 text-xs sm:min-h-10 sm:px-5 sm:text-sm">
            Browse
          </Button>
        </div>
      </div>

      {/* 4 Clean Stat Tiles */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <StatTile label="Items Shared" value={itemsSharedCount} onClick={() => setActiveTab('listings')} />
        <StatTile label="Requested" value={itemsRequestedCount} onClick={() => setActiveTab('requests')} />
        <StatTile label="Completed" value={completedExchangesCount} to="/reputation" />
        <StatTile label="Trust Points" value={trustPoints} to="/reputation" highlight />
      </div>

      {/* Compact Incoming Alert Banner */}
      {pendingIncomingCount > 0 ? (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[#f9c826]/60 bg-[#fff9e0] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4 dark:border-he-yellow/30 dark:bg-[#2c2614]">
          <div>
            <p className="text-[13px] font-bold text-he-ink sm:text-sm">
              {pendingIncomingCount} pending review{pendingIncomingCount === 1 ? '' : 's'} waiting for you
            </p>
            <p className="text-[11px] text-he-muted sm:text-xs">
              {incomingRequests.length} request{incomingRequests.length === 1 ? '' : 's'}
              {incomingSwapOffers.length > 0
                ? ` · ${incomingSwapOffers.length} swap offer${incomingSwapOffers.length === 1 ? '' : 's'}`
                : ''}
            </p>
          </div>
          <Button as="link" to="/requests?view=incoming" className="min-h-9 w-full px-4 py-1.5 text-xs sm:min-h-10 sm:w-auto sm:text-sm">
            Review in Activity
          </Button>
        </div>
      ) : incomingTotal > 0 ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-he-border bg-he-surface-soft px-3 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3">
          <p className="text-[11px] font-medium text-he-muted sm:text-xs">
            {incomingRequests.length} incoming request{incomingRequests.length === 1 ? '' : 's'}
            {incomingSwapOffers.length > 0
              ? ` · ${incomingSwapOffers.length} swap offer${incomingSwapOffers.length === 1 ? '' : 's'}`
              : ''}
          </p>
          <Link to="/requests?view=incoming" className="shrink-0 text-[11px] font-bold text-he-purple hover:underline sm:text-xs">
            Activity →
          </Link>
        </div>
      ) : null}

      {/* Feedback */}
      {requestsMessage ? (
        <p className="text-xs font-bold text-he-purple">{requestsMessage}</p>
      ) : null}
      {requestsError ? (
        <ErrorState
          title="Couldn't load your activity"
          message={requestsError}
          onRetry={() => loadRequestData?.()}
        />
      ) : null}

      {/* Clean Tab Switcher */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex gap-1 overflow-x-auto no-scrollbar rounded-full border border-he-border bg-he-surface-soft p-1 sm:w-fit sm:gap-1.5"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[13px]',
                isActive
                  ? 'bg-he-purple text-white shadow-xs'
                  : 'text-he-muted hover:text-he-ink',
              ].join(' ')}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' ? (
                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 text-[10px] leading-none',
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-he-soft dark:bg-he-surface',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' ? (
        <div className="space-y-3 sm:space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-2">
            {/* Recent Requests */}
            <Surface className="p-3.5 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                  Your requests
                </h2>
                {requestList.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('requests')}
                    className="text-xs font-bold text-he-purple hover:underline"
                  >
                    See all →
                  </button>
                ) : null}
              </div>

              {loadingRequests && requestList.length === 0 ? (
                <RequestCardSkeletonList count={2} className="sm:grid-cols-1" />
              ) : requestList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-he-border bg-he-surface-soft/50 p-5 text-center">
                  <p className="text-sm font-semibold text-he-ink">No active requests</p>
                  <p className="mt-1 text-xs text-he-muted">Items you request will appear here.</p>
                  <Button as="link" to="/browse" variant="secondary" className="mt-3 min-h-9 px-4 text-xs">
                    Browse items
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {requestList.slice(0, 3).map((request) => (
                    <RequestRow
                      key={request.id}
                      request={request}
                      reviewContext={getReviewContextForMyRequest?.(request)}
                      onOpenReview={onOpenReview}
                    />
                  ))}
                </div>
              )}
            </Surface>

            {/* Recent Listings */}
            <Surface className="p-3.5 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                  Your listings
                </h2>
                {safeMyItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('listings')}
                    className="text-xs font-bold text-he-purple hover:underline"
                  >
                    See all →
                  </button>
                ) : null}
              </div>

              {safeMyItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-he-border bg-he-surface-soft/50 p-5 text-center">
                  <p className="text-sm font-semibold text-he-ink">No listings yet</p>
                  <p className="mt-1 text-xs text-he-muted">Share something useful with neighbours.</p>
                  <Button as="link" to="/give" variant="secondary" className="mt-3 min-h-9 px-4 text-xs">
                    List an item
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {safeMyItems.slice(0, 3).map((item) => (
                    <ListingRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </Surface>
          </div>

          {/* Compact Trust Progress */}
          <Surface className="p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                  Trust progress
                </h2>
                <p className="mt-0.5 text-[11px] text-he-muted sm:text-xs">
                  Earn points by sharing, receiving, and getting positive reviews.
                </p>
              </div>
              <Link to="/reputation" className="text-[11px] font-bold text-he-purple hover:underline sm:text-xs">
                Full reputation →
              </Link>
            </div>
            <div className="mt-3.5 max-w-md">
              <LevelProgressBar
                currentLevel={trustLevel}
                trustScore={trustPoints}
                nextLevelPts={myReputation?.next_level_points}
              />
            </div>
            <div className="mt-4">
              <TrustLevelLadder level={trustLevel} trustScore={trustPoints} compact />
            </div>
          </Surface>
        </div>
      ) : null}

      {activeTab === 'requests' ? (
        <Surface className="space-y-3 p-3.5 sm:p-5">
          {loadingRequests ? <InlineLoadingNotice label="Updating requests…" /> : null}
          {loadingRequests && requestList.length === 0 ? (
            <RequestCardSkeletonList count={3} />
          ) : requestList.length === 0 ? (
            <EmptyState
              icon="requests"
              title="No active requests"
              description="When you request an item from Browse, it will appear here so you can track progress."
              action={<Button as="link" to="/browse">Browse items</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {requestList.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  reviewContext={getReviewContextForMyRequest?.(request)}
                  onOpenReview={onOpenReview}
                />
              ))}
            </div>
          )}
        </Surface>
      ) : null}

      {activeTab === 'listings' ? (
        <Surface className="space-y-3 p-3.5 sm:space-y-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
              All your listings
            </h2>
            <Button as="link" to="/give" variant="secondary" className="min-h-9 px-4 text-xs">
              + List Item
            </Button>
          </div>
          {safeMyItems.length === 0 ? (
            <EmptyState
              icon="items"
              title="No listings yet"
              description="List something to share with neighbours — it will show up here."
              action={<Button as="link" to="/give">List an item</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {safeMyItems.map((item) => (
                <ListingRow key={item.id} item={item} />
              ))}
            </div>
          )}
        </Surface>
      ) : null}

      {activeTab === 'previous' ? (
        <Surface className="space-y-3 p-3.5 sm:space-y-4 sm:p-5">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
              Previous listings
            </h2>
            <p className="mt-0.5 text-xs text-he-muted">
              Completed items. Delete any you no longer want to keep.
            </p>
          </div>
          {ownerItemsMessage ? (
            <p className="text-xs font-bold text-he-purple">{ownerItemsMessage}</p>
          ) : null}
          {ownerItemsError ? (
            <p className="text-xs font-bold text-he-danger">{ownerItemsError}</p>
          ) : null}
          {previousListings.length === 0 ? (
            <EmptyState
              icon="items"
              title="No previous listings yet"
              description="Once a listing is successfully taken or swapped, it moves here."
              action={<Button as="link" to="/give">List an item</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {previousListings.map((item) => (
                <ListingRow
                  key={item.id}
                  item={item}
                  showDelete
                  onDelete={onDeleteItem}
                  deletePending={ownerActionItemId === item.id}
                />
              ))}
            </div>
          )}
        </Surface>
      ) : null}
    </div>
  )
}
