"use client";

const SUGGESTED_EMOJIS = [
  "🍳", "🥐", "🥞", "🥗", "🌮", "🍜", "🍕", "🍝", "🍲", "🥘", "🐟", "🥩",
  "🍗", "🍛", "🧆", "🍱", "🍎", "🫐", "🥣", "🥙", "🍣", "🥦", "🍰", "🥕",
];

type EmojiPickerProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  suggestions?: readonly string[];
};

export function EmojiPicker({
  value,
  onChange,
  label = "Emoji de la recette",
  suggestions = SUGGESTED_EMOJIS,
}: EmojiPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={4}
        aria-label={label}
        placeholder="🍲"
        className="w-20 rounded-card border border-border-subtle px-3 py-2 text-center text-xl"
      />
      <div role="group" aria-label="Emojis suggérés" className="flex flex-wrap gap-1">
        {suggestions.map((emoji) => (
          <button
            type="button"
            key={emoji}
            onClick={() => onChange(emoji)}
            aria-label={`Choisir ${emoji}`}
            aria-pressed={value === emoji}
            className={`rounded-card p-1 text-lg hover:bg-cream ${value === emoji ? "bg-accent/30" : ""}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
