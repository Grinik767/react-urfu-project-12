import { Center, Paper, Stack, Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'

export default function AuthPanel({ title, children, footer }: {
  title: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <Center mih="calc(100dvh - var(--app-shell-header-height))" p="md">
      <Paper component="section" withBorder shadow="sm" radius="md" p={{ base: 'md', sm: 'xl' }} w="100%" maw={440}>
        <Stack gap="lg">
          <Title order={1} size="h2" ta="center">{title}</Title>
          {children}
          <Text size="sm" ta="center" c="dimmed">{footer}</Text>
        </Stack>
      </Paper>
    </Center>
  )
}
