import { useRef } from 'react'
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
      <summary ref={trigger} aria-label={`Управление каналом # ${channel.name}`}>⋮</summary>
      <div className="channel-menu-actions">
        <button type="button" onClick={() => showModal('rename')}>Переименовать</button>
        <button type="button" onClick={() => showModal('remove')}>Удалить</button>
      </div>
    </details>
  )
}

export default function ChannelList({ channels, activeChannelId, isLoading, canAdd, onSelect, onManage }: ChannelListProps) {
  return (
    <aside className="channels" aria-labelledby="channels-title">
      <div className="channels-heading">
        <h2 id="channels-title">Каналы</h2>
        <button type="button" aria-label="Добавить канал" onClick={() => onManage({ type: 'add' })} disabled={!canAdd}>
          +
        </button>
      </div>
      {isLoading && <p role="status">Загрузка каналов…</p>}
      {channels?.length === 0 && <p>Каналов пока нет.</p>}
      <ul>
        {channels?.map((channel) => (
          <li key={channel.id} className="channel-row">
            <button type="button" aria-pressed={channel.id === activeChannelId} onClick={() => onSelect(channel.id)}>
              # {channel.name}
            </button>
            {channel.removable && <ChannelMenu channel={channel} onManage={onManage} />}
          </li>
        ))}
      </ul>
    </aside>
  )
}
