import { useStore, saveDraft, discardDraft } from '../lib/store.js'
import { toast, fail } from '../lib/toast.js'

export default function SaveBar() {
  const { draft } = useStore()
  const save = () => {
    const c = draft.content
    if (!c.slides.some(s => s.on)) return fail('Keep at least one home banner shown')
    if (c.faq.some(f => !f.q.trim() || !f.a.trim())) return fail('Fill in every question and answer')
    saveDraft()
    toast('Changes saved')
  }
  return (
    <div className={'savebar' + (draft ? ' show' : '')}>
      <span>Unsaved changes</span>
      <span><button type="button" className="btn sm quiet" onClick={discardDraft}>Discard</button> <button type="button" className="btn sm primary" onClick={save}>Save changes</button></span>
    </div>
  )
}
