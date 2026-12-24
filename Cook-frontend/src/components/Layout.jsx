import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import Toaster from './Toaster.jsx'
import QuickView from './QuickView.jsx'
import { QuickViewContext } from './quickViewContext.js'
import { prod } from '../lib/shop.js'

export default function Layout() {
  const [quick, setQuick] = useState(null)
  const close = useCallback(() => setQuick(null), [])
  const shown = quick && prod(quick.id) // the latest copy; gone if the admin hid it
  return (
    <QuickViewContext.Provider value={setQuick}>
      <Header />
      <main><Outlet /></main>
      <Footer />
      {shown && <QuickView key={shown.id} product={shown} onClose={close} />}
      <Toaster />
    </QuickViewContext.Provider>
  )
}
