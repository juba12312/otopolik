// =============================================================
// AC-D2 — createOrder reject deterministik davranış testi
// =============================================================
// Convex yapılandırılı ama mutation reject ederken:
//  - hata ele alınır (unhandled rejection yok),
//  - console.error dâhil hata basılmaz,
//  - sepet TEMİZLENMEZ, yönlendirme YAPILMAZ,
//  - teyit (pending) UI'ı korunur.
// =============================================================

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CartItem } from "@/lib/types";

const REJECTION_SENTINEL = "INJECTED_CONVEX_REJECTION_9f3a";

const pushMock = vi.fn();
const clearCartMock = vi.fn();
const createOrderMock = vi.fn(() =>
  Promise.reject(new Error(REJECTION_SENTINEL))
);

const cartItem: CartItem = {
  slug: "bagaj-cantasi-test", // araç gerektirmeyen kalem → araç doğrulaması yok
  name: "Bagaj Çantası",
  image: "/media/x.png",
  price: 2000,
  color: "Siyah",
  quantity: 1,
  configuration: { vehicle: "" },
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("convex/react", () => ({
  useMutation: () => createOrderMock,
}));

vi.mock("@/lib/convex-client", () => ({
  isConvexConfiguredClient: () => true,
}));

vi.mock("@/context/cart-context", () => ({
  useCart: () => ({
    items: [cartItem],
    totalPrice: cartItem.price * cartItem.quantity,
    isHydrated: true,
    clearCart: clearCartMock,
  }),
}));

import CheckoutPageClient from "./CheckoutPageClient";

const content = { title: "Ödeme", description: "Sipariş" };

let unhandled = 0;
function onUnhandled() {
  unhandled += 1;
}
let replacedUrl = "";

beforeEach(() => {
  pushMock.mockClear();
  clearCartMock.mockClear();
  createOrderMock.mockClear();
  unhandled = 0;
  replacedUrl = "";
  window.addEventListener("unhandledrejection", onUnhandled);
  // window.open engellenmemiş sahte pencere döndürür; WhatsApp hedefi yakalanır.
  vi.stubGlobal(
    "open",
    vi.fn(() => ({
      opener: null as unknown,
      location: {
        replace: (u: string) => {
          replacedUrl = String(u);
        },
      },
      focus: vi.fn(),
      close: vi.fn(),
    }))
  );
});

afterEach(() => {
  window.removeEventListener("unhandledrejection", onUnhandled);
  vi.unstubAllGlobals();
});

describe("CheckoutPageClient — createOrder rejection (AC-D2)", () => {
  it("rejection ele alınır; sepet/rota korunur; console.error basılmaz", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();

    render(<CheckoutPageClient content={content} />);

    await user.type(screen.getByLabelText(/Ad Soyad/i), "Ahmet Yılmaz");
    await user.type(screen.getByLabelText(/Telefon/i), "05551234567");
    await user.selectOptions(screen.getByLabelText(/Şehir/i), "İstanbul");
    await user.type(screen.getByLabelText(/İlçe/i), "Kadıköy");
    await user.type(
      screen.getByLabelText(/^Adres/i),
      "Test Mahallesi 123. Sokak No 5 Daire 3"
    );
    await user.click(screen.getByRole("checkbox"));

    await user.click(screen.getByTestId("prepare-summary"));

    // Teyit paneli görünür (pending UI korunur).
    await waitFor(() =>
      expect(screen.getByTestId("whatsapp-confirm-panel")).toBeInTheDocument()
    );

    // createOrder çağrıldı ve reject etti; akış devam etti.
    await waitFor(() => expect(createOrderMock).toHaveBeenCalledTimes(1));

    // WhatsApp hedefi/metni reject'ten bağımsız olarak hazırlandı (AC-D2).
    expect(replacedUrl).toMatch(/^https:\/\/wa\.me\//);
    const waText = decodeURIComponent(new URL(replacedUrl).searchParams.get("text") ?? "");
    expect(waText).toContain("Yeni Sipariş Talebi");
    expect(waText).toContain("Bagaj Çantası");
    expect(waText).toContain("Genel Toplam");
    expect(waText).not.toContain("�"); // mojibake/replacement char yok

    // Sepet temizlenmedi, yönlendirme olmadı.
    expect(clearCartMock).not.toHaveBeenCalled();
    expect(pushMock).not.toHaveBeenCalled();

    // Unhandled rejection yok.
    await new Promise((r) => setTimeout(r, 0));
    expect(unhandled).toBe(0);

    // Enjekte edilen hata hiçbir console.error çağrısında görünmez.
    const loggedSentinel = errorSpy.mock.calls.some((call) =>
      call.some((arg) => String(arg).includes(REJECTION_SENTINEL))
    );
    expect(loggedSentinel).toBe(false);

    errorSpy.mockRestore();
  });
});
