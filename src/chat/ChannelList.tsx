import { ActionIcon, Button, Flex, Group, Menu, ScrollArea, Text, Title } from '@mantine/core'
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

  return (
    <Menu position="bottom-end" shadow="md">
      <Menu.Target>
        <ActionIcon variant="subtle" color="gray" aria-label={t('channels.manage')} aria-description={label}>
          {t('channels.menuIcon')}
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => onManage({ type: 'rename', channelId: channel.id })}>{t('channels.rename')}</Menu.Item>
        <Menu.Item color="red" onClick={() => onManage({ type: 'remove', channelId: channel.id })}>{t('channels.remove')}</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}

export default function ChannelList({ channels, activeChannelId, isLoading, canAdd, onSelect, onManage }: ChannelListProps) {
  const { t } = useTranslation()

  return (
    <Flex component="aside" aria-labelledby="channels-title" direction="column" bg="gray.0" w={{ base: '100%', sm: 216 }} flex="0 0 auto" mih={0}>
      <Group justify="space-between" px="sm" py="xs" wrap="nowrap">
        <Title order={2} id="channels-title" size="h4">{t('channels.title')}</Title>
        <ActionIcon variant="light" title={t('channels.add')} onClick={() => onManage({ type: 'add' })} disabled={!canAdd}>
          {t('channels.addIcon')}
        </ActionIcon>
      </Group>
      {isLoading && <Text p="sm" size="sm" role="status">{t('channels.loading')}</Text>}
      {channels?.length === 0 && <Text p="sm" size="sm">{t('channels.empty')}</Text>}
      <ScrollArea.Autosize type="auto" scrollbars="y" offsetScrollbars mah={{ base: 112, sm: '100%' }} mih={0}>
        <Flex component="ul" role="list" direction="column" gap={4} m={0} px="xs" pb="xs">
          {channels?.map((channel) => {
            const name = t('channels.displayName', { name: channel.name })
            const selected = channel.id === activeChannelId
            return (
              <Flex component="li" key={channel.id} gap={4} align="center" miw={0}>
                <Button
                  flex={1}
                  miw={0}
                  justify="flex-start"
                  variant={selected ? 'filled' : 'subtle'}
                  color={selected ? 'blue' : 'gray'}
                  size="compact-md"
                  leftSection={<Text span inherit aria-hidden="true">{t('channels.prefix')}</Text>}
                  aria-label={name}
                  aria-pressed={selected}
                  title={name}
                  onClick={() => onSelect(channel.id)}
                >
                  <Text span inherit truncate>{channel.name}</Text>
                </Button>
                {channel.removable && <ChannelMenu channel={channel} onManage={onManage} />}
              </Flex>
            )
          })}
        </Flex>
      </ScrollArea.Autosize>
    </Flex>
  )
}
