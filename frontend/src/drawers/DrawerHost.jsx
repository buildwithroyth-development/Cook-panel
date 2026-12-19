import { useEffect, useRef } from 'react'
import { useDrawer, closeDrawer } from '../lib/drawer.js'
import OrderDrawer from './OrderDrawer.jsx'
import OrderForm from './OrderForm.jsx'
import ReturnForm from './ReturnForm.jsx'
import DeliveryList from './DeliveryList.jsx'
import ProductForm from './ProductForm.jsx'
import ImportCsv from './ImportCsv.jsx'
import CategoryForm from './CategoryForm.jsx'
import MoveForm from './MoveForm.jsx'
import CouponForm from './CouponForm.jsx'
import ComboForm from './ComboForm.jsx'
import CustomerDrawer from './CustomerDrawer.jsx'
import ReplyForm from './ReplyForm.jsx'
import StaffForm from './StaffForm.jsx'

const PANELS = { order: OrderDrawer, orderForm: OrderForm, returnForm: ReturnForm, deliveryList: DeliveryList, product: ProductForm, importCsv: ImportCsv,
  category: CategoryForm, move: MoveForm, coupon: CouponForm, combo: ComboForm, customer: CustomerDrawer, reply: ReplyForm, staff: StaffForm }

export default function DrawerHost() {
  const { open, type, props, key } = useDrawer(), ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open, key])
  const Panel = PANELS[type]
  return (
    <dialog className="drawer" ref={ref} onClose={closeDrawer} onClick={e => { if (e.target === ref.current) closeDrawer() }}>
      {Panel && <Panel key={key} {...props} />}
    </dialog>
  )
}
