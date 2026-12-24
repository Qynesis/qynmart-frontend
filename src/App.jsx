import { lazy, Suspense } from 'react'
import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route, Outlet } from 'react-router'
import Layout, { Feedback, ScrollToTop } from './components/Layout'
import CartPage from './pages/Cart'
import { CheckoutPage, OrderPage, OrdersPage, SavedPage } from './pages/Buying'
import { policies } from './lib/footer'
import ProfilePage from './pages/ProfilePage'
import Home from './pages/Home'
import { CategoriesPage, CategoryPage, OffersPage, SearchPage, StorePage } from './pages/Listing'
import NotFound from './pages/NotFound'
import ProductPage from './pages/Product'

// Shoppers never download the selling side
const PolicyPage = lazy(() => import('./pages/PolicyPage'))
const Coins = lazy(() => import('./pages/Coins'))
const Reels = lazy(() => import('./pages/Reels'))
const Sell = lazy(() => import('./pages/Sell'))
const Authorize = lazy(() => import('./pages/Authorize'))
const Admin = lazy(() => import('./pages/Admin'))
const SellerApp = lazy(() => import('./seller/SellerApp'))

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      element={
        <>
          <ScrollToTop />
          <Feedback />
          <Suspense
            fallback={
              <div className="page py-16" role="status">
                <div className="h-12 w-1/2 rounded-md bg-mist" />
                <div className="mt-8 h-80 rounded-md bg-mist" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </>
      }
    >
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="c/:slug" element={<CategoryPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="coins" element={<Coins />} />
        <Route path="reels" element={<Reels />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="p/:id" element={<ProductPage />} />
        <Route path="s/:id" element={<StorePage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:no" element={<OrderPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="saved" element={<SavedPage />} />
        {Object.keys(policies).map(slug => (
          <Route key={slug} path={slug} element={<PolicyPage slug={slug} />} />
        ))}
        <Route path="sell" element={<Sell />} />
        <Route path="sell/register" element={<Sell register />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="seller/*" element={<SellerApp />} />
      <Route path="connect/authorize" element={<Authorize />} />
      <Route path="admin" element={<Admin />} />
    </Route>,
  ),
)

export default function App() {
  return <RouterProvider router={router} />
}
