"use client";

import Image from "next/image";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Building2,
  Globe2,
  Landmark,
  MapPin,
  Minus,
  Plus,
  Search,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/* ------------------------------------------------------------------ */
/* Date helpers (all dates are local "YYYY-MM-DD" strings)             */
/* ------------------------------------------------------------------ */

const toISO = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const parseISO = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const formatShort = (iso: string) =>
  parseISO(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const formatLong = (iso: string) =>
  parseISO(iso).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const nightsBetween = (a: string, b: string) =>
  Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86_400_000);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/* ------------------------------------------------------------------ */
/* Range calendar                                                      */
/* ------------------------------------------------------------------ */

function Month({
  year,
  month,
  today,
  checkIn,
  rangeEnd,
  checkOut,
  onPick,
  onHover,
}: {
  year: number;
  month: number;
  today: string;
  checkIn: string;
  rangeEnd: string; // checkOut, or the hovered day while choosing
  checkOut: string;
  onPick: (iso: string) => void;
  onHover: (iso: string) => void;
}) {
  const leading = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  const title = new Date(year, month, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <p className="mb-3 text-center text-sm font-semibold text-gray-900">
        {title}
      </p>

      <div className="grid grid-cols-7 text-center">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="pb-2 text-xs font-medium text-gray-400"
            aria-hidden
          >
            {w}
          </span>
        ))}

        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />;

          const iso = toISO(new Date(year, month, day));
          const disabled = iso < today;
          const isStart = iso === checkIn;
          const isEnd = !!rangeEnd && iso === rangeEnd;
          const hasRange = !!checkIn && !!rangeEnd && rangeEnd > checkIn;
          const inRange = hasRange && iso > checkIn && iso < rangeEnd;
          const selected = isStart || (isEnd && !!checkOut);
          const isPreviewEnd = isEnd && !checkOut;

          return (
            <div key={iso} className="relative h-10">
              {/* The lane that joins check-in to check-out */}
              {inRange && (
                <span className="absolute inset-0 bg-primary/10" aria-hidden />
              )}
              {isStart && hasRange && (
                <span
                  className="absolute inset-y-0 right-0 w-1/2 bg-primary/10"
                  aria-hidden
                />
              )}
              {isEnd && hasRange && (
                <span
                  className="absolute inset-y-0 left-0 w-1/2 bg-primary/10"
                  aria-hidden
                />
              )}

              <button
                type="button"
                disabled={disabled}
                aria-label={formatLong(iso)}
                aria-pressed={selected}
                onClick={() => onPick(iso)}
                onMouseEnter={() => !disabled && onHover(iso)}
                className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${
                  selected
                    ? "bg-primary font-semibold text-white"
                    : isPreviewEnd
                      ? "border border-primary font-semibold text-primary"
                      : disabled
                        ? "cursor-not-allowed text-gray-300"
                        : iso === today
                          ? "font-semibold text-primary hover:bg-gray-100"
                          : "text-gray-800 hover:bg-gray-100"
                }`}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RangeCalendar({
  checkIn,
  checkOut,
  onPick,
  onClear,
  onDone,
}: {
  checkIn: string;
  checkOut: string;
  onPick: (iso: string) => void;
  onClear: () => void;
  onDone: () => void;
}) {
  const today = toISO(new Date());
  const [hover, setHover] = useState("");

  const base = checkIn ? parseISO(checkIn) : new Date();
  const [view, setView] = useState({
    y: base.getFullYear(),
    m: base.getMonth(),
  });

  const now = new Date();
  const canGoBack =
    view.y * 12 + view.m > now.getFullYear() * 12 + now.getMonth();

  const shift = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const next = new Date(view.y, view.m + 1, 1);

  // While choosing check-out, preview the lane up to the hovered day
  const rangeEnd =
    checkOut || (checkIn && hover && hover > checkIn ? hover : "");

  const step = !checkIn || checkOut ? "check-in" : "check-out";

  const monthProps = {
    today,
    checkIn,
    checkOut,
    rangeEnd,
    onPick,
    onHover: setHover,
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canGoBack}
          onClick={() => shift(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <p className="text-sm font-medium text-gray-500">Select {step} date</p>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => shift(1)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div
        className="grid gap-8 md:grid-cols-2"
        onMouseLeave={() => setHover("")}
      >
        <Month year={view.y} month={view.m} {...monthProps} />
        <div className="hidden md:block">
          <Month
            year={next.getFullYear()}
            month={next.getMonth()}
            {...monthProps}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
        <p className="text-sm text-gray-600">
          {checkIn && checkOut ? (
            <>
              <span className="font-semibold text-gray-900">
                {plural(nightsBetween(checkIn, checkOut), "night")}
              </span>{" "}
              selected
            </>
          ) : checkIn ? (
            "Now pick your check-out date"
          ) : (
            "Pick your check-in date"
          )}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!checkIn}
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 transition hover:text-primary disabled:opacity-40 disabled:hover:text-gray-500"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onDone}
            disabled={!checkIn || !checkOut}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Travellers counter row                                              */
/* ------------------------------------------------------------------ */

function Counter({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const btn =
    "flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:text-gray-600";

  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {hint && <p className="text-xs text-gray-400">{hint}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className={btn}
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-5 text-center text-sm font-semibold tabular-nums text-gray-900">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={btn}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

type Panel = "dates" | "travellers" | null;

const segment =
  "flex min-h-14 w-full items-center gap-3 px-4 text-left transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:rounded-full";

export function Hero() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [destination, setDestination] = useState("");
  const [selectedDestinationId, setSelectedDestinationId] = useState("");
  const [suggestions, setSuggestions] = useState<
    {
      id: string;
      name: string;
      type: "country" | "state" | "city" | "area" | "landmark" | "hotel";
      subtitle: string;
      slug: string;
    }[]
  >([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [highlightedSuggestion, setHighlightedSuggestion] = useState(-1);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [panel, setPanel] = useState<Panel>(null);

  // Validation — only shown after the user has tried to search
  const [destinationError, setDestinationError] = useState("");
  const [searchAttempted, setSearchAttempted] = useState(false);

  const validateDestination = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter a hotel or destination.";
    if (trimmed.length < 2) return "Enter at least 2 characters.";
    return "";
  };

  // Close panels on outside click or Escape
  useEffect(() => {
    if (!panel && !suggestionsOpen) return;

    const onDown = (e: MouseEvent) => {
      if (!formRef.current?.contains(e.target as Node)) {
        setPanel(null);
        setSuggestionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel, suggestionsOpen]);

  useEffect(() => {
    if (destination.trim().length < 2 || selectedDestinationId) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      setSuggestionsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setSuggestionsLoading(true);
      fetch(`/api/search/suggestions?q=${encodeURIComponent(destination.trim())}`, {
        signal: controller.signal,
        cache: "no-store",
      })
        .then(async (response) => {
          const data = (await response.json()) as {
            suggestions?: typeof suggestions;
          };
          if (response.ok) {
            setSuggestions(data.suggestions || []);
            setHighlightedSuggestion(-1);
            setSuggestionsOpen(true);
          }
        })
        .catch((error) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setSuggestions([]);
          setSuggestionsOpen(false);
        })
        .finally(() => setSuggestionsLoading(false));
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [destination, selectedDestinationId]);

  const handlePick = (iso: string) => {
    // Start a fresh selection, or the user clicked a day before check-in
    if (!checkIn || checkOut || iso <= checkIn) {
      setCheckIn(iso);
      setCheckOut("");
      return;
    }

    setCheckOut(iso);
    // Let the lane show for a moment, then close
    window.setTimeout(() => setPanel((p) => (p === "dates" ? null : p)), 250);
  };

  const handleSearch = () => {
    setSearchAttempted(true);

    // Validate destination inline
    const destError = validateDestination(destination);
    setDestinationError(destError);

    if (destError) {
      // Focus the destination input so the user can fix it
      document.getElementById("destination")?.focus();
      return;
    }

    // If dates are incomplete, open the date picker automatically
    if (!checkIn || !checkOut) {
      setPanel("dates");
      return;
    }

    const params = new URLSearchParams();
    params.set("destination", destination.trim());
    if (selectedDestinationId) params.set("destinationId", selectedDestinationId);
    params.set("checkIn", checkIn);
    params.set("checkOut", checkOut);
    params.set("rooms", String(rooms));
    params.set("adults", String(adults));
    params.set("children", String(children));

    router.push(`/hotels/results?${params.toString()}`);
  };

  const travellers = adults + children;
  const travellersLabel = `${plural(travellers, "traveller")}, ${plural(rooms, "room")}`;

  const datesLabel =
    checkIn && checkOut
      ? `${formatShort(checkIn)} - ${formatShort(checkOut)}`
      : checkIn
        ? `${formatShort(checkIn)} - Check-out`
        : "Check-in - Check-out";

  return (
    <section className="relative z-20 bg-primary">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src="/hotel_room.webp"
          alt="A comfortable hotel room"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Content */}
      <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <h1 className="text-center font-(family-name:--font-display) text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          Stay somewhere worth staying for
        </h1>

        <form
          ref={formRef}
          role="search"
          aria-label="Search hotels"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="relative mt-8 sm:mt-10"
        >
          {/* Search bar */}
          <div className="flex flex-col divide-y divide-gray-100 rounded-2xl bg-white p-2 shadow-2xl shadow-black/30 lg:flex-row lg:items-center lg:divide-x lg:divide-y-0 lg:rounded-full">
            {/* Destination — error rendered INSIDE this segment */}
            <div className="relative lg:flex-1">
              <label
                htmlFor="destination"
                className={`${segment} cursor-text ${
                  destinationError ? "bg-red-50/60" : ""
                }`}
              >
                <MapPin
                  className={`h-5 w-5 shrink-0 ${
                    destinationError ? "text-red-500" : "text-primary"
                  }`}
                />
                <span className="sr-only">Destination</span>
                <input
                  id="destination"
                  type="text"
                  value={destination}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDestination(value);
                    setSelectedDestinationId("");
                    setSuggestionsOpen(false);
                    // Only re-validate live once a search has been attempted,
                    // so the error clears as the user fixes it
                    if (searchAttempted) {
                      setDestinationError(validateDestination(value));
                    }
                  }}
                  onFocus={() => setPanel(null)}
                  onKeyDown={(event) => {
                    if (!suggestionsOpen || suggestions.length === 0) {
                      if (event.key === "Escape") setSuggestionsOpen(false);
                      return;
                    }
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setHighlightedSuggestion((current) =>
                        current + 1 >= suggestions.length ? 0 : current + 1,
                      );
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      setHighlightedSuggestion((current) =>
                        current <= 0 ? suggestions.length - 1 : current - 1,
                      );
                    } else if (event.key === "Enter" && highlightedSuggestion >= 0) {
                      event.preventDefault();
                      const suggestion = suggestions[highlightedSuggestion];
                      if (suggestion.type === "hotel") {
                        router.push(`/hotels/${suggestion.slug}`);
                      } else {
                        setDestination(suggestion.name);
                        setSelectedDestinationId(suggestion.id);
                        setSuggestionsOpen(false);
                        setDestinationError("");
                      }
                    } else if (event.key === "Escape") {
                      setSuggestionsOpen(false);
                    }
                  }}
                  aria-autocomplete="list"
                  aria-expanded={suggestionsOpen}
                  aria-controls="destination-suggestions"
                  placeholder="Where to?"
                  autoComplete="off"
                  aria-invalid={!!destinationError}
                  aria-describedby={
                    destinationError ? "destination-error" : undefined
                  }
                  className="w-full min-w-0 bg-transparent text-[15px] font-medium text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-500"
                />
              </label>

              {suggestionsOpen && (
                <div
                  id="destination-suggestions"
                  role="listbox"
                  className="absolute left-0 right-0 top-full z-40 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl shadow-black/20 lg:left-0 lg:w-[420px]"
                >
                  {suggestionsLoading ? (
                    <p className="px-3 py-4 text-sm text-gray-500">Searching...</p>
                  ) : suggestions.length === 0 ? (
                    <p className="px-3 py-4 text-sm text-gray-500">
                      No destinations or hotels found.
                    </p>
                  ) : (
                    <>
                      {suggestions.some((item) => item.type !== "hotel") && (
                        <div>
                          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                            Destinations
                          </p>
                          {suggestions
                            .filter((item) => item.type !== "hotel")
                            .map((item) => {
                              const index = suggestions.indexOf(item);
                              const Icon =
                                item.type === "country"
                                  ? Globe2
                                  : item.type === "landmark"
                                    ? Landmark
                                    : item.type === "area"
                                      ? MapPin
                                      : Building2;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  role="option"
                                  aria-selected={highlightedSuggestion === index}
                                  onMouseEnter={() => setHighlightedSuggestion(index)}
                                  onClick={() => {
                                    setDestination(item.name);
                                    setSelectedDestinationId(item.id);
                                    setSuggestionsOpen(false);
                                    setDestinationError("");
                                  }}
                                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                                    highlightedSuggestion === index
                                      ? "bg-gray-100"
                                      : "hover:bg-gray-50"
                                  }`}
                                >
                                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-gray-900">
                                      {item.name}
                                    </span>
                                    {item.subtitle && (
                                      <span className="block truncate text-xs text-gray-500">
                                        {item.subtitle}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      )}
                      {suggestions.some((item) => item.type === "hotel") && (
                        <div>
                          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                            Hotels
                          </p>
                          {suggestions
                            .filter((item) => item.type === "hotel")
                            .map((item) => {
                              const index = suggestions.indexOf(item);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  role="option"
                                  aria-selected={highlightedSuggestion === index}
                                  onMouseEnter={() => setHighlightedSuggestion(index)}
                                  onClick={() => router.push(`/hotels/${item.slug}`)}
                                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                                    highlightedSuggestion === index
                                      ? "bg-gray-100"
                                      : "hover:bg-gray-50"
                                  }`}
                                >
                                  <Building2 className="h-4 w-4 shrink-0 text-primary" />
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-gray-900">
                                      {item.name}
                                    </span>
                                    {item.subtitle && (
                                      <span className="block truncate text-xs text-gray-500">
                                        {item.subtitle}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {destinationError && (
                <p
                  id="destination-error"
                  role="alert"
                  className="flex items-center gap-1.5 px-4 pb-2 text-xs font-medium text-red-500 lg:pb-1.5"
                >
                  <span aria-hidden>⚠</span>
                  {destinationError}
                </p>
              )}
            </div>

            {/* Dates */}
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={panel === "dates"}
              onClick={() => setPanel(panel === "dates" ? null : "dates")}
              className={`${segment} lg:w-72 lg:shrink-0 ${
                panel === "dates" ? "bg-gray-50" : ""
              }`}
            >
              <CalendarDays className="h-5 w-5 shrink-0 text-primary" />
              <span
                className={`truncate text-[15px] ${
                  checkIn ? "font-medium text-gray-900" : "text-gray-500"
                }`}
              >
                {datesLabel}
              </span>
            </button>

            {/* Travellers */}
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={panel === "travellers"}
              onClick={() =>
                setPanel(panel === "travellers" ? null : "travellers")
              }
              className={`${segment} lg:w-56 lg:shrink-0 ${
                panel === "travellers" ? "bg-gray-50" : ""
              }`}
            >
              <User className="h-5 w-5 shrink-0 text-primary" />
              <span className="truncate text-[15px] font-medium text-gray-900">
                {travellersLabel}
              </span>
            </button>

            {/* Search */}
            <div className="p-1 lg:pl-2 lg:pr-0 lg:py-0">
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 text-[15px] font-semibold text-white transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-12 lg:w-auto lg:rounded-full"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>

          {/* Date range panel */}
          {panel === "dates" && (
            <div
              role="dialog"
              aria-label="Choose dates"
              className="absolute left-0 right-0 top-full z-30 mt-3 rounded-2xl bg-white p-4 shadow-2xl shadow-black/25 sm:p-5 lg:left-1/2 lg:right-auto lg:w-176 lg:-translate-x-1/2"
            >
              <RangeCalendar
                checkIn={checkIn}
                checkOut={checkOut}
                onPick={handlePick}
                onClear={() => {
                  setCheckIn("");
                  setCheckOut("");
                }}
                onDone={() => setPanel(null)}
              />
            </div>
          )}

          {/* Travellers panel */}
          {panel === "travellers" && (
            <div
              role="dialog"
              aria-label="Travellers and rooms"
              className="absolute left-0 right-0 top-full z-30 mt-3 rounded-2xl bg-white p-4 shadow-2xl shadow-black/25 sm:left-auto sm:w-80"
            >
              <div className="divide-y divide-gray-100">
                <Counter
                  label="Rooms"
                  value={rooms}
                  min={1}
                  max={8}
                  onChange={(v) => {
                    setRooms(v);
                    if (adults < v) setAdults(v); // at least one adult per room
                  }}
                />
                <Counter
                  label="Adults"
                  hint="Age 13 and above"
                  value={adults}
                  min={rooms}
                  max={16}
                  onChange={setAdults}
                />
                <Counter
                  label="Children"
                  hint="Age 0 to 12"
                  value={children}
                  min={0}
                  max={8}
                  onChange={setChildren}
                />
              </div>

              <button
                type="button"
                onClick={() => setPanel(null)}
                className="mt-3 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Done
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}