import { BrowserRouter, Route, Routes } from 'react-router'
import CartPage from '@/features/order/pages/CartPage'
import OrdersPage from '@/features/order/pages/OrdersPage'
import CheckoutPage from '@/features/payment/pages/CheckoutPage'
import PaymentCompletePage from '@/features/payment/pages/PaymentCompletePage'
import PaymentFailedPage from '@/features/payment/pages/PaymentFailedPage'
import WalletPage from '@/features/payment/pages/WalletPage'
import PerformanceDetailPage from '@/features/performance/pages/PerformanceDetailPage'
import PerformanceHomePage from '@/features/performance/pages/PerformanceHomePage'
import SeatSelectionPage from '@/features/performance/pages/SeatSelectionPage'
import SellerPerformanceRegistrationPage from '@/features/performance/pages/SellerPerformanceRegistrationPage'
import SellerShowsPage from '@/features/performance/pages/SellerShowsPage'
import SellerSettlementPage from '@/features/settlement/pages/SellerSettlementPage'
import ExchangeBoardPage from '@/features/ticket/pages/ExchangeBoardPage'
import ExchangeCompletePage from '@/features/ticket/pages/ExchangeCompletePage'
import MyExchangePage from '@/features/ticket/pages/MyExchangePage'
import MyTicketsPage from '@/features/ticket/pages/MyTicketsPage'
import MyProfilePage from '@/features/user/pages/MyProfilePage'
import SellerApplicationPage from '@/features/user/pages/SellerApplicationPage'
import App from './App'
import NotFoundPage from './pages/NotFoundPage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<PerformanceHomePage />} />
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
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
