import type { Channel } from '../chatApi'

interface ChannelListProps {
  channels: Channel[] | undefined
  activeChannelId: string | undefined
  isLoading: boolean
  onSelect: (id: string) => void
}

export default function ChannelList({ channels, activeChannelId, isLoading, onSelect }: ChannelListProps) {
  return (
    <aside className="channels" aria-labelledby="channels-title">
      <h2 id="channels-title">Каналы</h2>
      {isLoading && <p role="status">Загрузка каналов…</p>}
      {channels?.length === 0 && <p>Каналов пока нет.</p>}
      <ul>
        {channels?.map(({ id, name }) => (
          <li key={id}>
            <button type="button" aria-pressed={id === activeChannelId} onClick={() => onSelect(id)}>
              # {name}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
