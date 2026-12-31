"use client";

import Image from "next/image";
import { SHIRT_DESIGNS, type Shirt } from "../../../lib/offgrid";

const photos: Record<Shirt["design"], string> = {
  "The Trailhead": "/offgrid-assets/shirts/trailhead-orange.webp",
  "Peach State Off-Road": "/offgrid-assets/shirts/peach-state-orange.webp",
};

export default function ShirtDesignPicker({
  design,
  onChange,
}: {
  design: Shirt["design"];
  onChange: (design: Shirt["design"]) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Choose a shirt design"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 12,
        marginBottom: 16,
      }}
    >
      {SHIRT_DESIGNS.map((option) => {
        const selected = option === design;
        return (
          <label
            key={option}
            style={{
              cursor: "pointer",
              border: selected ? "2px solid #ffd094" : "2px solid #677663",
              borderRadius: 12,
              padding: 10,
              background: "#263c2c",
              color: "#f6f2e8",
              minWidth: 0,
            }}
          >
            <Image
              src={photos[option]}
              width={1000}
              height={1208}
              alt={`Orange ${option} T-shirt product preview`}
              sizes="(max-width: 600px) 40vw, 300px"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                aspectRatio: "4 / 5",
                objectFit: "contain",
                backgroundColor: "#fff",
                borderRadius: 7,
              }}
            />
            <span style={{ display: "flex", alignItems: "flex-start", gap: 8, lineHeight: 1.3, overflowWrap: "anywhere" }}>
              <input
                type="radio"
                name="shirtDesign"
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                style={{ marginTop: 3, flexShrink: 0, accentColor: "#ffd094" }}
              />
              <span>{option}<small style={{ display: "block", marginTop: 2, color: "#f2d29e" }}>Orange · $25</small></span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
