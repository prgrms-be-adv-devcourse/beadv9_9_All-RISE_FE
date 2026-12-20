import { useState } from 'react'
import { Outlet, useNavigate, useSearchParams } from 'react-router'
import SiteFooter from '@/components/layout/SiteFooter'
import SiteHeader from '@/components/layout/SiteHeader'
import type { HeaderAccount } from '@/components/layout/SiteHeader'
import AuthDialog from '@/features/user/components/AuthDialog'
import type { AuthMode } from '@/features/user/components/AuthDialog'
import SellerRegistrationPreview from '@/features/user/components/SellerRegistrationPreview'
import { useCartPreview } from '@/features/order/hooks/useCartPreview'
import type { CartPreview } from '@/features/order/hooks/useCartPreview'
import { usePaymentPreview } from '@/features/payment/hooks/usePaymentPreview'
import type { PaymentPreview } from '@/features/payment/hooks/usePaymentPreview'
import { useExchangePreview } from '@/features/ticket/hooks/useExchangePreview'
import type { ExchangePreview } from '@/features/ticket/hooks/useExchangePreview'
import { useProfilePreview } from '@/features/user/hooks/useProfilePreview'
import type { ProfilePreview } from '@/features/user/hooks/useProfilePreview'
import './App.css'

export type SiteRouteContext = {
  account: HeaderAccount | null
  cart: CartPreview
  payment: PaymentPreview
  exchange: ExchangePreview
  profile: ProfilePreview
  onOpenLogin: () => void
  onOpenSellerRegistration?: () => void
  onLogout: () => void
}

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [sellerRegistrationOpen, setSellerRegistrationOpen] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const preview = import.meta.env.DEV ? searchParams.get('preview') : null
  const memberPreview = preview === 'account-header'
  const sellerPreview = preview === 'account-header-seller'
  const accountPreview = memberPreview || sellerPreview
  const cart = useCartPreview(accountPreview)
  const payment = usePaymentPreview(accountPreview, cart)
  const exchange = useExchangePreview(accountPreview)
  const profile = useProfilePreview()
  const account = accountPreview
    ? { isSeller: sellerPreview, cartSeatCount: cart.activeSeatCount, exchangeCount: exchange.pendingCount, walletBalance: payment.walletBalance }
    : null
  const onOpenSellerRegistration = memberPreview ? () => setSellerRegistrationOpen(true) : undefined
  const routeContext: SiteRouteContext = {
    account,
    cart,
    payment,
    exchange,
    profile,
    onOpenLogin: () => setAuthMode('login'),
    onOpenSellerRegistration,
    onLogout: leaveAccountPreview,
  }

  function leaveAccountPreview() {
    setSellerRegistrationOpen(false)
    cart.reset()
    payment.reset()
    exchange.reset()
    profile.reset()
    void navigate('/', { replace: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function completeSellerRegistrationPreview() {
    setSellerRegistrationOpen(false)
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('preview', 'account-header-seller')
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <div className="site-layout">
      <SiteHeader
        account={account}
        onOpenAuth={setAuthMode}
        onOpenSellerRegistration={onOpenSellerRegistration}
        onLogout={leaveAccountPreview}
      />
      <Outlet context={routeContext} />
      <SiteFooter />
      <AuthDialog mode={authMode} onModeChange={setAuthMode} />
      {memberPreview && sellerRegistrationOpen && (
        <SellerRegistrationPreview
          onClose={() => setSellerRegistrationOpen(false)}
          onComplete={completeSellerRegistrationPreview}
        />
      )}
    </div>
  )
}
