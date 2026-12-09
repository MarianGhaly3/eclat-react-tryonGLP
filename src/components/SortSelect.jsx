import { SORT_OPTIONS } from '../utils/catalog'

export default function SortSelect({ value, onChange }) {
  return (
    <select className="select ml-auto" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Sort products">
      {SORT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
}
