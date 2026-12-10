import { useState, type FormEvent } from 'react'
import { Check, Globe, Trash } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import ReorderButtons from '../Shared/ReorderButtons'
import {
  useCreateSocialLinkMutation,
  useDeleteSocialLinkMutation,
  useGetSocialLinksQuery,
  useReorderSocialLinksMutation,
  useUpdateSocialLinkMutation,
} from '../../../clients/socialLinkApi'
import { getErrorMessage } from '../../../store'
import { SOCIAL_PLATFORMS, type SocialLink, type SocialPlatform } from '../../../types/socialLinkTypes'
import { validateSocialLinkUrl } from '../../../validators/socialLinkValidator'
import CardActions from './CardActions'

/** "instagram" → "Instagram", "x" → "X". lucide-react has no brand logos, so platforms show as named pills. */
function platformName(platform: SocialPlatform): string {
  return platform.charAt(0).toUpperCase() + platform.slice(1)
}

function PlatformSelect({ value, used, onChange }: { value: SocialPlatform; used: SocialPlatform[]; onChange: (platform: SocialPlatform) => void }) {
  return (
    <select className="form-select" value={value} onChange={(event) => onChange(event.target.value as SocialPlatform)}>
      {SOCIAL_PLATFORMS.map((platform) => (
        // Each platform can be added once.
        <option key={platform} value={platform} disabled={platform !== value && used.includes(platform)}>
          {platformName(platform)}
        </option>
      ))}
    </select>
  )
}

interface SocialLinkRowProps {
  link: SocialLink
  used: SocialPlatform[]
  reorder: { ids: number[]; index: number; onReorder: (ids: number[]) => void; disabled: boolean }
  onSave: (platform: SocialPlatform, url: string) => Promise<void>
  onDelete: () => void
}

function SocialLinkRow({ link, used, reorder, onSave, onDelete }: SocialLinkRowProps) {
  const [platform, setPlatform] = useState(link.platform)
  const [url, setUrl] = useState(link.url)
  const [error, setError] = useState<string>()
  const changed = platform !== link.platform || url.trim() !== link.url

  const save = async () => {
    const urlError = validateSocialLinkUrl(url)
    setError(urlError)
    if (!urlError) {
      await onSave(platform, url.trim())
    }
  }

  return (
    <div className="mb-3">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <ReorderButtons {...reorder} />
        <div className="w-37.5 shrink-0">
          <PlatformSelect value={platform} used={used} onChange={setPlatform} />
        </div>
        <input className="form-control min-w-45 flex-1" value={url} onChange={(event) => setUrl(event.target.value)} />
        <button type="button" className="btn btn-success btn-sm h-9.5" onClick={save} disabled={!changed} aria-label="Save" title="Save">
          <Check size={16} />
        </button>
        <button type="button" className="btn btn-danger btn-sm h-9.5" onClick={onDelete} aria-label="Delete" title="Delete">
          <Trash size={16} />
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}

/** "Platforms": the social media links. */
export default function SocialLinksCard() {
  const { data: links = [] } = useGetSocialLinksQuery()
  const [createLink, { isLoading: isCreating }] = useCreateSocialLinkMutation()
  const [updateLink] = useUpdateSocialLinkMutation()
  const [reorderLinks, { isLoading: isReordering }] = useReorderSocialLinksMutation()
  const [deleteLink] = useDeleteSocialLinkMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [newPlatform, setNewPlatform] = useState<SocialPlatform>('instagram')
  const [newUrl, setNewUrl] = useState('')
  const [addError, setAddError] = useState<string>()

  const used = links.map((link) => link.platform)
  const ids = links.map((link) => link.social_link_id)
  const unused = SOCIAL_PLATFORMS.filter((platform) => !used.includes(platform))

  const openAdd = () => {
    setNewPlatform(unused[0] ?? 'instagram')
    setNewUrl('')
    setAddError(undefined)
    setAddOpen(true)
  }

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const urlError = validateSocialLinkUrl(newUrl)
    setAddError(urlError)
    if (urlError) {
      return
    }
    try {
      await createLink({ platform: newPlatform, url: newUrl.trim() }).unwrap()
      setAddOpen(false)
      showSuccess('Platform added')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleSave = async (link: SocialLink, platform: SocialPlatform, url: string) => {
    try {
      await updateLink({ social_link_id: link.social_link_id, platform, url }).unwrap()
      showSuccess('Saved')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (link: SocialLink) => {
    if (!(await confirmDelete(`The ${platformName(link.platform)} link will be deleted.`))) {
      return
    }
    try {
      await deleteLink(link.social_link_id).unwrap()
      showSuccess('Deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleReorder = async (newIds: number[]) => {
    try {
      await reorderLinks({ ids: newIds }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div className="info-card">
      <h5 className="info-card-title">Platforms</h5>
      <div className="info-card-text flex flex-wrap content-start justify-center gap-3 pt-2.5">
        {links.length === 0 && <div className="text-[#999] italic">No platforms yet.</div>}
        {links.map((link) => (
          <a
            key={link.social_link_id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={link.url}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-[#8b3dd8] shadow-[0_4px_10px_rgba(161,92,250,0.12)] transition hover:-translate-y-[3px]"
          >
            <Globe size={15} /> {platformName(link.platform)}
          </a>
        ))}
      </div>
      <CardActions onAdd={openAdd} onEdit={() => setManageOpen(true)} editLabel="Manage" />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Platform" centered>
        {unused.length === 0 ? (
          <p className="text-[#666]">Every platform has been added already.</p>
        ) : (
          <form onSubmit={handleAdd} noValidate>
            <label className="form-label font-semibold">Platform Name</label>
            <PlatformSelect value={newPlatform} used={used} onChange={setNewPlatform} />
            <label className="form-label mt-3 font-semibold">Link</label>
            <input className="form-control" placeholder="https://" value={newUrl} onChange={(event) => setNewUrl(event.target.value)} />
            {addError && <div className="form-error">{addError}</div>}
            <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isCreating}>
              Add Platform
            </button>
          </form>
        )}
      </Modal>

      <Modal open={manageOpen} onClose={() => setManageOpen(false)} title="Manage Platforms" size="lg">
        {links.length === 0 && <p className="text-[#999]">No platforms yet.</p>}
        {links.map((link, index) => (
          <SocialLinkRow
            key={`${link.social_link_id}-${link.platform}-${link.url}`}
            link={link}
            used={used}
            reorder={{ ids, index, onReorder: handleReorder, disabled: isReordering }}
            onSave={(platform, url) => handleSave(link, platform, url)}
            onDelete={() => handleDelete(link)}
          />
        ))}
      </Modal>
    </div>
  )
}
