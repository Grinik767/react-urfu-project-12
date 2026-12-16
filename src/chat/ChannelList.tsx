import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { Channel } from '../chatApi'
import type { ChannelModal } from '../chatStore'

interface ChannelListProps {
  channels: Channel[] | undefined
  activeChannelId: string | undefined
  isLoading: boolean
  canAdd: boolean
  onSelect: (id: string) => void
  onManage: (modal: ChannelModal) => void
}

function ChannelMenu({ channel, onManage }: {
  channel: Channel
  onManage: ChannelListProps['onManage']
}) {
  const { t } = useTranslation()
  const label = t('channels.displayName', { name: channel.name })
  const details = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const closeMenu = () => {
    trigger.current?.focus()
    if (details.current) details.current.open = false
  }

  const showModal = (type: 'rename' | 'remove') => {
    closeMenu()
    onManage({ type, channelId: channel.id })
  }

  return (
    <details
      ref={details}
      name="channel-actions"
      className="channel-menu"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.preventDefault()
          closeMenu()
        }
      }}
    >
      <summary ref={trigger} role="button" aria-label={t('channels.manage')} aria-description={label}>
        {t('channels.menuIcon')}
      </summary>
      <div className="channel-menu-actions">
        <button type="button" onClick={() => showModal('rename')}>{t('channels.rename')}</button>
        <button type="button" onClick={() => showModal('remove')}>{t('channels.remove')}</button>
      </div>
    </details>
  )
}

export default function ChannelList({ channels, activeChannelId, isLoading, canAdd, onSelect, onManage }: ChannelListProps) {
  const { t } = useTranslation()

  return (
    <aside className="channels" aria-labelledby="channels-title">
      <div className="channels-heading">
        <h2 id="channels-title">{t('channels.title')}</h2>
        <button type="button" title={t('channels.add')} onClick={() => onManage({ type: 'add' })} disabled={!canAdd}>
          {t('channels.addIcon')}
        </button>
      </div>
      {isLoading && <p role="status">{t('channels.loading')}</p>}
      {channels?.length === 0 && <p>{t('channels.empty')}</p>}
      <ul>
        {channels?.map((channel) => (
          <li key={channel.id} className="channel-row">
            <button type="button" aria-pressed={channel.id === activeChannelId} onClick={() => onSelect(channel.id)}>
              {t('channels.displayName', { name: channel.name })}
            </button>
            {channel.removable && <ChannelMenu channel={channel} onManage={onManage} />}
          </li>
        ))}
      </ul>
    </aside>
  )
}
