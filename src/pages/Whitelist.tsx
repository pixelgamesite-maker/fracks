import { useState } from "react";
import WhitelistModal from "../components/WhitelistModal";

export default function WhitelistPage() {
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-screen flex items-center justify-center">
      {!open && (
        <div className="text-center">
          <button onClick={() => setOpen(true)} className="btn btn-primary text-base px-8 py-3.5">
            Get on the List
          </button>
        </div>
      )}
      <WhitelistModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
