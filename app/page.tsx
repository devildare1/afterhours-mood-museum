"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ImagePlus,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Flower2,
  Grid2X2,
  Leaf,
  Loader2,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Waves,
  X,
  Pencil,
  Heart,
  LogOut,
  Maximize2,
} from "lucide-react";
import { collection, featuredArtwork, type Artwork } from "@/lib/collection";

import {
  MoodForm,
  PersonalArtworkForm,
  type CustomMood,
  type PersonalForm,
} from "@/components/personal-tools";

type SavedArtwork = Artwork & { id: string; note: string; addedAt: string };
type Room = {
  id: string;
  name: string;
  description: string;
  mood: string;
  createdAt: string;
  artworks: SavedArtwork[];
};
type User = { name: string; email: string };
type View = "discover" | "rooms" | "about";
const defaultMoods = ["Stillness", "Wanderlust", "Wonder", "Melancholy", "Joy"];
const moodIcons = [Leaf, Waves, Sparkles, Moon, Sun];
const moodLines: Record<string, string> = {
  Stillness: "A little space to exhale.",
  Wanderlust: "Somewhere you haven’t been. Yet.",
  Wonder: "Let the familiar feel unfamiliar.",
  Melancholy: "For the beauty in feeling everything.",
  Joy: "Small things. Wide-open hearts.",
};

async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    ...(body !== undefined
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const data = (await response.json()) as Record<string, unknown>;
  if (!response.ok)
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "Something went wrong. Please try again.",
    );
  return data as T;
}

function Modal({
  title,
  children,
  close,
  wide = false,
  dark = false,
  artwork = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  dark?: boolean;
  artwork?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = original;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "wide" : ""} ${dark ? "dark" : ""} ${artwork ? "artwork-modal" : ""}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        closeRef.current();
      }}
      onClick={(e) => {
        if (e.target === ref.current) closeRef.current();
      }}
    >
      <div className="modal-content">
        <button
          className="icon-button modal-close"
          aria-label="Close dialog"
          onClick={close}
        >
          <X size={22} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function ArtCard({
  art,
  open,
  save,
  saved,
}: {
  art: Artwork;
  open: () => void;
  save: () => void;
  saved: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <article className="art-card">
      <div className="art-image-wrap">
        <button
          className="art-open"
          onClick={open}
          aria-label={`View ${art.title}`}
        >
          {failed ? (
            <div className="image-unavailable">
              <Flower2 size={40} />
              <span>There’s a story here.</span>
              <small>Image unavailable</small>
            </div>
          ) : (
            <img
              src={art.image}
              alt={art.title}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          )}
          <span className="view-art">
            A closer look <Maximize2 size={14} />
          </span>
        </button>
        <button
          className={`save-art ${saved ? "is-saved" : ""}`}
          onClick={save}
          aria-label={`${saved ? "Saved; save" : "Save"} ${art.title} to a room`}
        >
          <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="art-caption">
        <button onClick={open}>
          <h3>{art.title}</h3>
        </button>
        <p>{art.artist || "Artist unknown"}</p>
        <span>
          {[art.date, art.source === "personal" ? "Your art" : ""]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    </article>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("discover");
  const [mood, setMood] = useState("All moods");
  const [customMoods, setCustomMoods] = useState<CustomMood[]>([]);
  const [moodsError, setMoodsError] = useState("");
  const [moodForm, setMoodForm] = useState<{
    name: string;
    baseMood: string;
  } | null>(null);
  const [personalForm, setPersonalForm] = useState<PersonalForm | null>(null);
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Artwork[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState("");
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Artwork | null>(null);
  const [saveArt, setSaveArt] = useState<Artwork | null>(null);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [note, setNote] = useState("");
  const [roomForm, setRoomForm] = useState<{
    id?: string;
    name: string;
    description: string;
    mood: string;
  } | null>(null);
  const [authModal, setAuthModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Room | null>(null);
  const [editNote, setEditNote] = useState<{
    room: Room;
    art: SavedArtwork;
    note: string;
  } | null>(null);
  const [focusArt, setFocusArt] = useState<Artwork | null>(null);
  const [seconds, setSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");
  const searchSeq = useRef(0);
  const activeRoom = rooms.find((r) => r.id === activeRoomId);
  const moods = [
    ...new Set([
      ...defaultMoods,
      ...customMoods.map((m) => m.name),
      ...rooms.map((r) => r.mood),
    ]),
  ];
  const savedIds = new Set(
    rooms.flatMap((r) => r.artworks.map((a) => a.objectId)),
  );

  async function refreshRooms() {
    setRoomsLoading(true);
    setRoomsError("");
    try {
      const result = await api<{ rooms: Room[] }>("/api/rooms");
      setRooms(result.rooms);
    } catch (e) {
      setRoomsError((e as Error).message);
    } finally {
      setRoomsLoading(false);
    }
  }
  async function refreshMoods() {
    setMoodsError("");
    try {
      const result = await api<{ moods: CustomMood[] }>("/api/moods");
      setCustomMoods(result.moods);
    } catch (e) {
      setMoodsError((e as Error).message);
    }
  }
  function beginMood() {
    setFormError("");
    if (!user) {
      setAuthModal(true);
      return;
    }
    setMoodForm({
      name: "",
      baseMood: defaultMoods.includes(mood) ? mood : "Stillness",
    });
  }
  function beginPersonalArt() {
    setFormError("");
    if (!user) {
      setAuthModal(true);
      return;
    }
    setPersonalForm({
      roomId: activeRoomId || rooms[0]?.id || "",
      title: "",
      artist: "",
      date: "",
      medium: "",
      note: "",
      file: null,
    });
  }
  async function submitMood(e: FormEvent) {
    e.preventDefault();
    if (!moodForm) return;
    setBusy(true);
    setFormError("");
    try {
      const result = await api<{ mood: CustomMood }>(
        "/api/moods",
        "POST",
        moodForm,
      );
      setCustomMoods((prev) => [...prev, result.mood]);
      setRoomForm((prev) =>
        prev ? { ...prev, mood: result.mood.name } : prev,
      );
      setMoodForm(null);
      clearSearch();
      setMood(result.mood.name);
      setToast("A new mood, entirely yours.");
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function submitPersonalArt(e: FormEvent) {
    e.preventDefault();
    if (!personalForm?.file) return;
    setBusy(true);
    setFormError("");
    try {
      if (personalForm.file.size > 5 * 1024 * 1024)
        throw new Error("Choose an image smaller than 5 MB.");
      const form = new FormData();
      form.set("image", personalForm.file);
      for (const key of ["title", "artist", "date", "medium", "note"] as const)
        form.set(key, personalForm[key]);
      const response = await fetch(
        `/api/rooms/${personalForm.roomId}/personal-artworks`,
        { method: "POST", body: form },
      );
      if (response.status === 413)
        throw new Error("Choose an image smaller than 5 MB.");
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok)
        throw new Error(
          data.error || "The image couldn’t be uploaded. Please try again.",
        );
      await refreshRooms();
      setView("rooms");
      setActiveRoomId(personalForm.roomId);
      setPersonalForm(null);
      setToast("Your art has found a home.");
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let live = true;
    api<{ user: User | null }>("/api/me")
      .then((data) => {
        if (live) {
          setUser(data.user);
          if (data.user) {
            void refreshRooms();
            void refreshMoods();
          }
        }
      })
      .catch(() => {
        if (live)
          setRoomsError(
            "We couldn’t check your sign-in. Refresh to try again.",
          );
      })
      .finally(() => {
        if (live) setAuthLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!focusArt || !timerRunning || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [focusArt, timerRunning, seconds]);

  function navigate(next: View) {
    setView(next);
    setActiveRoomId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function beginSave(art: Artwork) {
    setDetail(null);
    setFormError("");
    if (!user) {
      setAuthModal(true);
      return;
    }
    setSaveArt(art);
    setSelectedRoom(rooms[0]?.id || "");
    setNote("");
  }
  function beginRoom() {
    setFormError("");
    if (!user) {
      setAuthModal(true);
      return;
    }
    setRoomForm({
      name: "",
      description: "",
      mood: moods.includes(mood) ? mood : "Stillness",
    });
  }
  function beginFocus(art: Artwork) {
    setDetail(null);
    setSeconds(60);
    setTimerRunning(true);
    setFocusArt(art);
  }
  async function search(e?: FormEvent, offset = 0) {
    e?.preventDefault();
    const term = offset ? searchTerm : query.trim();
    if (!term) {
      clearSearch();
      return;
    }
    const seq = ++searchSeq.current;
    setSearchTerm(term);
    setSearchLoading(true);
    setSearchError("");
    setMood("All moods");
    if (!offset) setSearchResults([]);
    try {
      const result = await api<{
        artworks: Artwork[];
        nextOffset: number | null;
      }>(`/api/collection?q=${encodeURIComponent(term)}&offset=${offset}`);
      if (seq !== searchSeq.current) return;
      setSearchResults((prev) =>
        offset
          ? [
              ...prev,
              ...result.artworks.filter(
                (a) => !prev.some((p) => p.objectId === a.objectId),
              ),
            ]
          : result.artworks,
      );
      setNextOffset(result.nextOffset);
    } catch (e) {
      if (seq === searchSeq.current) {
        setSearchError((e as Error).message);
        if (!offset) setSearchResults([]);
        setNextOffset(null);
      }
    } finally {
      if (seq === searchSeq.current) setSearchLoading(false);
    }
  }
  function clearSearch() {
    searchSeq.current++;
    setQuery("");
    setSearchTerm("");
    setSearchResults([]);
    setSearchError("");
    setSearchLoading(false);
    setNextOffset(null);
  }
  async function submitRoom(e: FormEvent) {
    e.preventDefault();
    if (!roomForm) return;
    setBusy(true);
    setFormError("");
    try {
      const { room } = await api<{ room: Room }>(
        roomForm.id ? `/api/rooms/${roomForm.id}` : "/api/rooms",
        roomForm.id ? "PATCH" : "POST",
        roomForm,
      );
      setRooms((prev) =>
        roomForm.id
          ? prev.map((r) => (r.id === room.id ? room : r))
          : [room, ...prev],
      );
      setRoomForm(null);
      setToast(roomForm.id ? "Room updated." : "A new room, just for you.");
      if (!saveArt && !personalForm) {
        setView("rooms");
        setActiveRoomId(room.id);
      } else if (personalForm)
        setPersonalForm({ ...personalForm, roomId: room.id });
      else setSelectedRoom(room.id);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function submitSave(e: FormEvent) {
    e.preventDefault();
    if (!saveArt || !selectedRoom) return;
    setBusy(true);
    setFormError("");
    try {
      await api(`/api/rooms/${selectedRoom}/artworks`, "POST", {
        ...(saveArt.source === "personal"
          ? { personalArtworkId: saveArt.id }
          : saveArt),
        note,
      });
      await refreshRooms();
      setSaveArt(null);
      setToast("A little piece of you, saved.");
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function deleteRoom() {
    if (!confirmDelete) return;
    setBusy(true);
    setFormError("");
    try {
      await api(`/api/rooms/${confirmDelete.id}`, "DELETE");
      setRooms((prev) => prev.filter((r) => r.id !== confirmDelete.id));
      setActiveRoomId(null);
      setConfirmDelete(null);
      setToast("Room deleted.");
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function removeArt(room: Room, art: SavedArtwork) {
    setBusy(true);
    try {
      await api(`/api/rooms/${room.id}/artworks/${art.id}`, "DELETE");
      setRooms((prev) =>
        prev.map((r) =>
          r.id === room.id
            ? { ...r, artworks: r.artworks.filter((a) => a.id !== art.id) }
            : r,
        ),
      );
      setToast("Artwork removed from this room.");
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function saveNote(e: FormEvent) {
    e.preventDefault();
    if (!editNote) return;
    setBusy(true);
    setFormError("");
    try {
      await api(
        `/api/rooms/${editNote.room.id}/artworks/${editNote.art.id}`,
        "PATCH",
        { note: editNote.note },
      );
      setRooms((prev) =>
        prev.map((r) =>
          r.id === editNote.room.id
            ? {
                ...r,
                artworks: r.artworks.map((a) =>
                  a.id === editNote.art.id ? { ...a, note: editNote.note } : a,
                ),
              }
            : r,
        ),
      );
      setEditNote(null);
      setToast("Your thought, kept.");
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const personalMap = new Map<number, Artwork>();
  rooms.forEach((room) =>
    room.artworks
      .filter((a) => a.source === "personal")
      .forEach((art) => {
        const previous = personalMap.get(art.objectId);
        personalMap.set(art.objectId, {
          ...art,
          moods: [...new Set([...(previous?.moods || []), room.mood])],
        });
      }),
  );
  const personalPieces = [...personalMap.values()];
  const inspiredBy = customMoods.find((m) => m.name === mood)?.baseMood || mood;
  const displayed = searchTerm
    ? searchResults
    : mood === "All moods"
      ? [...personalPieces, ...collection]
      : [
          ...personalPieces.filter((a) => a.moods.includes(mood)),
          ...collection.filter((a) => a.moods.includes(inspiredBy)),
        ];

  return (
    <div className="site-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="announcement">
        <Moon size={13} />
        <span>THE WORLD CAN WAIT A LITTLE.</span>
        <span className="announcement-end">STAY CURIOUS. TAKE YOUR TIME.</span>
      </div>
      <header className="header">
        <button
          className="wordmark"
          onClick={() => navigate("discover")}
          aria-label="Afterhours home"
        >
          <span className="logo-mark">
            <Moon size={26} />
            <Sparkles size={12} />
          </span>
          afterhours<span className="wordmark-period">.</span>
        </button>
        <nav aria-label="Main navigation">
          <button
            className={view === "discover" ? "active" : ""}
            onClick={() => navigate("discover")}
          >
            Discover
          </button>
          <button
            className={view === "rooms" ? "active" : ""}
            onClick={() => navigate("rooms")}
          >
            My rooms{" "}
            {rooms.length > 0 && (
              <span className="nav-count">{rooms.length}</span>
            )}
          </button>
          <button
            className={view === "about" ? "active" : ""}
            onClick={() => navigate("about")}
          >
            Our little idea
          </button>
        </nav>
        <div className="account">
          {authLoading ? (
            <Loader2 size={19} className="spin" />
          ) : user ? (
            <>
              <span className="avatar" title={user.email}>
                {(user.name || user.email)[0].toUpperCase()}
              </span>
              <a
                className="signout"
                href="/signout-with-chatgpt?return_to=%2F"
                target="_top"
                aria-label="Sign out"
              >
                <LogOut size={18} />
              </a>
            </>
          ) : (
            <a
              className="button button-outline sign-in"
              href="/signin-with-chatgpt?return_to=%2F"
              target="_top"
            >
              Come on in <span className="mini-star">✳</span>
            </a>
          )}
        </div>
      </header>

      <main id="main">
        {view === "discover" && (
          <>
            <section className="hero" aria-labelledby="hero-title">
              <div className="hero-copy">
                <p className="eyebrow">
                  <span className="tiny-line" /> YOUR VERY OWN CORNER OF THE ART
                  WORLD
                </p>
                <h1 id="hero-title">
                  A museum for
                  <br />
                  your <em>moods.</em>
                  <span className="hero-flower" aria-hidden="true">
                    ✳
                  </span>
                </h1>
                <p className="hero-description">
                  Some art makes you feel something.
                  <br />
                  Keep it close. Make a room for it.
                </p>
                <button
                  className="button button-dark"
                  onClick={() =>
                    document
                      .getElementById("collection")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Find your next feeling <Sparkles size={17} />
                </button>
                <div className="hero-footnote">
                  <span className="handwritten">No art degree required.</span>
                  <span>Just a little curiosity.</span>
                </div>
              </div>
              <div className="hero-art">
                <button
                  className="hero-art-button"
                  onClick={() => setDetail(featuredArtwork)}
                  aria-label={`Explore ${featuredArtwork.title}`}
                >
                  <img
                    src={featuredArtwork.image}
                    alt={featuredArtwork.title}
                    fetchPriority="high"
                  />
                  <span className="art-texture" />
                </button>
                <div className="art-invitation">
                  <span className="invitation-sun" aria-hidden="true">
                    ✺
                  </span>
                  <p>
                    Less scrolling.
                    <br />
                    <em>More feeling.</em>
                  </p>
                </div>
                <div className="hero-art-caption">
                  <span>
                    {featuredArtwork.title}
                    <br />
                    <small>
                      {featuredArtwork.artist}, {featuredArtwork.date}
                    </small>
                  </span>
                  <button
                    className="icon-button"
                    onClick={() => setDetail(featuredArtwork)}
                    aria-label="View featured artwork"
                  >
                    <Maximize2 size={18} />
                  </button>
                </div>
              </div>
            </section>
            <div className="manifesto-strip">
              <span>A collection of feelings, disguised as art.</span>
              <span>
                <span className="mini-star">✳</span> REAL ART. YOUR
                PERSPECTIVE.
              </span>
              <span>From The Met, with love.</span>
            </div>
            <section
              className="collection-section"
              id="collection"
              aria-labelledby="collection-title"
            >
              <div className="section-top">
                <div>
                  <p className="eyebrow">FOLLOW A FEELING</p>
                  <h2 id="collection-title">
                    What’s your kind of <em>today?</em>
                  </h2>
                </div>
                <form className="search-box" onSubmit={(e) => void search(e)}>
                  <Search size={19} />
                  <input
                    aria-label="Search The Met collection"
                    placeholder="An artist, a place, a little something…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    maxLength={100}
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={clearSearch}
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="search-submit"
                    aria-label="Search artworks"
                  >
                    <span>Find</span>
                  </button>
                </form>
              </div>
              <div className="mood-row" aria-label="Filter by mood">
                <button
                  className={`mood-pill ${mood === "All moods" && !searchTerm ? "selected" : ""}`}
                  onClick={() => {
                    clearSearch();
                    setMood("All moods");
                  }}
                >
                  <Grid2X2 size={17} />
                  All moods
                </button>
                {moods.map((m, i) => {
                  const Icon = moodIcons[i] || Flower2;
                  return (
                    <button
                      key={m}
                      className={`mood-pill ${mood === m && !searchTerm ? "selected" : ""}`}
                      onClick={() => {
                        clearSearch();
                        setMood(m);
                      }}
                    >
                      <Icon size={17} />
                      {m}
                    </button>
                  );
                })}
                <button className="mood-pill add-mood" onClick={beginMood}>
                  <Plus size={17} />
                  Add a mood
                </button>
              </div>
              {moodsError && (
                <div className="notice error" role="alert">
                  <p>Your custom moods couldn’t be loaded.</p>
                  <button onClick={() => void refreshMoods()}>Try again</button>
                </div>
              )}
              <div className="results-label">
                <p>
                  {searchTerm ? (
                    <>
                      Found along the way: <strong>“{searchTerm}”</strong>
                    </>
                  ) : mood === "All moods" ? (
                    <>
                      A few things that might <em>move you.</em>
                    </>
                  ) : (
                    moodLines[mood] ||
                    `Your ${mood.toLowerCase()} mood, inspired by ${inspiredBy.toLowerCase()}.`
                  )}
                </p>
                <span>
                  {searchLoading
                    ? "LOOKING AROUND…"
                    : `${displayed.length} WORKS ${searchTerm ? "FOUND" : "TO GET LOST IN"}`}
                </span>
              </div>
              {searchError && (
                <div className="notice error" role="alert">
                  <p>{searchError}</p>
                  <button onClick={() => void search()}>Try again</button>
                  <button onClick={clearSearch}>Back to the collection</button>
                </div>
              )}
              {searchLoading && displayed.length === 0 ? (
                <div className="loading-state">
                  <Loader2 className="spin" size={28} />
                  <p>Wandering through The Met…</p>
                </div>
              ) : displayed.length === 0 && !searchError ? (
                <div className="empty-state">
                  <Search size={30} />
                  <h3>No open images in this batch.</h3>
                  <p>
                    Some museum records don’t include public-domain images.
                    <br />
                    {nextOffset !== null
                      ? "Try another search or browse the next batch below."
                      : "Try a different artist, subject, or place."}
                  </p>
                </div>
              ) : (
                <div className="art-grid">
                  {displayed.map((art) => (
                    <ArtCard
                      key={art.objectId}
                      art={art}
                      open={() => setDetail(art)}
                      save={() => beginSave(art)}
                      saved={savedIds.has(art.objectId)}
                    />
                  ))}
                </div>
              )}
              {searchTerm && nextOffset !== null && !searchError && (
                <div className="load-more">
                  <button
                    className="button button-outline"
                    disabled={searchLoading}
                    onClick={() => void search(undefined, nextOffset)}
                  >
                    {searchLoading ? (
                      <Loader2 className="spin" size={16} />
                    ) : (
                      <Plus size={16} />
                    )}
                    Wander a little further
                  </button>
                </div>
              )}
            </section>
            <section className="slow-banner">
              <div className="slow-symbol">
                <Clock3 size={34} />
                <span aria-hidden="true">✧</span>
              </div>
              <div>
                <p className="eyebrow">AN EXPERIMENT IN PAYING ATTENTION</p>
                <h2>
                  What if you stayed a <em>little longer?</em>
                </h2>
                <p>
                  One artwork. One minute. Nothing else asking for your
                  attention.
                </p>
              </div>
              <button
                className="button button-outline"
                onClick={() =>
                  beginFocus(
                    collection[Math.floor(Math.random() * collection.length)],
                  )
                }
              >
                Take a quiet minute <Clock3 size={17} />
              </button>
            </section>
          </>
        )}
        {view === "rooms" && (
          <section className="rooms-section">
            {activeRoom ? (
              <>
                <button
                  className="back-link"
                  onClick={() => setActiveRoomId(null)}
                >
                  <ChevronLeft size={17} />
                  All my rooms
                </button>
                <div className="room-detail-heading">
                  <div>
                    <p className="eyebrow">
                      A ROOM FOR {activeRoom.mood.toUpperCase()}
                    </p>
                    <h1>{activeRoom.name}</h1>
                    <p>
                      {activeRoom.description ||
                        "A small collection of things that feel like you."}
                    </p>
                  </div>
                  <div className="room-actions">
                    <button
                      className="button button-dark"
                      onClick={beginPersonalArt}
                    >
                      <ImagePlus size={17} />
                      Add your art
                    </button>
                    <button
                      className="button button-outline"
                      onClick={() => {
                        setFormError("");
                        setRoomForm({
                          id: activeRoom.id,
                          name: activeRoom.name,
                          description: activeRoom.description,
                          mood: activeRoom.mood,
                        });
                      }}
                    >
                      <Pencil size={16} />
                      Edit room
                    </button>
                    <button
                      className="icon-button"
                      aria-label="Delete room"
                      onClick={() => {
                        setFormError("");
                        setConfirmDelete(activeRoom);
                      }}
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </div>
                {activeRoom.artworks.length === 0 ? (
                  <div className="empty-state room-empty">
                    <Flower2 size={42} />
                    <h2>Every room starts with a feeling.</h2>
                    <p>Find a piece that speaks to you and save it here.</p>
                    <button
                      className="button button-dark"
                      onClick={() => navigate("discover")}
                    >
                      Discover some art <Sparkles size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="art-grid saved-grid">
                    {activeRoom.artworks.map((art) => (
                      <div className="saved-work" key={art.id}>
                        <ArtCard
                          art={art}
                          open={() => setDetail(art)}
                          save={() => beginSave(art)}
                          saved={true}
                        />
                        <div className="curator-note">
                          <p className="eyebrow">IN YOUR WORDS</p>
                          {art.note ? (
                            <p className="note-text">“{art.note}”</p>
                          ) : (
                            <p className="note-placeholder">
                              What made you pause?
                            </p>
                          )}
                          <div>
                            <button
                              onClick={() => {
                                setFormError("");
                                setEditNote({
                                  room: activeRoom,
                                  art,
                                  note: art.note,
                                });
                              }}
                            >
                              <Pencil size={13} />
                              {art.note ? "Edit thought" : "Leave a thought"}
                            </button>
                            <button
                              className="remove-button"
                              disabled={busy}
                              aria-label={`Remove ${art.title} from room`}
                              onClick={() => void removeArt(activeRoom, art)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="rooms-heading">
                  <div>
                    <p className="eyebrow">COLLECT WHAT MOVES YOU</p>
                    <h1>
                      Your rooms.
                      <br />
                      <em>Your little universe.</em>
                    </h1>
                    <p>
                      No right way to curate. Just follow what feels like you.
                    </p>
                  </div>
                  <div className="rooms-tools">
                    <button
                      className="button button-outline"
                      onClick={beginPersonalArt}
                    >
                      <ImagePlus size={17} />
                      Add your art
                    </button>
                    <button className="button button-dark" onClick={beginRoom}>
                      <Plus size={17} />
                      Make a room
                    </button>
                  </div>
                </div>
                {!user && !authLoading ? (
                  <div className="empty-state room-empty">
                    <Bookmark size={38} />
                    <h2>A place for the art you love.</h2>
                    <p>
                      Sign in to create private rooms, save your finds,
                      <br />
                      and keep the thoughts they leave behind.
                    </p>
                    <a
                      className="button button-dark"
                      href="/signin-with-chatgpt?return_to=%2F"
                      target="_top"
                    >
                      Sign in with ChatGPT <Sparkles size={16} />
                    </a>
                  </div>
                ) : roomsLoading ? (
                  <div className="loading-state">
                    <Loader2 className="spin" />
                    <p>Opening your rooms…</p>
                  </div>
                ) : roomsError ? (
                  <div className="notice error" role="alert">
                    <p>{roomsError}</p>
                    <button onClick={() => void refreshRooms()}>
                      Try again
                    </button>
                  </div>
                ) : rooms.length === 0 ? (
                  <div className="empty-state room-empty">
                    <Flower2 size={42} />
                    <h2>An empty room is a possibility.</h2>
                    <p>
                      “Things that feel like Sunday.” “Somewhere I’d rather be.”
                      <br />
                      Give your first room a name. Let the art find its way in.
                    </p>
                    <button className="button button-dark" onClick={beginRoom}>
                      <Plus size={17} />
                      Create your first room
                    </button>
                  </div>
                ) : (
                  <div className="room-grid">
                    {rooms.map((room) => (
                      <button
                        className={`room-card room-mood-${room.mood.toLowerCase()}`}
                        key={room.id}
                        onClick={() => setActiveRoomId(room.id)}
                      >
                        <div
                          className={`room-preview ${room.artworks.length === 0 ? "no-art" : ""}`}
                        >
                          {room.artworks.length ? (
                            room.artworks
                              .slice(0, 3)
                              .map((a) => (
                                <img
                                  key={a.id}
                                  src={a.image}
                                  alt=""
                                  loading="lazy"
                                />
                              ))
                          ) : (
                            <>
                              <Flower2 size={58} />
                              <span>Room to feel something.</span>
                            </>
                          )}
                        </div>
                        <div className="room-card-info">
                          <span className="room-mood">{room.mood}</span>
                          <h2>{room.name}</h2>
                          <p>
                            {room.description ||
                              "Your very own corner of the art world."}
                          </p>
                          <span className="room-count">
                            {room.artworks.length}{" "}
                            {room.artworks.length === 1 ? "work" : "works"}{" "}
                            collected
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}
        {view === "about" && (
          <section className="about-section">
            <p className="eyebrow">OUR LITTLE IDEA</p>
            <h1>
              Art isn’t just something
              <br />
              you look at.
              <br />
              <em>It’s somewhere you go.</em>
            </h1>
            <div className="about-layout">
              <div className="about-art">
                <img
                  src={collection[2]?.image || featuredArtwork.image}
                  alt={collection[2]?.title || featuredArtwork.title}
                />
              </div>
              <div className="about-copy">
                <h2>
                  A quieter corner
                  <br />
                  of the internet.
                </h2>
                <p>
                  Afterhours is a personal museum for the things you can’t quite
                  put into words. A painting that feels like an old friend. A
                  landscape that feels like leaving. A tiny detail that makes an
                  ordinary day a little less ordinary.
                </p>
                <p>
                  Explore real public-domain art from The Metropolitan Museum of
                  Art. Save the pieces that move you into rooms of your own, and
                  leave a few words about why.
                </p>
                <p>
                  Our mood labels are invitations, not art history. You get to
                  decide what a work means to you.
                </p>
                <p>There’s no perfect collection. There’s just yours.</p>
                <button
                  className="button button-dark"
                  onClick={() => navigate("discover")}
                >
                  Find your first feeling <Heart size={17} />
                </button>
                <a
                  className="source-link"
                  href="https://metmuseum.github.io/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Made possible by The Met’s Open Access collection
                </a>
              </div>
            </div>
          </section>
        )}
      </main>
      <footer>
        <div>
          <button className="footer-logo" onClick={() => navigate("discover")}>
            afterhours.
          </button>
          <span>A little art. A little more you.</span>
        </div>
        <p>
          Museum art courtesy of The Metropolitan Museum of Art.
          <br />
          Personal uploads belong to their creators.
        </p>
        <button onClick={() => navigate("about")}>
          Stay a little curious <span aria-hidden="true">✳</span>
        </button>
      </footer>

      {detail && (
        <Modal title={detail.title} close={() => setDetail(null)} wide artwork>
          <div className="detail-layout">
            <div className="detail-image">
              <img src={detail.image} alt={detail.title} />
            </div>
            <div className="detail-copy">
              <div
                className="detail-info"
                role="region"
                aria-label="Artwork information"
                tabIndex={0}
              >
                <p className="eyebrow">SOMETHING TO SIT WITH</p>
                <h2
                  className={`detail-title ${detail.title.length > 80 ? "is-long" : ""}`}
                >
                  {detail.title}
                </h2>
                <p className="detail-artist">
                  {detail.artist || "Artist unknown"}
                </p>
                <p className="detail-date">{detail.date}</p>
                <p className="detail-medium">{detail.medium}</p>
                <div className="detail-prompt">
                  <Sparkles size={20} />
                  <p>
                    What did you notice first?
                    <br />
                    <em>Sometimes, that’s the whole story.</em>
                  </p>
                </div>
              </div>
              <div className="detail-actions">
                <button
                  className="button button-dark"
                  onClick={() => beginSave(detail)}
                >
                  <Bookmark size={17} />
                  Save to a room
                </button>
                <button
                  className="button button-outline"
                  onClick={() => beginFocus(detail)}
                >
                  <Clock3 size={17} />
                  Spend a minute here
                </button>
                {detail.source === "personal" ? (
                  <p className="personal-source">
                    Your artwork · Private to you
                  </p>
                ) : (
                  <a
                    className="source-link"
                    href={detail.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    See the original at The Met
                  </a>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
      {saveArt && !roomForm && (
        <Modal
          title="Save to a room"
          close={() => {
            if (!busy) setSaveArt(null);
          }}
        >
          <p className="eyebrow">KEEP THE FEELING</p>
          <h2>Make room for this.</h2>
          <div className="save-preview">
            <img src={saveArt.image} alt="" />
            <div>
              <strong>{saveArt.title}</strong>
              <span>{saveArt.artist}</span>
            </div>
          </div>
          {roomsLoading ? (
            <div className="loading-state">
              <Loader2 className="spin" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="save-empty">
              <p>First, give your collection a home.</p>
              <button className="button button-dark" onClick={beginRoom}>
                <Plus size={16} />
                Create a room
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void submitSave(e)}>
              <label htmlFor="save-room">Choose a room</label>
              <div className="select-wrap">
                <select
                  id="save-room"
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select a room
                  </option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                      {r.artworks.some((a) => a.objectId === saveArt.objectId)
                        ? " (already collected)"
                        : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </div>
              <button type="button" className="text-button" onClick={beginRoom}>
                <Plus size={14} />
                Or make a new room
              </button>
              <label htmlFor="save-note">
                What made you pause? <span>(optional)</span>
              </label>
              <textarea
                id="save-note"
                placeholder="A color, a memory, a feeling…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={2000}
                rows={3}
              />
              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}
              <button
                className="button button-dark full"
                disabled={busy || !selectedRoom}
              >
                {busy ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <Bookmark size={17} />
                )}
                Keep it close
              </button>
            </form>
          )}
        </Modal>
      )}
      {moodForm && (
        <Modal
          title="Add a mood"
          close={() => {
            if (!busy) setMoodForm(null);
          }}
        >
          <MoodForm
            value={moodForm}
            onChange={setMoodForm}
            submit={(e) => void submitMood(e)}
            busy={busy}
            error={formError}
            defaults={defaultMoods}
          />
        </Modal>
      )}
      {personalForm && !roomForm && (
        <Modal
          title="Add your own artwork"
          close={() => {
            if (!busy) setPersonalForm(null);
          }}
        >
          <PersonalArtworkForm
            value={personalForm}
            onChange={setPersonalForm}
            submit={(e) => void submitPersonalArt(e)}
            busy={busy}
            error={formError}
            rooms={rooms}
            createRoom={beginRoom}
          />
        </Modal>
      )}
      {roomForm && !moodForm && (
        <Modal
          title={roomForm.id ? "Edit room" : "Make a room"}
          close={() => {
            if (!busy) {
              setRoomForm(null);
              setFormError("");
            }
          }}
        >
          <p className="eyebrow">A SPACE THAT FEELS LIKE YOU</p>
          <h2>
            {roomForm.id
              ? "A little room to change."
              : "Every feeling needs a room."}
          </h2>
          <p className="modal-intro">
            A place for a mood, a memory, or something you’re still figuring
            out.
          </p>
          <form onSubmit={(e) => void submitRoom(e)}>
            <label htmlFor="room-name">Give it a name</label>
            <input
              id="room-name"
              placeholder="Things that feel like Sunday"
              value={roomForm.name}
              onChange={(e) =>
                setRoomForm({ ...roomForm, name: e.target.value })
              }
              maxLength={80}
              required
            />
            <label htmlFor="room-description">
              A few words about it <span>(optional)</span>
            </label>
            <textarea
              id="room-description"
              placeholder="For slow mornings and nowhere to be."
              value={roomForm.description}
              onChange={(e) =>
                setRoomForm({ ...roomForm, description: e.target.value })
              }
              maxLength={500}
              rows={2}
            />
            <label htmlFor="room-mood">The feeling</label>
            <div className="select-wrap">
              <select
                id="room-mood"
                value={roomForm.mood}
                onChange={(e) =>
                  setRoomForm({ ...roomForm, mood: e.target.value })
                }
              >
                {moods.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <ChevronDown size={17} />
            </div>
            <button type="button" className="text-button" onClick={beginMood}>
              <Plus size={14} />
              Add a mood of your own
            </button>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <button className="button button-dark full" disabled={busy}>
              {busy ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Plus size={17} />
              )}{" "}
              {roomForm.id ? "Save changes" : "Make it yours"}
            </button>
          </form>
        </Modal>
      )}
      {authModal && (
        <Modal
          title="Your museum starts here"
          close={() => setAuthModal(false)}
        >
          <div className="auth-content">
            <span className="auth-symbol" aria-hidden="true">
              ✳
            </span>
            <p className="eyebrow">COME ON IN</p>
            <h2>
              Your museum
              <br />
              starts with <em>you.</em>
            </h2>
            <p>
              Sign in to save the art that moves you,
              <br />
              make rooms, and keep your thoughts close.
            </p>
            <a
              className="button button-dark full"
              href="/signin-with-chatgpt?return_to=%2F"
              target="_top"
            >
              Sign in with ChatGPT <Sparkles size={17} />
            </a>
            <small>Your rooms are private. Your taste is your own.</small>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <Modal
          title="Delete room"
          close={() => {
            if (!busy) setConfirmDelete(null);
          }}
        >
          <p className="eyebrow">LET SOMETHING GO</p>
          <h2>Close this room?</h2>
          <p className="modal-intro">
            “{confirmDelete.name}” and its saved notes will be permanently
            deleted.
          </p>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="dialog-actions">
            <button
              className="button button-outline"
              disabled={busy}
              onClick={() => setConfirmDelete(null)}
            >
              Keep it
            </button>
            <button
              className="button button-danger"
              disabled={busy}
              onClick={() => void deleteRoom()}
            >
              {busy ? (
                <Loader2 className="spin" size={17} />
              ) : (
                <Trash2 size={17} />
              )}
              Delete room
            </button>
          </div>
        </Modal>
      )}
      {editNote && (
        <Modal
          title="Your curator note"
          close={() => {
            if (!busy) setEditNote(null);
          }}
        >
          <p className="eyebrow">IN YOUR WORDS</p>
          <h2>What stayed with you?</h2>
          <p className="modal-intro">{editNote.art.title}</p>
          <form onSubmit={(e) => void saveNote(e)}>
            <label htmlFor="edit-note">Your thought</label>
            <textarea
              id="edit-note"
              rows={5}
              value={editNote.note}
              onChange={(e) =>
                setEditNote({ ...editNote, note: e.target.value })
              }
              maxLength={2000}
            />
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <button className="button button-dark full" disabled={busy}>
              {busy ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Check size={17} />
              )}
              Keep this thought
            </button>
          </form>
        </Modal>
      )}
      {focusArt && (
        <Modal
          title="A quiet minute with art"
          close={() => setFocusArt(null)}
          wide
          dark
        >
          <div className="focus-mode">
            <p className="eyebrow">NOTHING TO DO. JUST NOTICE.</p>
            <div className="focus-art">
              <img
                src={focusArt.image}
                alt={
                  seconds > 0 ? "An artwork to quietly observe" : focusArt.title
                }
              />
            </div>
            <div className="focus-bottom">
              <div>
                <p className="focus-prompt">
                  {seconds > 40
                    ? "Let your eyes wander."
                    : seconds > 20
                      ? "Find a detail you almost missed."
                      : seconds > 0
                        ? "What feeling would you take with you?"
                        : focusArt.title}
                </p>
                <span>
                  {seconds === 0
                    ? `${focusArt.artist} · ${focusArt.date}`
                    : "The details can wait. This minute is yours."}
                </span>
              </div>
              {seconds > 0 ? (
                <button
                  className="timer"
                  onClick={() => setTimerRunning((r) => !r)}
                  aria-label={timerRunning ? "Pause timer" : "Resume timer"}
                >
                  <span>
                    {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                    {String(seconds % 60).padStart(2, "0")}
                  </span>
                  <small>{timerRunning ? "PAUSE" : "RESUME"}</small>
                </button>
              ) : (
                <button
                  className="button button-light"
                  onClick={() => {
                    const art = focusArt;
                    setFocusArt(null);
                    beginSave(art);
                  }}
                >
                  <Bookmark size={17} />
                  Keep the feeling
                </button>
              )}
            </div>
            <p className="focus-footnote">
              {seconds > 0
                ? "No rush. You can leave whenever you like."
                : "A whole minute, just for you. How did it feel?"}
            </p>
          </div>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
