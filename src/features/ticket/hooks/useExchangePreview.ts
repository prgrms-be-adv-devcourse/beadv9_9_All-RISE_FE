import { useEffect, useRef, useState } from 'react'
import { exchangeListings, exchangeSessions, getExchangeSession, initialExchangeData } from '../data/exchangePreview'
import type { ExchangePreviewData, ExchangeTicket } from '../data/exchangePreview'

type TicketStatus = 'available' | 'listed' | 'offered'
export type ExchangeTicketOption = ExchangeTicket & { status: TicketStatus }

function getTicketStatus(state: ExchangePreviewData, ticketNumber: string): TicketStatus {
  if (state.posts.some((post) => post.ticket.ticketNumber === ticketNumber)) return 'listed'
  if (state.sentProposals.some((proposal) => proposal.status === 'pending' && proposal.ticket.ticketNumber === ticketNumber)) return 'offered'
  return 'available'
}

function getAvailableTicket(state: ExchangePreviewData, ticketNumber: string) {
  if (getTicketStatus(state, ticketNumber) !== 'available') return undefined
  return state.tickets.find((ticket) => ticket.ticketNumber === ticketNumber)
}

export function useExchangePreview(active: boolean) {
  const [state, setState] = useState(initialExchangeData)
  const latestState = useRef(state)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const nextDeadline = exchangeSessions.reduce((next, session) => (
      session.deadline > now ? Math.min(next, session.deadline) : next
    ), Infinity)
    if (!Number.isFinite(nextDeadline)) return

    const delay = Math.max(0, nextDeadline - Date.now())
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(delay, 2_147_483_647))
    return () => window.clearTimeout(timer)
  }, [now])

  function isClosed(sessionId: string, at = now) {
    const session = getExchangeSession(sessionId)
    return !session || at >= session.deadline
  }

  function update(next: ExchangePreviewData) {
    latestState.current = next
    setState(next)
  }

  function canEdit(sessionId: string) {
    return active && !isClosed(sessionId, Date.now())
  }

  function registerPost(ticketNumber: string, description: string) {
    const current = latestState.current
    const ticket = getAvailableTicket(current, ticketNumber)
    const memo = description.trim()
    if (!ticket || !canEdit(ticket.sessionId) || !memo) return false

    const post = { id: `post-${current.nextId}`, ticket, memo, receivedProposals: [] }
    update({ ...current, nextId: current.nextId + 1, posts: [post, ...current.posts] })
    return true
  }

  function sendProposal(listingId: string, ticketNumber: string) {
    const current = latestState.current
    const listing = exchangeListings.find((entry) => entry.id === listingId)
    const ticket = getAvailableTicket(current, ticketNumber)
    if (!listing || !ticket || listing.sessionId !== ticket.sessionId || listing.grade !== ticket.grade) return false
    if (!canEdit(listing.sessionId)) return false

    update({
      ...current,
      nextId: current.nextId + 1,
      sentProposals: [{
        id: `proposal-${current.nextId}`,
        listingId,
        listingSeat: listing.seat,
        ticket,
        status: 'pending',
      }, ...current.sentProposals],
    })
    return true
  }

  function removePost(postId: string) {
    const current = latestState.current
    const post = current.posts.find((entry) => entry.id === postId)
    if (!post || !canEdit(post.ticket.sessionId)) return
    update({ ...current, posts: current.posts.filter((entry) => entry.id !== postId) })
  }

  function rejectProposal(postId: string, proposalId: string) {
    const current = latestState.current
    const post = current.posts.find((entry) => entry.id === postId)
    if (!post || !canEdit(post.ticket.sessionId)) return

    update({
      ...current,
      posts: current.posts.map((entry) => entry.id === postId
        ? { ...entry, receivedProposals: entry.receivedProposals.filter((proposal) => proposal.id !== proposalId) }
        : entry),
    })
  }

  function withdrawProposal(proposalId: string) {
    const current = latestState.current
    const proposal = current.sentProposals.find((entry) => entry.id === proposalId && entry.status === 'pending')
    if (!proposal || !canEdit(proposal.ticket.sessionId)) return

    update({
      ...current,
      sentProposals: current.sentProposals.map((entry) => entry.id === proposalId
        ? { ...entry, status: 'withdrawn', note: '제안을 철회했어요.' }
        : entry),
    })
  }

  function acceptProposal(postId: string, proposalId: string) {
    if (!active) return null
    const current = latestState.current
    const completed = current.history.find((entry) => entry.id === postId)
    if (completed) return completed.id

    const post = current.posts.find((entry) => entry.id === postId)
    if (!post || !canEdit(post.ticket.sessionId)) return null
    const session = getExchangeSession(post.ticket.sessionId)
    const proposal = post.receivedProposals.find((entry) => entry.id === proposalId)
    if (!session || !proposal || !current.tickets.some((ticket) => ticket.ticketNumber === post.ticket.ticketNumber)) return null

    const receivedTicket = {
      ticketNumber: `TK-7F3A-${1287 + current.nextId}`,
      sessionId: session.id,
      seat: proposal.seat,
      grade: post.ticket.grade,
    }
    const receipt = {
      id: post.id,
      sessionLabel: session.label,
      completedAt: Date.now(),
      sentTicket: post.ticket,
      receivedTicket,
      rejectedProposalCount: post.receivedProposals.length - 1,
    }

    update({
      ...current,
      nextId: current.nextId + 1,
      tickets: [...current.tickets.filter((ticket) => ticket.ticketNumber !== post.ticket.ticketNumber), receivedTicket],
      posts: current.posts.filter((entry) => entry.id !== postId),
      history: [receipt, ...current.history],
    })
    return receipt.id
  }

  const tickets: ExchangeTicketOption[] = state.tickets.map((ticket) => ({
    ...ticket,
    status: isClosed(ticket.sessionId) ? 'available' : getTicketStatus(state, ticket.ticketNumber),
  }))

  return {
    ...state,
    tickets,
    isClosed,
    pendingCount: state.posts.filter((post) => !isClosed(post.ticket.sessionId)).length
      + state.sentProposals.filter((proposal) => proposal.status === 'pending' && !isClosed(proposal.ticket.sessionId)).length,
    registerPost,
    sendProposal,
    removePost,
    rejectProposal,
    withdrawProposal,
    acceptProposal,
    reset: () => update(initialExchangeData),
  }
}

export type ExchangePreview = ReturnType<typeof useExchangePreview>
