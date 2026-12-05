"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, ImagePlus, Loader2, Plus, Upload } from "lucide-react";
export type CustomMood = { id: string; name: string; baseMood: string };
export type PersonalForm = {
  roomId: string;
  title: string;
  artist: string;
  date: string;
  medium: string;
  note: string;
  file: File | null;
};
export function MoodForm({
  value,
  onChange,
  submit,
  busy,
  error,
  defaults,
}: {
  value: { name: string; baseMood: string };
  onChange: (v: { name: string; baseMood: string }) => void;
  submit: (e: FormEvent) => void;
  busy: boolean;
  error: string;
  defaults: string[];
}) {
  return (
    <>
      <p className="eyebrow">A FEELING ALL YOUR OWN</p>
      <h2>Make space for a new mood.</h2>
      <p className="modal-intro">
        Give it your own name. Choose a starting feeling to inspire the artwork
        you discover.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="mood-name">Your mood’s name</label>
        <input
          id="mood-name"
          placeholder="Golden-hour nostalgia"
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          maxLength={40}
          required
        />
        <label htmlFor="mood-base">Start with art that feels like</label>
        <div className="select-wrap">
          <select
            id="mood-base"
            value={value.baseMood}
            onChange={(e) => onChange({ ...value, baseMood: e.target.value })}
          >
            {defaults.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <ChevronDown size={17} />
        </div>
        <p className="field-help">
          Your mood stays private. You can use it for your rooms and add your
          own artwork.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button button-dark full" disabled={busy}>
          {busy ? <Loader2 className="spin" size={17} /> : <Plus size={17} />}
          Add my mood
        </button>
      </form>
    </>
  );
}
export function PersonalArtworkForm({
  value,
  onChange,
  submit,
  busy,
  error,
  rooms,
  createRoom,
}: {
  value: PersonalForm;
  onChange: (v: PersonalForm) => void;
  submit: (e: FormEvent) => void;
  busy: boolean;
  error: string;
  rooms: { id: string; name: string }[];
  createRoom: () => void;
}) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!value.file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(value.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value.file]);
  return (
    <>
      <p className="eyebrow">YOUR ART BELONGS HERE, TOO</p>
      <h2>Add a piece of your world.</h2>
      <p className="modal-intro">
        A painting, a photograph, something you made. Keep it in a private room,
        with the art you love.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="personal-image">Artwork image</label>
        <label className="file-picker" htmlFor="personal-image">
          <Upload size={22} />
          <strong>
            {value.file ? "Choose a different image" : "Choose an image"}
          </strong>
          <span>JPG, PNG, or WebP · up to 5 MB</span>
          <input
            id="personal-image"
            aria-label="Artwork image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) =>
              onChange({ ...value, file: e.target.files?.[0] || null })
            }
          />
        </label>
        {preview && (
          <div className="upload-preview">
            <img src={preview} alt="Preview of your selected artwork" />
            <span>{value.file?.name}</span>
          </div>
        )}
        <label htmlFor="personal-title">Title</label>
        <input
          id="personal-title"
          placeholder="A little piece of home"
          value={value.title}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
          maxLength={300}
          required
        />
        <label htmlFor="personal-artist">
          Artist <span>(optional)</span>
        </label>
        <input
          id="personal-artist"
          placeholder="You, or the artist’s name"
          value={value.artist}
          onChange={(e) => onChange({ ...value, artist: e.target.value })}
          maxLength={250}
        />
        <div className="form-columns">
          <div>
            <label htmlFor="personal-date">
              Year or date <span>(optional)</span>
            </label>
            <input
              id="personal-date"
              placeholder="2026"
              value={value.date}
              onChange={(e) => onChange({ ...value, date: e.target.value })}
              maxLength={150}
            />
          </div>
          <div>
            <label htmlFor="personal-medium">
              Medium <span>(optional)</span>
            </label>
            <input
              id="personal-medium"
              placeholder="Watercolor, photograph…"
              value={value.medium}
              onChange={(e) => onChange({ ...value, medium: e.target.value })}
              maxLength={500}
            />
          </div>
        </div>
        <label htmlFor="personal-room">Choose a room</label>
        <div className="select-wrap">
          <select
            id="personal-room"
            value={value.roomId}
            onChange={(e) => onChange({ ...value, roomId: e.target.value })}
            required
          >
            <option value="" disabled>
              Select a room
            </option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <ChevronDown size={17} />
        </div>
        <button type="button" className="text-button" onClick={createRoom}>
          <Plus size={14} />
          {rooms.length ? "Or make a new room" : "Create your first room"}
        </button>
        <label htmlFor="personal-note">
          What does it mean to you? <span>(optional)</span>
        </label>
        <textarea
          id="personal-note"
          value={value.note}
          onChange={(e) => onChange({ ...value, note: e.target.value })}
          rows={3}
          maxLength={2000}
          placeholder="A memory, a feeling, a story…"
        />
        <p className="field-help">
          Only you can see this upload and its notes. Add art you own or have
          permission to use.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button button-dark full"
          disabled={busy || !value.file || !value.roomId}
        >
          {busy ? (
            <Loader2 className="spin" size={17} />
          ) : (
            <ImagePlus size={17} />
          )}
          Add to my room
        </button>
      </form>
    </>
  );
}
