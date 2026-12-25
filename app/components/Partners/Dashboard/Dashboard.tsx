"use client";

import Image from "next/image";
import {
  AlertCircle,
  ArrowUpRight,
  BedDouble,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  LayoutDashboard,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import PartnerLogoutButton from "@/app/components/Partners/Common/PartnerLogoutButton";

type HotelRecord = {
  _id: string;
  destinationId?: string;
  name: string;
  description: string;
  propertyType: string;
  starRating: number | null;
  images: { url: string; alt: string; isPrimary: boolean }[];
  amenities: string[];
  address: {
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
  location?: { latitude?: number; longitude?: number };
  checkInTime: string;
  checkOutTime: string;
  policies?: Record<string, string>;
  status: "draft" | "pending_review" | "published" | "rejected" | "inactive";
  rejectionReason?: string;
  createdAt: string;
};

type RoomRecord = {
  _id: string;
  hotelId: string;
  name: string;
  description: string;
  bedType: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  roomSize: number | null;
  totalRooms: number;
  basePrice: number;
  amenities: string[];
  images: { url: string; alt: string }[];
  mealPlan: string;
  status: "active" | "inactive";
};

type BookingRecord = {
  _id: string;
  bookingReference: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: { adults: number; children: number };
  rooms: { roomName: string; quantity: number }[];
  guestDetails: { fullName: string; email: string; phone: string };
  hotelSnapshot: { name: string; city: string };
  priceBreakdown: { total: number; currency: string };
  bookingStatus: "pending" | "confirmed" | "cancelled" | "completed" | "expired";
  paymentStatus: "pending" | "processing" | "paid" | "failed" | "partially_refunded" | "refunded";
  createdAt: string;
};

type InventoryRecord = {
  _id: string;
  date: string;
  roomTypeId: { _id: string; name: string } | string;
  totalRooms: number;
  availableRooms: number;
  price: number;
  isClosed: boolean;
  minStay: number;
};

type PartnerProfile = {
  businessName: string;
  businessType: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  gstNumber?: string;
  verificationStatus: string;
};

type Tab = "overview" | "properties" | "rooms" | "availability" | "bookings" | "profile";
type ResponseWith<T> = T & { message?: string };
type UploadedImage = { url: string; alt: string };

const maxImageCount = 20;
const maxImageSize = 10 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const tabItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "rooms", label: "Room types", icon: BedDouble },
  { id: "availability", label: "Availability & rates", icon: CalendarDays },
  { id: "bookings", label: "Bookings", icon: Users },
  { id: "profile", label: "Business profile", icon: ShieldCheck },
];

function isTab(value: string | null | undefined): value is Tab {
  return tabItems.some((item) => item.id === value);
}

const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-secondary/15 bg-white px-3.5 py-2.5 text-sm text-secondary outline-none transition placeholder:text-secondary/35 focus:border-primary focus:ring-4 focus:ring-primary/10";
const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55";
const secondaryButtonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-secondary/15 bg-white px-4 py-2 text-sm font-semibold text-secondary transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-55";

function messageFrom(data: unknown, fallback: string) {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }
  return fallback;
}

function isUploadedImage(value: unknown): value is UploadedImage {
  return (
    typeof value === "object" &&
    value !== null &&
    "url" in value &&
    typeof value.url === "string" &&
    "alt" in value &&
    typeof value.alt === "string"
  );
}

function parseUploadedImages(value: FormDataEntryValue | undefined): UploadedImage[] | null {
  if (typeof value !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (
      !Array.isArray(parsed) ||
      parsed.length > maxImageCount ||
      !parsed.every(isUploadedImage)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(messageFrom(data, "The request could not be completed."));
  return data as T;
}

async function loadDashboardData() {
  const [hotelData, bookingData, profileData] = await Promise.all([
    request<{ hotels: HotelRecord[] }>("/api/partners/hotels"),
    request<{ bookings: BookingRecord[] }>("/api/partners/bookings"),
    request<{ profile: PartnerProfile }>("/api/partners/profile"),
  ]);
  return {
    hotels: hotelData.hotels,
    bookings: bookingData.bookings,
    profile: profileData.profile,
  };
}

function money(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function statusStyle(status: string) {
  const styles: Record<string, string> = {
    published: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    pending: "bg-amber-50 text-amber-800 ring-amber-600/15",
    pending_review: "bg-amber-50 text-amber-800 ring-amber-600/15",
    draft: "bg-slate-100 text-slate-600 ring-slate-500/15",
    rejected: "bg-rose-50 text-rose-700 ring-rose-600/15",
    inactive: "bg-slate-100 text-slate-500 ring-slate-500/15",
    cancelled: "bg-rose-50 text-rose-700 ring-rose-600/15",
    completed: "bg-blue-50 text-blue-700 ring-blue-600/15",
    expired: "bg-slate-100 text-slate-600 ring-slate-500/15",
    failed: "bg-rose-50 text-rose-700 ring-rose-600/15",
    refunded: "bg-purple-50 text-purple-700 ring-purple-600/15",
    partially_refunded: "bg-purple-50 text-purple-700 ring-purple-600/15",
  };
  return styles[status] || "bg-slate-100 text-slate-600 ring-slate-500/15";
}

function StatusBadge({ status }: { status: string }) {
  const label = status.replaceAll("_", " ");
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyle(status)}`}>
      {label}
    </span>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-sm font-medium text-secondary/80 ${className}`}>
      {label}
      {children}
    </label>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-secondary/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Partner workspace</p>
            <h2 className="mt-1 text-2xl font-semibold text-secondary">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-secondary/55 hover:bg-secondary/5 hover:text-secondary">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

async function uploadPartnerImage(file: File): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/partners/images", {
    method: "POST",
    body: formData,
    cache: "no-store",
  });
  const data: unknown = await response.json().catch(() => null);
  if (
    !response.ok ||
    typeof data !== "object" ||
    data === null ||
    !("image" in data) ||
    !isUploadedImage(data.image)
  ) {
    throw new Error(messageFrom(data, "Image upload failed. Please try again."));
  }

  return data.image;
}

function ImageUploadField({
  label,
  initialImages,
  disabled,
  onUploadingChange,
}: {
  label: string;
  initialImages: UploadedImage[];
  disabled: boolean;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadProgress, setUploadProgress] = useState({ complete: 0, total: 0 });

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    input.value = "";
    setUploadError("");
    if (files.length === 0) return;

    if (images.length + files.length > maxImageCount) {
      setUploadError(`You can add up to ${maxImageCount} images.`);
      return;
    }
    const invalidType = files.find((file) => !allowedImageTypes.has(file.type));
    if (invalidType) {
      setUploadError(`${invalidType.name} is not a supported image. Use JPG, PNG, or WebP.`);
      return;
    }
    const oversizedFile = files.find((file) => file.size > maxImageSize);
    if (oversizedFile) {
      setUploadError(`${oversizedFile.name} is larger than the 10 MB limit.`);
      return;
    }
    setUploading(true);
    onUploadingChange(true);
    setUploadProgress({ complete: 0, total: files.length });
    try {
      for (const [index, file] of files.entries()) {
        const uploadedImage = await uploadPartnerImage(file);
        setImages((current) => [...current, uploadedImage]);
        setUploadProgress({ complete: index + 1, total: files.length });
      }
    } catch (caught) {
      setUploadError(
        caught instanceof Error ? caught.message : "Image upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  }

  return (
    <div className="sm:col-span-2">
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <div className="rounded-2xl border border-dashed border-secondary/20 bg-secondary/2 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-secondary">{label}</p>
            <p className="mt-1 text-xs text-secondary/55">
              JPG, PNG, or WebP · up to 10 MB each · {images.length}/{maxImageCount} images
            </p>
          </div>
          <label
            className={`${secondaryButtonClass} cursor-pointer ${
              disabled || uploading ? "pointer-events-none opacity-55" : ""
            }`}
          >
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Choose images"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={disabled || uploading}
              onChange={(event) => void handleFileChange(event)}
              className="sr-only"
            />
          </label>
        </div>
        {uploading && (
          <p role="status" className="mt-3 text-xs text-secondary/65">
            Uploading images ({uploadProgress.complete}/{uploadProgress.total} complete)…
          </p>
        )}
        {uploadError && (
          <p role="alert" className="mt-3 text-xs leading-5 text-rose-700">
            {uploadError}
          </p>
        )}

        {images.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((image, index) => (
              <li
                key={`${image.url}-${index}`}
                className="relative aspect-4/3 overflow-hidden rounded-xl bg-secondary/5"
              >
                <Image
                  src={image.url}
                  alt={image.alt || `${label} image ${index + 1}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, 200px"
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={disabled || uploading}
                  onClick={() =>
                    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))
                  }
                  aria-label={`Remove ${image.alt || `${label} image ${index + 1}`}`}
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-secondary">
                    Cover
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-white px-4 py-6 text-center text-xs text-secondary/50">
            No images added yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({
  accountName,
  accountEmail,
  initialTab,
}: {
  accountName: string;
  accountEmail: string;
  initialTab?: string;
}) {
  const [tab, setTab] = useState<Tab>(isTab(initialTab) ? initialTab : "overview");
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [hotelSearch, setHotelSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [selectedHotelId, setSelectedHotelId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [availabilityFromDate, setAvailabilityFromDate] = useState("");
  const [availabilityToDate, setAvailabilityToDate] = useState("");
  const [availabilityEditor, setAvailabilityEditor] = useState<InventoryRecord | null>(null);
  const [hotelEditor, setHotelEditor] = useState<HotelRecord | null | "new">(null);
  const [hotelFormError, setHotelFormError] = useState("");
  const [partnerDestinationQuery, setPartnerDestinationQuery] = useState("");
  const [partnerDestinationOptions, setPartnerDestinationOptions] = useState<
    { id: string; name: string; type: string; subtitle: string }[]
  >([]);
  const [roomEditor, setRoomEditor] = useState<RoomRecord | null | "new">(null);

  function navigateToTab(nextTab: Tab) {
    if (nextTab === tab) return;
    setTab(nextTab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", nextTab);
    window.history.pushState(null, "", url);
  }

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") !== tab) {
      url.searchParams.set("tab", tab);
      window.history.replaceState(null, "", url);
    }
  }, [tab]);

  useEffect(() => {
    const syncTabFromUrl = () => {
      const requestedTab = new URLSearchParams(window.location.search).get("tab");
      setTab(isTab(requestedTab) ? requestedTab : "overview");
    };
    window.addEventListener("popstate", syncTabFromUrl);
    return () => window.removeEventListener("popstate", syncTabFromUrl);
  }, []);

  useEffect(() => {
    if (!hotelEditor || partnerDestinationQuery.trim().length < 2) {
      setPartnerDestinationOptions([]);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      fetch(
        `/api/search/suggestions?q=${encodeURIComponent(partnerDestinationQuery.trim())}`,
        { signal: controller.signal, cache: "no-store" },
      )
        .then(async (response) => {
          const data = (await response.json()) as {
            suggestions?: { id: string; name: string; type: string; subtitle: string }[];
          };
          if (response.ok) {
            setPartnerDestinationOptions(
              (data.suggestions || []).filter((item) => item.type !== "hotel"),
            );
          }
        })
        .catch(() => setPartnerDestinationOptions([]));
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [hotelEditor, partnerDestinationQuery]);

  const refresh = useCallback(async () => {
    try {
      const data = await loadDashboardData();
      setHotels(data.hotels);
      setBookings(data.bookings);
      setProfile(data.profile);
      setSelectedHotelId((current) =>
        current && data.hotels.some((hotel) => hotel._id === current && hotel.status !== "inactive")
          ? current
          : data.hotels.find((hotel) => hotel.status !== "inactive")?._id || "",
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load your partner workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const data = await loadDashboardData();
        if (!active) return;
        setHotels(data.hotels);
        setBookings(data.bookings);
        setProfile(data.profile);
        setSelectedHotelId(
          data.hotels.find((hotel) => hotel.status !== "inactive")?._id || "",
        );
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Could not load your partner workspace.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, []);

  const activeHotel = hotels.find((hotel) => hotel._id === selectedHotelId);
  const activeRooms = rooms.filter((room) => room.hotelId === selectedHotelId);
  function selectHotel(id: string) {
    setSelectedHotelId(id);
    setSelectedRoomId("");
    setAvailabilityFromDate("");
    setAvailabilityToDate("");
    setAvailabilityEditor(null);
    setRooms([]);
    setInventory([]);
  }
  const filteredHotels = hotels.filter((hotel) =>
    `${hotel.name} ${hotel.address?.city || ""} ${hotel.address?.state || ""}`
      .toLowerCase()
      .includes(hotelSearch.toLowerCase()),
  );
  const filteredBookings = useMemo(
    () =>
      bookingFilter === "all"
        ? bookings
        : bookings.filter((booking) => booking.bookingStatus === bookingFilter),
    [bookingFilter, bookings],
  );

  useEffect(() => {
    if (!selectedHotelId || !["overview", "rooms", "availability"].includes(tab)) {
      return;
    }
    let active = true;
    const loadPropertyData = async () => {
      try {
        const [roomData, inventoryData] = await Promise.all([
          request<{ rooms: RoomRecord[] }>(`/api/partners/hotels/${selectedHotelId}/rooms`),
          tab === "availability"
            ? request<{ inventory: InventoryRecord[] }>(`/api/partners/hotels/${selectedHotelId}/inventory`)
            : Promise.resolve({ inventory: [] as InventoryRecord[] }),
        ]);
        if (active) {
          setRooms(roomData.rooms);
          setInventory(inventoryData.inventory);
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load room availability.");
      }
    };
    void loadPropertyData();
    return () => {
      active = false;
    };
  }, [selectedHotelId, tab]);

  async function performAction(action: () => Promise<{ message?: string } | void>) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await action();
      await refresh();
      setNotice(result?.message || "Changes saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The action could not be completed.");
    } finally {
      setSaving(false);
    }
  }

  async function saveHotel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const images = parseUploadedImages(values.images);
    if (!images) {
      setHotelFormError("The image list is invalid. Please select your images again.");
      return;
    }
    const payload = {
      ...values,
      starRating: values.starRating || null,
      images,
      amenities: String(values.amenities || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    const target = hotelEditor;
    if (!target) return;
    setSaving(true);
    setError("");
    setNotice("");
    setHotelFormError("");
    try {
      const result = await request<ResponseWith<{ hotel: HotelRecord }>>(
        target && target !== "new"
          ? `/api/partners/hotels/${target._id}`
          : "/api/partners/hotels",
        {
          method: target && target !== "new" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setHotelEditor(null);
      setPartnerDestinationQuery("");
      await refresh();
      setNotice(result.message || "Changes saved.");
    } catch (caught) {
      setHotelFormError(
        caught instanceof Error ? caught.message : "The property could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const images = parseUploadedImages(values.images);
    if (!images) {
      setError("The image list is invalid. Please select your images again.");
      setNotice("");
      return;
    }
    const payload = {
      ...values,
      images,
      amenities: String(values.amenities || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    const target = roomEditor;
    await performAction(async () => {
      const result = await request<ResponseWith<{ room: RoomRecord }>>(
        target && target !== "new"
          ? `/api/partners/hotels/${selectedHotelId}/rooms/${target._id}`
          : `/api/partners/hotels/${selectedHotelId}/rooms`,
        {
          method: target && target !== "new" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setRoomEditor(null);
      return result;
    });
  }

  async function deactivateHotel(hotel: HotelRecord) {
    if (!window.confirm(`Deactivate ${hotel.name}? Booking history will be kept.`)) return;
    await performAction(() =>
      request(`/api/partners/hotels/${hotel._id}`, { method: "DELETE" }),
    );
  }

  async function submitHotel(hotel: HotelRecord) {
    await performAction(() =>
      request(`/api/partners/hotels/${hotel._id}/submit`, { method: "POST" }),
    );
  }

  async function toggleRoom(room: RoomRecord) {
    await performAction(() =>
      request(`/api/partners/hotels/${selectedHotelId}/rooms/${room._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: room.status === "active" ? "inactive" : "active" }),
      }),
    );
  }

  async function saveAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const fromDate = String(values.fromDate || "");
    const toDate = String(values.toDate || "");
    if (!fromDate || !toDate || fromDate > toDate) {
      setError("From date must be on or before to date.");
      setNotice("");
      return;
    }

    await performAction(async () => {
      const result = await request<{ message?: string }>(
        `/api/partners/hotels/${selectedHotelId}/inventory`,
        {
          method: "POST",
          body: JSON.stringify({
            ...values,
            totalRooms: Number(values.totalRooms),
            availableRooms: Number(values.availableRooms),
            price: Number(values.price),
            minStay: Number(values.minStay),
            isClosed: values.isClosed === "on",
          }),
        },
      );
      const data = await request<{ inventory: InventoryRecord[] }>(
        `/api/partners/hotels/${selectedHotelId}/inventory`,
      );
      setInventory(data.inventory);
      setAvailabilityEditor(null);
      setAvailabilityFromDate("");
      setAvailabilityToDate("");
      return result;
    });
  }

  function editAvailability(item: InventoryRecord) {
    const roomTypeId =
      typeof item.roomTypeId === "object" ? item.roomTypeId._id : item.roomTypeId;
    const room = activeRooms.find(
      (candidate) => candidate._id === roomTypeId && candidate.status === "active",
    );
    if (!room) {
      setError("Only availability for active room types can be edited.");
      return;
    }

    const date = new Date(item.date).toISOString().slice(0, 10);
    setError("");
    setNotice("");
    setSelectedRoomId(roomTypeId);
    setAvailabilityFromDate(date);
    setAvailabilityToDate(date);
    setAvailabilityEditor(item);
  }

  async function updateBooking(booking: BookingRecord, bookingStatus: "confirmed" | "cancelled") {
    if (
      bookingStatus === "cancelled" &&
      !window.confirm(`Cancel booking ${booking.bookingReference}? Any refund must be managed separately.`)
    ) {
      return;
    }
    await performAction(() =>
      request(`/api/partners/bookings/${booking._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          bookingStatus,
          reason: bookingStatus === "cancelled" ? "Cancelled by property partner" : "",
        }),
      }),
    );
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    await performAction(async () => {
      const result = await request<{ message?: string; profile: PartnerProfile }>(
        "/api/partners/profile",
        { method: "PATCH", body: JSON.stringify(values) },
      );
      setProfile(result.profile);
      return result;
    });
  }

  const pendingBookings = bookings.filter((booking) => booking.bookingStatus === "pending").length;
  const publishedHotels = hotels.filter((hotel) => hotel.status === "published").length;
  const totalRooms = rooms.filter((room) => room.status === "active").length;

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-secondary">
      <div className="mx-auto flex min-h-screen max-w-400">
        <aside className="hidden w-64 shrink-0 border-r border-secondary/8 bg-white p-5 lg:flex lg:flex-col">
          <a href="/partners/dashboard" className="flex items-center gap-3 px-2 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight">Trip Tangy</span>
              <span className="block text-xs text-secondary/50">Partner workspace</span>
            </span>
          </a>
          <p className="mb-2 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary/40">
            Manage your business
          </p>
          <nav className="space-y-1">
            {tabItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigateToTab(id)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ${
                  tab === id
                    ? "bg-secondary text-white shadow-sm"
                    : "text-secondary/65 hover:bg-secondary/5 hover:text-secondary"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                {id === "bookings" && pendingBookings > 0 && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-xs ${tab === id ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
                    {pendingBookings}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-[#f7f8fb] p-4">
            <p className="text-xs font-semibold text-secondary">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-secondary/55">
              Contact the Trip Tangy team for help with your property or bookings.
            </p>
            <a href="/contact" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Contact support <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-secondary/8 bg-white/95 px-4 py-3 backdrop-blur sm:px-7 lg:px-10">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-secondary/45">Partner workspace</p>
                <h1 className="mt-0.5 truncate text-lg font-semibold text-secondary sm:text-xl">
                  {tabItems.find((item) => item.id === tab)?.label}
                </h1>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  title="Refresh dashboard data"
                  onClick={() => void refresh()}
                  className="rounded-xl border border-secondary/10 p-2.5 text-secondary/60 transition hover:bg-secondary/5 hover:text-secondary"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <div className="hidden text-right sm:block">
                  <p className="max-w-48 truncate text-sm font-semibold">{accountName}</p>
                  <p className="max-w-48 truncate text-xs text-secondary/50">{accountEmail}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {accountName.slice(0, 1).toUpperCase()}
                </div>
                <PartnerLogoutButton />
                <div className="lg:hidden">
                  <select
                    aria-label="Partner dashboard section"
                    value={tab}
                    onChange={(event) => navigateToTab(event.target.value as Tab)}
                    className="max-w-36 rounded-lg border border-secondary/15 bg-white px-2 py-2 text-xs font-medium"
                  >
                    {tabItems.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            {error && (
              <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
                <button type="button" className="ml-auto" onClick={() => setError("")} aria-label="Dismiss error"><X className="h-4 w-4" /></button>
              </div>
            )}
            {notice && (
              <div role="status" className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
                <button type="button" className="ml-auto" onClick={() => setNotice("")} aria-label="Dismiss message"><X className="h-4 w-4" /></button>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-secondary/55">
                <RefreshCw className="h-4 w-4 animate-spin" /> Loading your workspace...
              </div>
            ) : (
              <>
                {tab === "overview" && (
                  <Overview
                    accountName={accountName}
                    businessName={profile?.businessName || "Your business"}
                    hotels={hotels}
                    bookings={bookings}
                    rooms={activeRooms}
                    publishedHotels={publishedHotels}
                    totalRooms={totalRooms}
                    pendingBookings={pendingBookings}
                    onNavigate={navigateToTab}
                  />
                )}

                {tab === "properties" && (
                  <section>
                    <PageHeading
                      eyebrow="Your listings"
                      title="Properties"
                      description="Create and maintain your property details, then submit each listing for review."
                      action={<button type="button" className={buttonClass} onClick={() => { setPartnerDestinationQuery(""); setHotelFormError(""); setHotelEditor("new"); }}><Plus className="h-4 w-4" /> Add property</button>}
                    />
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                      <div className="relative max-w-md flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary/35" />
                        <input value={hotelSearch} onChange={(event) => setHotelSearch(event.target.value)} placeholder="Search properties or locations" className={`${inputClass} mt-0 pl-9`} />
                      </div>
                      <span className="self-center text-sm text-secondary/50">{hotels.length} total listing{hotels.length === 1 ? "" : "s"}</span>
                    </div>
                    {filteredHotels.length === 0 ? (
                      <EmptyState title={hotels.length ? "No properties match your search" : "Your first property starts here"} description={hotels.length ? "Try another property name or location." : "Create your listing with the essential details, then add room types and availability."} action={!hotels.length ? <button className={buttonClass} onClick={() => { setPartnerDestinationQuery(""); setHotelFormError(""); setHotelEditor("new"); }} type="button"><Plus className="h-4 w-4" /> Add your first property</button> : undefined} />
                    ) : (
                      <div className="grid gap-4 xl:grid-cols-2">
                        {filteredHotels.map((hotel) => (
                          <HotelCard
                            key={hotel._id}
                            hotel={hotel}
                            busy={saving}
                            onEdit={() => {
                              setPartnerDestinationQuery(hotel.address.city || "");
                              setHotelFormError("");
                              setHotelEditor(hotel);
                            }}
                            onRooms={() => { selectHotel(hotel._id); navigateToTab("rooms"); }}
                            onAvailability={() => { selectHotel(hotel._id); navigateToTab("availability"); }}
                            onSubmit={() => void submitHotel(hotel)}
                            onDeactivate={() => void deactivateHotel(hotel)}
                            onRestore={() => void performAction(() => request(`/api/partners/hotels/${hotel._id}`, { method: "PATCH", body: JSON.stringify({ status: "draft" }) }))}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {tab === "rooms" && (
                  <section>
                    <PageHeading eyebrow="Product setup" title="Room types" description="Set up the room categories guests can book at each property." action={hotels.some((hotel) => hotel.status !== "inactive") ? <button type="button" className={buttonClass} onClick={() => setRoomEditor("new")} disabled={!selectedHotelId}><Plus className="h-4 w-4" /> Add room type</button> : undefined} />
                    <PropertyPicker hotels={hotels} value={selectedHotelId} onChange={selectHotel} />
                    {!selectedHotelId ? (
                      <EmptyState title="Add a property first" description="Room types belong to a property. Create your first property before setting up rooms." action={<button className={buttonClass} onClick={() => navigateToTab("properties")} type="button">Go to properties</button>} />
                    ) : activeRooms.length === 0 ? (
                      <EmptyState title="No room types yet" description={`Add the room categories guests can book at ${activeHotel?.name || "this property"}.`} action={<button className={buttonClass} onClick={() => setRoomEditor("new")} type="button"><Plus className="h-4 w-4" /> Add a room type</button>} />
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2">
                        {activeRooms.map((room) => (
                          <article key={room._id} className="rounded-2xl border border-secondary/8 bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-semibold">{room.name}</h3>
                                <p className="mt-1 text-sm capitalize text-secondary/55">{room.bedType} bed · {room.mealPlan.replaceAll("_", " ")}</p>
                              </div>
                              <StatusBadge status={room.status} />
                            </div>
                            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-secondary/8 py-4 text-sm">
                              <Metric label="From / night" value={money(room.basePrice)} />
                              <Metric label="Total rooms" value={String(room.totalRooms)} />
                              <Metric label="Sleeps" value={String(room.maxOccupancy)} />
                            </div>
                            <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-secondary/55">{room.description || "No room description added."}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button type="button" className={secondaryButtonClass} onClick={() => setRoomEditor(room)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                              <button type="button" className={secondaryButtonClass} disabled={saving} onClick={() => void toggleRoom(room)}>{room.status === "active" ? "Deactivate" : "Reactivate"}</button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {tab === "availability" && (
                  <section>
                    <PageHeading eyebrow="Sellable inventory" title="Availability & rates" description="Set nightly room allotments, prices, minimum stays, or close dates for sale." />
                    <PropertyPicker hotels={hotels.filter((hotel) => hotel.status !== "inactive")} value={selectedHotelId} onChange={selectHotel} />
                    {!selectedHotelId ? (
                      <EmptyState title="Choose an active property" description="Create a property and a room type before adding availability." action={<button className={buttonClass} onClick={() => navigateToTab("properties")} type="button">Manage properties</button>} />
                    ) : activeRooms.filter((room) => room.status === "active").length === 0 ? (
                      <EmptyState title="Add an active room type first" description="Availability is managed per room type. Add a room category to get started." action={<button className={buttonClass} onClick={() => navigateToTab("rooms")} type="button">Manage room types</button>} />
                    ) : (
                      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
                        <form key={`${selectedRoomId}-${availabilityEditor?._id || "new"}`} onSubmit={(event) => void saveAvailability(event)} className="h-fit rounded-2xl border border-secondary/8 bg-white p-5 shadow-sm sm:p-6" noValidate>
                          <h2 className="text-lg font-semibold">{availabilityEditor ? "Edit availability & rate" : "Set dates & rates"}</h2>
                          <p className="mt-1 text-sm leading-5 text-secondary/55">The date range is inclusive. This will update any existing rates in that range.</p>
                          <div className="mt-5 space-y-4">
                            <Field label="Room type">
                              <select required name="roomTypeId" value={selectedRoomId} onChange={(event) => {
                                setSelectedRoomId(event.target.value);
                                setAvailabilityEditor(null);
                                setAvailabilityFromDate("");
                                setAvailabilityToDate("");
                              }} className={inputClass}>
                                <option value="">Select a room type</option>
                                {activeRooms.filter((room) => room.status === "active").map((room) => <option key={room._id} value={room._id}>{room.name}</option>)}
                              </select>
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="From date"><input required type="date" name="fromDate" value={availabilityFromDate} onChange={(event) => setAvailabilityFromDate(event.target.value)} min={new Date().toISOString().slice(0, 10)} max={availabilityToDate || undefined} className={inputClass} /></Field>
                              <Field label="To date"><input required type="date" name="toDate" value={availabilityToDate} onChange={(event) => setAvailabilityToDate(event.target.value)} min={availabilityFromDate || new Date().toISOString().slice(0, 10)} className={inputClass} /></Field>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Rooms on sale"><input required type="number" min="1" name="totalRooms" defaultValue={availabilityEditor?.totalRooms ?? activeRooms.find((room) => room._id === selectedRoomId)?.totalRooms ?? 1} className={inputClass} /></Field>
                              <Field label="Available rooms"><input required type="number" min="0" name="availableRooms" defaultValue={availabilityEditor?.availableRooms ?? activeRooms.find((room) => room._id === selectedRoomId)?.totalRooms ?? 1} className={inputClass} /></Field>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Price per night (INR)"><input required type="number" min="0" step="1" name="price" defaultValue={availabilityEditor?.price ?? activeRooms.find((room) => room._id === selectedRoomId)?.basePrice ?? 0} className={inputClass} /></Field>
                              <Field label="Minimum stay (nights)"><input required type="number" min="1" max="30" name="minStay" defaultValue={availabilityEditor?.minStay ?? 1} className={inputClass} /></Field>
                            </div>
                            <label className="flex items-center gap-2 text-sm text-secondary/70">
                              <input type="checkbox" name="isClosed" defaultChecked={availabilityEditor?.isClosed ?? false} className="h-4 w-4 rounded border-secondary/25 text-primary focus:ring-primary" />
                              Close these dates to new bookings
                            </label>
                            <div className="flex gap-3">
                              {availabilityEditor && <button type="button" className={`${secondaryButtonClass} flex-1`} onClick={() => {
                                setAvailabilityEditor(null);
                                setAvailabilityFromDate("");
                                setAvailabilityToDate("");
                              }}>Cancel edit</button>}
                              <button type="submit" className={`${buttonClass} flex-1`} disabled={saving || !selectedRoomId}>{saving ? "Saving dates..." : availabilityEditor ? "Update availability" : "Save availability"}</button>
                            </div>
                          </div>
                        </form>

                        <div className="overflow-hidden rounded-2xl border border-secondary/8 bg-white shadow-sm">
                          <div className="border-b border-secondary/8 px-5 py-4">
                            <h2 className="font-semibold">Upcoming availability</h2>
                            <p className="mt-1 text-sm text-secondary/55">Rates and room counts for the next 90 days.</p>
                          </div>
                          {inventory.length === 0 ? (
                            <p className="px-5 py-10 text-center text-sm text-secondary/50">No availability entered for this property yet.</p>
                          ) : (
                            <div className="max-h-150 overflow-auto">
                              <table className="w-full min-w-140 text-left text-sm">
                                <thead className="sticky top-0 bg-[#f8f9fb] text-xs font-semibold uppercase tracking-wide text-secondary/50">
                                  <tr><th className="px-5 py-3">Date</th><th className="px-4 py-3">Room</th><th className="px-4 py-3">Available</th><th className="px-4 py-3">Rate</th><th className="px-5 py-3">Status</th><th className="px-4 py-3">Edit</th></tr>
                                </thead>
                                <tbody className="divide-y divide-secondary/6">
                                  {inventory.map((item) => (
                                    <tr key={item._id}>
                                      <td className="whitespace-nowrap px-5 py-3.5">{dateLabel(item.date)}</td>
                                      <td className="px-4 py-3.5">{typeof item.roomTypeId === "object" ? item.roomTypeId.name : rooms.find((room) => room._id === item.roomTypeId)?.name || "Room"}</td>
                                      <td className="px-4 py-3.5">{item.availableRooms} / {item.totalRooms}</td>
                                      <td className="whitespace-nowrap px-4 py-3.5">{money(item.price)}</td>
                                      <td className="px-5 py-3.5"><StatusBadge status={item.isClosed ? "inactive" : "published"} /></td>
                                      <td className="px-4 py-3.5"><button type="button" className={secondaryButtonClass} disabled={saving || !activeRooms.some((room) => room._id === (typeof item.roomTypeId === "object" ? item.roomTypeId._id : item.roomTypeId) && room.status === "active")} onClick={() => editAvailability(item)}><Pencil className="h-3.5 w-3.5" /> Edit</button></td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {tab === "bookings" && (
                  <section>
                    <PageHeading eyebrow="Guest reservations" title="Bookings" description="Review guest details, stay dates, payment state, and reservation status." />
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-sm text-secondary/55">{filteredBookings.length} booking{filteredBookings.length === 1 ? "" : "s"}</div>
                      <div className="relative">
                        <select value={bookingFilter} onChange={(event) => setBookingFilter(event.target.value)} aria-label="Filter bookings by status" className={`${inputClass} mt-0 min-w-44 appearance-none pr-9`}>
                          <option value="all">All bookings</option>
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="expired">Expired</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary/45" />
                      </div>
                    </div>
                    {filteredBookings.length === 0 ? (
                      <EmptyState title={bookings.length ? "No bookings in this view" : "Bookings will appear here"} description={bookings.length ? "Choose another status filter to see more reservations." : "When guests reserve one of your listed properties, you can review their stay and booking status here."} />
                    ) : (
                      <div className="overflow-hidden rounded-2xl border border-secondary/8 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-230 text-left text-sm">
                            <thead className="bg-[#f8f9fb] text-xs font-semibold uppercase tracking-wide text-secondary/50">
                              <tr><th className="px-5 py-3.5">Booking / guest</th><th className="px-4 py-3.5">Property / stay</th><th className="px-4 py-3.5">Guests / rooms</th><th className="px-4 py-3.5">Total</th><th className="px-4 py-3.5">Status</th><th className="px-5 py-3.5">Actions</th></tr>
                            </thead>
                            <tbody className="divide-y divide-secondary/6">
                              {filteredBookings.map((booking) => (
                                <tr key={booking._id} className="align-top">
                                  <td className="px-5 py-4">
                                    <p className="font-semibold">{booking.guestDetails.fullName}</p>
                                    <p className="mt-1 text-xs text-secondary/55">{booking.bookingReference}</p>
                                    <a className="mt-1 block text-xs text-primary hover:underline" href={`mailto:${booking.guestDetails.email}`}>{booking.guestDetails.email}</a>
                                  </td>
                                  <td className="px-4 py-4">
                                    <p className="font-medium">{booking.hotelSnapshot.name}</p>
                                    <p className="mt-1 text-xs text-secondary/55">{dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)} · {booking.nights} night{booking.nights === 1 ? "" : "s"}</p>
                                  </td>
                                  <td className="px-4 py-4">
                                    <p>{booking.guests.adults + booking.guests.children} guests</p>
                                    <p className="mt-1 text-xs text-secondary/55">{booking.rooms.map((room) => `${room.quantity} × ${room.roomName}`).join(", ")}</p>
                                  </td>
                                  <td className="px-4 py-4">
                                    <p className="font-semibold">{money(booking.priceBreakdown.total, booking.priceBreakdown.currency)}</p>
                                    <p className="mt-1"><StatusBadge status={booking.paymentStatus} /></p>
                                  </td>
                                  <td className="px-4 py-4"><StatusBadge status={booking.bookingStatus} /></td>
                                  <td className="px-5 py-4">
                                    <div className="flex flex-col items-start gap-2">
                                      {booking.bookingStatus === "pending" && (
                                        <button type="button" className={`${secondaryButtonClass} min-h-8 px-2.5 py-1 text-xs`} disabled={saving || booking.paymentStatus !== "paid"} title={booking.paymentStatus !== "paid" ? "Payment must be marked paid before confirmation" : ""} onClick={() => void updateBooking(booking, "confirmed")}><Check className="h-3.5 w-3.5" /> Confirm</button>
                                      )}
                                      {(booking.bookingStatus === "pending" || booking.bookingStatus === "confirmed") && (
                                        <button type="button" className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50" disabled={saving} onClick={() => void updateBooking(booking, "cancelled")}><X className="h-3.5 w-3.5" /> Cancel</button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="border-t border-secondary/8 bg-amber-50/60 px-5 py-3 text-xs leading-5 text-amber-900/80">
                          Refunds are not processed from this dashboard. If a paid booking is cancelled, arrange any applicable refund through your payment provider.
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {tab === "profile" && profile && (
                  <section>
                    <PageHeading eyebrow="Account details" title="Business profile" description="Keep your legal and contact information accurate for partner communication and listing records." />
                    <form onSubmit={(event) => void saveProfile(event)} className="max-w-3xl rounded-2xl border border-secondary/8 bg-white p-5 shadow-sm sm:p-7" noValidate>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Business name"><input required name="businessName" defaultValue={profile.businessName} className={inputClass} /></Field>
                        <Field label="Business type"><input required name="businessType" defaultValue={profile.businessType} className={inputClass} /></Field>
                        <Field label="Business owner"><input required name="ownerName" defaultValue={profile.ownerName} className={inputClass} /></Field>
                        <Field label="Business email"><input required type="email" name="email" defaultValue={profile.email} className={inputClass} /></Field>
                        <Field label="Business phone"><input required type="tel" name="phone" defaultValue={profile.phone} className={inputClass} /></Field>
                        <Field label="GSTIN (optional)"><input name="gstNumber" maxLength={15} defaultValue={profile.gstNumber || ""} className={`${inputClass} uppercase`} /></Field>
                        <Field label="Business address" className="sm:col-span-2"><textarea required name="address" rows={3} defaultValue={profile.address} className={inputClass} /></Field>
                        <Field label="City"><input required name="city" defaultValue={profile.city} className={inputClass} /></Field>
                        <Field label="State"><input required name="state" defaultValue={profile.state} className={inputClass} /></Field>
                        <Field label="Pincode"><input required name="pincode" defaultValue={profile.pincode} className={inputClass} /></Field>
                        <Field label="Country"><input required name="country" defaultValue={profile.country} className={inputClass} /></Field>
                      </div>
                      <div className="mt-6 flex flex-col justify-between gap-4 border-t border-secondary/8 pt-5 sm:flex-row sm:items-center">
                        <p className="text-xs text-secondary/50">Partner verification: <span className="font-semibold capitalize text-emerald-700">{profile.verificationStatus}</span></p>
                        <button type="submit" className={buttonClass} disabled={saving}>{saving ? "Saving profile..." : "Save business profile"}</button>
                      </div>
                    </form>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {hotelEditor && (
        <Modal title={hotelEditor === "new" ? "Add a property" : "Edit property"} onClose={() => setHotelEditor(null)}>
          <form
            onSubmit={(event) => void saveHotel(event)}
            onChange={() => setHotelFormError("")}
            className="space-y-7"
            noValidate
          >
            {hotelFormError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{hotelFormError}</span>
              </div>
            )}
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-secondary/55">Property details</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Property name"><input required name="name" defaultValue={hotelEditor === "new" ? "" : hotelEditor.name} className={inputClass} /></Field>
                <Field label="Property type">
                  <select required name="propertyType" defaultValue={hotelEditor === "new" ? "hotel" : hotelEditor.propertyType} className={inputClass}>
                    <option value="hotel">Hotel</option><option value="resort">Resort</option><option value="guest_house">Guest house</option><option value="hostel">Hostel</option><option value="homestay">Homestay</option><option value="villa">Villa</option><option value="apartment">Apartment</option>
                  </select>
                </Field>
                <Field label="Star rating (optional)">
                  <select name="starRating" defaultValue={hotelEditor === "new" ? "" : hotelEditor.starRating ?? ""} className={inputClass}>
                    <option value="">Not rated</option>{[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? "" : "s"}</option>)}
                  </select>
                </Field>
                <Field label="Amenities (comma separated)"><input name="amenities" defaultValue={hotelEditor === "new" ? "" : hotelEditor.amenities.join(", ")} placeholder="Wi-Fi, Pool, Parking" className={inputClass} /></Field>
                <Field label="Latitude (optional)"><input type="number" step="any" min="-90" max="90" name="latitude" defaultValue={hotelEditor === "new" ? "" : hotelEditor.location?.latitude ?? ""} placeholder="e.g. 19.0760" className={inputClass} /></Field>
                <Field label="Longitude (optional)"><input type="number" step="any" min="-180" max="180" name="longitude" defaultValue={hotelEditor === "new" ? "" : hotelEditor.location?.longitude ?? ""} placeholder="e.g. 72.8777" className={inputClass} /></Field>
                <Field label="Description" className="sm:col-span-2"><textarea required name="description" rows={4} defaultValue={hotelEditor === "new" ? "" : hotelEditor.description} className={inputClass} /></Field>
                <ImageUploadField
                  label="Property photos"
                  initialImages={
                    hotelEditor === "new"
                      ? []
                      : hotelEditor.images.map(({ url, alt }) => ({ url, alt }))
                  }
                  disabled={saving}
                  onUploadingChange={setUploadingImages}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Check-in"><input type="time" name="checkInTime" defaultValue={hotelEditor === "new" ? "14:00" : hotelEditor.checkInTime} className={inputClass} /></Field>
                  <Field label="Check-out"><input type="time" name="checkOutTime" defaultValue={hotelEditor === "new" ? "11:00" : hotelEditor.checkOutTime} className={inputClass} /></Field>
                </div>
              </div>
            </section>
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-secondary/55">Property address</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Address line 1" className="sm:col-span-2"><input required name="addressLine1" defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.addressLine1} className={inputClass} /></Field>
                <Field label="Address line 2"><input name="addressLine2" defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.addressLine2 || ""} className={inputClass} /></Field>
                <Field label="Landmark"><input name="landmark" defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.landmark || ""} className={inputClass} /></Field>
                <Field label="City">
                  <input
                    required
                    name="city"
                    defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.city}
                    onChange={(event) => setPartnerDestinationQuery(event.target.value)}
                    className={inputClass}
                  />
                </Field>
                <Field label="Existing destination (optional)">
                  <select
                    name="destinationId"
                    defaultValue={hotelEditor === "new" ? "" : hotelEditor.destinationId || ""}
                    className={inputClass}
                  >
                    <option value="">Choose a destination</option>
                    {partnerDestinationOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}{option.subtitle ? ` — ${option.subtitle}` : ""}
                      </option>
                    ))}
                  </select>
                  <span className="mt-1 block text-xs font-normal text-secondary/45">
                    Select the existing city or area to keep listings consistent.
                  </span>
                </Field>
                <Field label="State"><input required name="state" defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.state} className={inputClass} /></Field>
                <Field label="Pincode"><input required name="pincode" defaultValue={hotelEditor === "new" ? "" : hotelEditor.address.pincode} className={inputClass} /></Field>
                <Field label="Country"><input required name="country" defaultValue={hotelEditor === "new" ? "India" : hotelEditor.address.country} className={inputClass} /></Field>
                <Field label="Cancellation policy" className="sm:col-span-2"><textarea name="cancellationPolicy" rows={2} defaultValue={hotelEditor === "new" ? "" : hotelEditor.policies?.cancellationPolicy || ""} className={inputClass} /></Field>
                <Field label="Child policy"><textarea name="childPolicy" rows={2} defaultValue={hotelEditor === "new" ? "" : hotelEditor.policies?.childPolicy || ""} className={inputClass} /></Field>
                <Field label="Pet policy"><textarea name="petPolicy" rows={2} defaultValue={hotelEditor === "new" ? "" : hotelEditor.policies?.petPolicy || ""} className={inputClass} /></Field>
                <Field label="Smoking policy"><textarea name="smokingPolicy" rows={2} defaultValue={hotelEditor === "new" ? "" : hotelEditor.policies?.smokingPolicy || ""} className={inputClass} /></Field>
                <Field label="Additional information"><textarea name="additionalInfo" rows={2} defaultValue={hotelEditor === "new" ? "" : hotelEditor.policies?.additionalInfo || ""} className={inputClass} /></Field>
              </div>
            </section>
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-secondary/8 pt-5 sm:flex-row">
              <button type="button" className={secondaryButtonClass} onClick={() => setHotelEditor(null)}>Cancel</button>
              <button type="submit" className={buttonClass} disabled={saving || uploadingImages}>{uploadingImages ? "Uploading images..." : saving ? "Saving..." : hotelEditor === "new" ? "Create property draft" : "Save property"}</button>
            </div>
          </form>
        </Modal>
      )}

      {roomEditor && (
        <Modal title={roomEditor === "new" ? "Add a room type" : "Edit room type"} onClose={() => setRoomEditor(null)}>
          <form onSubmit={(event) => void saveRoom(event)} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Room type name"><input required name="name" defaultValue={roomEditor === "new" ? "" : roomEditor.name} placeholder="Deluxe King Room" className={inputClass} /></Field>
              <Field label="Bed type"><select name="bedType" defaultValue={roomEditor === "new" ? "king" : roomEditor.bedType} className={inputClass}><option value="single">Single</option><option value="double">Double</option><option value="queen">Queen</option><option value="king">King</option><option value="twin">Twin</option></select></Field>
              <Field label="Max adults"><input required type="number" min="1" max="20" name="maxAdults" defaultValue={roomEditor === "new" ? 2 : roomEditor.maxAdults} className={inputClass} /></Field>
              <Field label="Max children"><input type="number" min="0" max="20" name="maxChildren" defaultValue={roomEditor === "new" ? 0 : roomEditor.maxChildren} className={inputClass} /></Field>
              <Field label="Total room count"><input required type="number" min="1" name="totalRooms" defaultValue={roomEditor === "new" ? 1 : roomEditor.totalRooms} className={inputClass} /></Field>
              <Field label="Room size (m², optional)"><input type="number" min="1" name="roomSize" defaultValue={roomEditor === "new" ? "" : roomEditor.roomSize || ""} className={inputClass} /></Field>
              <Field label="Base price per night (INR)"><input required type="number" min="0" step="1" name="basePrice" defaultValue={roomEditor === "new" ? 0 : roomEditor.basePrice} className={inputClass} /></Field>
              <Field label="Meal plan"><select name="mealPlan" defaultValue={roomEditor === "new" ? "room_only" : roomEditor.mealPlan} className={inputClass}><option value="room_only">Room only</option><option value="breakfast">Breakfast</option><option value="half_board">Half board</option><option value="full_board">Full board</option></select></Field>
              <Field label="Max occupancy"><input required type="number" min="1" max="30" name="maxOccupancy" defaultValue={roomEditor === "new" ? 2 : roomEditor.maxOccupancy} className={inputClass} /></Field>
              <Field label="Amenities (comma separated)"><input name="amenities" defaultValue={roomEditor === "new" ? "" : roomEditor.amenities.join(", ")} className={inputClass} /></Field>
              <ImageUploadField
                label="Room photos"
                initialImages={
                  roomEditor === "new"
                    ? []
                    : roomEditor.images.map(({ url, alt }) => ({ url, alt }))
                }
                disabled={saving}
                onUploadingChange={setUploadingImages}
              />
              <Field label="Description" className="sm:col-span-2"><textarea name="description" rows={3} defaultValue={roomEditor === "new" ? "" : roomEditor.description} className={inputClass} /></Field>
            </div>
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-secondary/8 pt-5 sm:flex-row">
              <button type="button" className={secondaryButtonClass} onClick={() => setRoomEditor(null)}>Cancel</button>
              <button type="submit" className={buttonClass} disabled={saving || uploadingImages}>{uploadingImages ? "Uploading images..." : saving ? "Saving..." : roomEditor === "new" ? "Create room type" : "Save room type"}</button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary/55">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-secondary/50">{label}</p><p className="mt-1 font-semibold text-secondary">{value}</p></div>;
}

function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-secondary/15 bg-white px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-secondary/55">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

function PropertyPicker({
  hotels,
  value,
  onChange,
}: {
  hotels: HotelRecord[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-5 flex max-w-xl items-center gap-3 rounded-2xl border border-secondary/8 bg-white p-4">
      <Building2 className="h-5 w-5 shrink-0 text-primary" />
      <label className="min-w-0 flex-1 text-xs font-semibold text-secondary/55">
        Working on property
        <select value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass} mt-1`}>
          <option value="">Select a property</option>
          {hotels.map((hotel) => <option key={hotel._id} value={hotel._id}>{hotel.name} — {hotel.address.city}</option>)}
        </select>
      </label>
    </div>
  );
}

function HotelCard({
  hotel,
  busy,
  onEdit,
  onRooms,
  onAvailability,
  onSubmit,
  onDeactivate,
  onRestore,
}: {
  hotel: HotelRecord;
  busy: boolean;
  onEdit: () => void;
  onRooms: () => void;
  onAvailability: () => void;
  onSubmit: () => void;
  onDeactivate: () => void;
  onRestore: () => void;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-secondary/8 bg-white shadow-sm">
      <div className="flex min-h-32 items-center justify-between gap-4 bg-linear-to-br from-secondary to-[#174282] px-5 py-5 text-white sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={hotel.status} />
            {hotel.starRating && <span className="text-sm text-amber-200">{"★".repeat(hotel.starRating)}</span>}
          </div>
          <h3 className="mt-3 truncate text-xl font-semibold">{hotel.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/65"><MapPin className="h-3.5 w-3.5" />{hotel.address.city}, {hotel.address.state}</p>
        </div>
        <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 sm:flex"><Building2 className="h-6 w-6" /></span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-secondary/60">{hotel.description}</p>
        {hotel.status === "rejected" && hotel.rejectionReason && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-800">Review note: {hotel.rejectionReason}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={secondaryButtonClass} onClick={onEdit}><Pencil className="h-3.5 w-3.5" /> Edit</button>
          <button type="button" className={secondaryButtonClass} onClick={onRooms}>Rooms</button>
          <button type="button" className={secondaryButtonClass} onClick={onAvailability}>Availability</button>
          {(hotel.status === "draft" || hotel.status === "rejected") && <button type="button" className={`${buttonClass} min-h-10 px-3`} disabled={busy} onClick={onSubmit}>Submit for review</button>}
          {hotel.status === "inactive" ? (
            <button type="button" className={secondaryButtonClass} disabled={busy} onClick={onRestore}>Restore as draft</button>
          ) : (
            <button type="button" aria-label={`Deactivate ${hotel.name}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" disabled={busy} onClick={onDeactivate}><Trash2 className="h-3.5 w-3.5" /> Deactivate</button>
          )}
        </div>
        {hotel.status === "pending_review" && <p className="mt-3 flex items-center gap-2 text-xs text-amber-800"><Clock3 className="h-3.5 w-3.5" /> Your listing is with our team for review.</p>}
      </div>
    </article>
  );
}

function Overview({
  accountName,
  businessName,
  hotels,
  bookings,
  rooms,
  publishedHotels,
  totalRooms,
  pendingBookings,
  onNavigate,
}: {
  accountName: string;
  businessName: string;
  hotels: HotelRecord[];
  bookings: BookingRecord[];
  rooms: RoomRecord[];
  publishedHotels: number;
  totalRooms: number;
  pendingBookings: number;
  onNavigate: (tab: Tab) => void;
}) {
  const recent = bookings.slice(0, 5);
  const setupSteps = [
    { done: hotels.length > 0, label: "Add your first property", tab: "properties" as Tab },
    { done: rooms.length > 0, label: "Create a room type", tab: "rooms" as Tab },
    { done: publishedHotels > 0, label: "Get a property approved", tab: "properties" as Tab },
    { done: bookings.length > 0, label: "Welcome your first booking", tab: "bookings" as Tab },
  ];
  return (
    <section>
      <div className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-7 text-white sm:px-8 sm:py-9">
        <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffc15a]">{businessName}</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Good to see you, {accountName.split(" ")[0]}.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">Your workspace for properties, room rates, availability, and guest bookings.</p>
          </div>
          <button type="button" onClick={() => onNavigate("properties")} className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 md:self-auto"><Plus className="h-4 w-4" /> Add a property</button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Building2} label="Properties" value={String(hotels.length)} detail={`${publishedHotels} published`} />
        <StatCard icon={BedDouble} label="Active room types" value={String(totalRooms)} detail="For selected property" />
        <StatCard icon={CalendarDays} label="Recent bookings" value={String(bookings.length)} detail="Latest 200 reservations" />
        <StatCard icon={Clock3} label="Needs attention" value={String(pendingBookings)} detail="Pending guest requests" highlight={pendingBookings > 0} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-secondary/8 bg-white">
          <div className="flex items-center justify-between border-b border-secondary/8 px-5 py-4">
            <div><h3 className="font-semibold">Recent bookings</h3><p className="mt-1 text-xs text-secondary/50">Latest guest reservations for your properties</p></div>
            <button type="button" onClick={() => onNavigate("bookings")} className="inline-flex items-center gap-1 text-xs font-semibold text-primary">All bookings <ArrowUpRight className="h-3.5 w-3.5" /></button>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-secondary/50">Your bookings will appear here once a guest makes a reservation.</p>
          ) : (
            <div className="divide-y divide-secondary/6">
              {recent.map((booking) => (
                <div key={booking._id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{booking.guestDetails.fullName}</p>
                    <p className="mt-1 truncate text-xs text-secondary/50">{booking.hotelSnapshot.name} · {dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-sm font-semibold">{money(booking.priceBreakdown.total, booking.priceBreakdown.currency)}</span>
                    <StatusBadge status={booking.bookingStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-secondary/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-semibold">Getting started</h3><p className="mt-1 text-xs text-secondary/50">Your listing launch checklist</p></div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><CircleDollarSign className="h-4 w-4" /></span>
          </div>
          <div className="mt-5 space-y-2">
            {setupSteps.map((step) => (
              <button type="button" key={step.label} onClick={() => onNavigate(step.tab)} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-secondary/5">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step.done ? "bg-emerald-100 text-emerald-700" : "border border-secondary/15 text-secondary/40"}`}>{step.done ? <Check className="h-3.5 w-3.5" /> : <span className="text-xs">·</span>}</span>
                <span className={`text-sm ${step.done ? "text-secondary/45 line-through" : "font-medium text-secondary"}`}>{step.label}</span>
                {!step.done && <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-secondary/35" />}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => onNavigate("profile")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-secondary/10 px-4 py-3 text-sm font-semibold text-secondary transition hover:border-primary/30 hover:text-primary"><ShieldCheck className="h-4 w-4" /> Review business profile</button>
        </div>
      </div>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  highlight = false,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
  detail: string;
  highlight?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-secondary/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-secondary/55">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${highlight ? "bg-amber-100 text-amber-800" : "bg-primary/10 text-primary"}`}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-secondary/45">{detail}</p>
    </article>
  );
}
