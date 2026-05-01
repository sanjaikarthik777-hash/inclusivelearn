import { useAccessibility } from '../../contexts/AccessibilityContext'
import { useToast } from '../../contexts/ToastContext'

const MODES = [
  { key: 'deafMode', icon: '🤟', label: 'Deaf Mode' },
  { key: 'blindMode', icon: '👁', label: 'Blind Mode' },
  { key: 'highContrast', icon: '◑', label: 'High Contrast' },
  { key: 'largeFont', icon: 'Aᴬ', label: 'Large Font' },
]

export default function AccessibilityToolbar() {
  const access = useAccessibility()
  const toast = useToast()

  const handleToggle = (mode, label) => {
    access.toggle(mode)
    toast.show(`${label} ${!access[mode] ? 'enabled' : 'disabled'}`, 'info')
  }

  return (
    <div className="accessibility-toolbar">
      {MODES.map(({ key, icon, label }) => (
        <button
          key={key}
          className={`access-btn${access[key] ? ' active' : ''}`}
          onClick={() => handleToggle(key, label)}
        >
          {icon}
          <span className="tooltip">{label}</span>
        </button>
      ))}
    </div>
  )
}
