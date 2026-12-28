import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import AdminLayout from '@/components/layout/AdminLayout'
import AdminCompensationPage from '@/pages/admin/AdminCompensationPage'
import AdminExchangesPage from '@/pages/admin/AdminExchangesPage'
import AdminHomePage from '@/pages/admin/AdminHomePage'
import AdminMembersPage from '@/pages/admin/AdminMembersPage'
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage'
import AdminSellersPage from '@/pages/admin/AdminSellersPage'
import AdminSettlementRunPage from '@/pages/admin/AdminSettlementRunPage'
import AdminSettlementStatusPage from '@/pages/admin/AdminSettlementStatusPage'
import AdminShowsPage from '@/pages/admin/AdminShowsPage'
import AdminWalletPage from '@/pages/admin/AdminWalletPage'
import CartPage from '@/features/order/pages/CartPage'
import OrdersPage from '@/features/order/pages/OrdersPage'
import CheckoutPage from '@/features/payment/pages/CheckoutPage'
import PaymentCompletePage from '@/features/payment/pages/PaymentCompletePage'
import PaymentFailedPage from '@/features/payment/pages/PaymentFailedPage'
import WalletPage from '@/features/payment/pages/WalletPage'
import PerformanceDetailPage from '@/features/performance/pages/PerformanceDetailPage'
import PerformanceHomePage from '@/features/performance/pages/PerformanceHomePage'
import SellerPerformanceRegistrationPage from '@/features/performance/pages/SellerPerformanceRegistrationPage'
import SellerShowsPage from '@/features/performance/pages/SellerShowsPage'
import SeatSelectionPage from '@/features/seat/pages/SeatSelectionPage'
import SellerSettlementPage from '@/features/settlement/pages/SellerSettlementPage'
import ExchangeBoardPage from '@/features/ticket/pages/ExchangeBoardPage'
import ExchangeCompletePage from '@/features/ticket/pages/ExchangeCompletePage'
import MyExchangePage from '@/features/ticket/pages/MyExchangePage'
import MyTicketsPage from '@/features/ticket/pages/MyTicketsPage'
import MyProfilePage from '@/features/user/pages/MyProfilePage'
import { demoPreviewEnabled } from '@/features/user/hooks/useAccountPreview'
import SellerApplicationPage from '@/features/user/pages/SellerApplicationPage'
import App from './App'
import NotFoundPage from './pages/NotFoundPage'

function BuyerPreviewRedirect() {
  const { search, hash } = useLocation()
  const params = new URLSearchParams(search)
  if (params.get('preview') !== 'account-header-seller') params.set('preview', 'account-header')
  return <Navigate to={{ pathname: '/', search: params.toString(), hash }} replace />
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<PerformanceHomePage />} />
          {demoPreviewEnabled && (
            <>
              <Route path="preview/signed-in" element={<BuyerPreviewRedirect />} />
              <Route path="buyer" element={<BuyerPreviewRedirect />} />
            </>
          )}
          <Route path="performances/:performanceId" element={<PerformanceDetailPage />} />
          <Route path="performances/:performanceId/seats" element={<SeatSelectionPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="checkout/complete" element={<PaymentCompletePage />} />
          <Route path="checkout/failed" element={<PaymentFailedPage />} />
          <Route path="exchange" element={<ExchangeBoardPage />} />
          <Route path="exchange/complete/:receiptId" element={<ExchangeCompletePage />} />
          <Route path="my/exchange" element={<MyExchangePage />} />
          <Route path="my/tickets" element={<MyTicketsPage />} />
          <Route path="my/orders" element={<OrdersPage />} />
          <Route path="my/wallet" element={<WalletPage />} />
          <Route path="my/profile" element={<MyProfilePage />} />
          <Route path="my/withdraw" element={<MyProfilePage key="withdraw" view="withdraw" />} />
          <Route path="my/seller-application" element={<SellerApplicationPage />} />
          <Route path="seller">
            <Route index element={<SellerShowsPage />} />
            <Route path="performances/new" element={<SellerPerformanceRegistrationPage />} />
            <Route path="settlements" element={<SellerSettlementPage />} />
          </Route>
        </Route>
        {demoPreviewEnabled && (
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminHomePage />} />
            <Route path="members" element={<AdminMembersPage />} />
            <Route path="sellers" element={<AdminSellersPage />} />
            <Route path="performances" element={<AdminShowsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="compensation" element={<AdminCompensationPage />} />
            <Route path="exchanges" element={<AdminExchangesPage />} />
            <Route path="wallet" element={<AdminWalletPage />} />
            <Route path="settlements" element={<AdminSettlementStatusPage />} />
            <Route path="settlements/run" element={<AdminSettlementRunPage />} />
          </Route>
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
