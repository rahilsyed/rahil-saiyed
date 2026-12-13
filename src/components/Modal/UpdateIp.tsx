import React from 'react'
import type { Visitor } from '../../utilities/visitor';

type UpdateIp = {
  onCancel: () => void;
  onConfirm: (lat: string, long: string) => void;
  visitor: Visitor | null
}
const UpdateIp = ({ onCancel, onConfirm, visitor }: UpdateIp) => {
  if (!visitor) return null;

  const [lat, setLat] = React.useState(visitor.location?.lat as string ??  "");
  const [long, setLong] = React.useState(visitor.location?.long as string ?? "");
  const handleSubmit = (e: React.FormEvent) => {
    console.log("clicked");

    e.preventDefault();
    if (!lat || !long) return;
    onConfirm(lat, long)
  }
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--bg)] border border-[var(--line-strong)] rounded-sm p-6 max-w-sm w-full">
        <div className='flex justify-end cursor-pointer'>
          <span onClick={onCancel}>x</span>
        </div>
        <div className="font-mono text-[13px] text-[var(--text-primary)] mb-1">{`${visitor.location ? "Update Ip address" : "Add Ip Address"}`}</div>
        <form action="" onSubmit={handleSubmit}>
          <div className="flex gap-3 mb-3">
            <input
              type='text'
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder='Latitude'
              className="flex-1 border border-[var(--line-strong)] rounded-sm px-3 py-2 font-mono text-[12px] text-[var(--text-dim)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--cyan)] focus:text-[var(--cyan)] focus:outline-none"
            />
            <input
              type='text'
              value={long}
              onChange={(e) => setLong(e.target.value)}
              placeholder="Longitude"
              className="flex-1 border border-[var(--line-strong)] rounded-sm px-3 py-2 font-mono text-[12px] text-[var(--text-dim)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--cyan)] focus:text-[var(--cyan)] focus:outline-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 border border-[var(--line-strong)] rounded-sm px-3 py-2 font-mono text-[12px] uppercase tracking-widest text-[var(--text-dim)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
            >
              {visitor.location ? "Update" : "Add"}
            </button>

          </div>
        </form>

      </div>
    </div>
  )
}

export default UpdateIp