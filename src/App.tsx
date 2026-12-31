import { useState, useSyncExternalStore } from 'react'
import { Navigate, Outlet, useMatch, useNavigate, useSearchParams } from 'react-router'
import { getAuth, setAuth, subscribeAuth } from '@/api/auth'
import SellerHeader from '@/components/layout/SellerHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import SiteHeader from '@/components/layout/SiteHeader'
import type { HeaderAccount } from '@/components/layout/SiteHeader'
import AuthDialog from '@/features/user/components/AuthDialog'
import type { AuthMode } from '@/features/user/components/AuthDialog'
import { useAccountPreview } from '@/features/user/hooks/useAccountPreview'
import { useCartPreview } from '@/features/order/hooks/useCartPreview'
import type { CartPreview } from '@/features/order/hooks/useCartPreview'
import { usePaymentPreview } from '@/features/payment/hooks/usePaymentPreview'
import type { PaymentPreview } from '@/features/payment/hooks/usePaymentPreview'
import { useSellerPerformancesPreview } from '@/features/performance/hooks/useSellerPerformancesPreview'
import type { SellerPerformancesPreview } from '@/features/performance/hooks/useSellerPerformancesPreview'
import { useExchangePreview } from '@/features/ticket/hooks/useExchangePreview'
import type { ExchangePreview } from '@/features/ticket/hooks/useExchangePreview'
import { useProfilePreview } from '@/features/user/hooks/useProfilePreview'
import type { ProfilePreview } from '@/features/user/hooks/useProfilePreview'
import { useSellerApplicationPreview } from '@/features/user/hooks/useSellerApplicationPreview'
import type { SellerApplicationPreview } from '@/features/user/hooks/useSellerApplicationPreview'
import './App.css'

export type SiteRouteContext = {
  account: HeaderAccount | null
  cart: CartPreview
  payment: PaymentPreview
  exchange: ExchangePreview
  profile: ProfilePreview
  onOpenLogin: () => void
  sellerApplication: SellerApplicationPreview
  sellerPerformances: SellerPerformancesPreview
  onLogout: () => void
}

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const inSellerCenter = useMatch('/seller/*') !== null
  const auth = useSyncExternalStore(subscribeAuth, getAuth)
  const { role: previewRole, reset: resetAccountPreview } = useAccountPreview(searchParams)
  const signedIn = auth !== null || previewRole !== null
  const isSeller = auth ? auth.user.role === 'SELLER' : previewRole === 'seller'
  // 실제 회원에게는 예시 심사 결과를 보여 주지 않는다.
  const memberPreview = !auth && previewRole === 'buyer'
  const cart = useCartPreview(signedIn)
  const payment = usePaymentPreview(signedIn, cart)
  const exchange = useExchangePreview(signedIn)
  const profile = useProfilePreview()
  const requestedStatus = searchParams.get('sellerApplicationPreview')
  const applicationExample = memberPreview && (requestedStatus === 'pending' || requestedStatus === 'rejected')
    ? requestedStatus
    : undefined
  const sellerApplication = useSellerApplicationPreview(signedIn, isSeller ? 'approved' : applicationExample)
  const sellerPerformances = useSellerPerformancesPreview()
  const account = signedIn ? {
    name: auth ? auth.user.name : profile.details.name,
    isSeller,
    cartSeatCount: cart.activeSeatCount,
    exchangeCount: exchange.pendingCount,
    walletBalance: payment.walletBalance,
  } : null
  const routeContext: SiteRouteContext = {
    account,
    cart,
    payment,
    exchange,
    profile,
    onOpenLogin: () => setAuthMode('login'),
    sellerApplication,
    sellerPerformances,
    onLogout: logout,
  }

  function logout() {
    setAuth(null)
    resetAccountPreview()
    sellerApplication.reset()
    sellerPerformances.reset()
    cart.reset()
    payment.reset()
    exchange.reset()
    profile.reset()
    void navigate('/', { replace: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (inSellerCenter && !account?.isSeller) {
    return <Navigate to={{ pathname: '/my/seller-application', search: searchParams.toString() }} replace />
  }

  return (
    <div className="site-layout">
      {inSellerCenter ? (
        <SellerHeader businessName={sellerApplication.application?.details.businessName} />
      ) : (
        <SiteHeader account={account} onOpenAuth={setAuthMode} onLogout={logout} />
      )}
      <Outlet context={routeContext} />
      <SiteFooter seller={inSellerCenter} />
      <AuthDialog mode={authMode} onModeChange={setAuthMode} />
    </div>
  )
}
