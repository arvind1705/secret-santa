import WinterVault from './WinterVault'
import { FeedEvent } from './MissionControl'

export default function Schematic({
  open = false,
  event = null,
}: {
  open?: boolean
  event?: number | null
}) {
  return (
    <div className="live-postcard">
      <WinterVault open={open} />
      {event !== null && <FeedEvent key={event} job={event} />}
    </div>
  )
}
