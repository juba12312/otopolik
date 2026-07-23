"use client";

import { useState, type FormEvent } from "react";

type MatchCandidate = {
  brand: string;
  model: string;
  displayModel: string;
  bodyType: string;
  priceTier: number;
  source: "deterministic" | "llm";
  year?: string;
};

type MatchResponse =
  | { status: "matched"; candidate: MatchCandidate }
  | { status: "needs_disambiguation"; candidates: MatchCandidate[] }
  | { status: "no_match"; message?: string }
  | { error: string };

type Props = {
  onResolved: (candidate: MatchCandidate) => void;
};

const ERROR_MESSAGES: Record<string, string> = {
  ai_unavailable:
    "Metinle araç bulma şu anda kapalı. Aşağıdaki alanlardan seçime devam edebilirsiniz.",
  cok_fazla_istek:
    "Çok sık deneme yaptınız. Kısa bir süre sonra yeniden deneyin.",
  arac_metni_gerekli: "Marka ve model içeren bir araç tarifi yazın.",
  arac_metni_cok_uzun: "Araç tarifini biraz kısaltıp yeniden deneyin.",
};

export default function VehicleMatchInput({ onResolved }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery || loading) return;

    setLoading(true);
    setMessage(null);
    setCandidates([]);

    try {
      const response = await fetch("/api/ai/vehicle-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmedQuery }),
      });
      const payload = (await response.json()) as MatchResponse;

      if (!response.ok || "error" in payload) {
        const errorCode = "error" in payload ? payload.error : "";
        setMessage(
          ERROR_MESSAGES[errorCode] ??
            "Araç eşleştirilemedi. Manuel seçim alanlarını kullanabilirsiniz."
        );
        return;
      }

      if (payload.status === "matched") {
        onResolved(payload.candidate);
        setMessage(
          `${payload.candidate.brand} ${payload.candidate.displayModel} alanlara aktarıldı.`
        );
        return;
      }

      if (payload.status === "needs_disambiguation") {
        setCandidates(payload.candidates);
        setMessage("Birden fazla araç bulundu. Doğru seçeneği belirleyin.");
        return;
      }

      setMessage(
        payload.message ??
          "Eşleşme bulunamadı. Aşağıdaki alanlardan manuel seçim yapabilirsiniz."
      );
    } catch {
      setMessage(
        "Bağlantı kurulamadı. Aşağıdaki manuel araç seçimi çalışmaya devam ediyor."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleCandidate(candidate: MatchCandidate) {
    onResolved(candidate);
    setCandidates([]);
    setMessage(
      `${candidate.brand} ${candidate.displayModel} alanlara aktarıldı.`
    );
  }

  return (
    <div className="mt-5 rounded-xl border border-black/10 bg-[#f8f7f3] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#e3262e]">
            Hızlı eşleştirme
          </p>
          <h3 className="mt-1 font-heading text-lg font-bold text-[#111214]">
            Araç metniyle bul
          </h3>
          <p className="mt-1 text-xs leading-5 text-black/50">
            Günlük yazın; eşleşen katalog aracını alanlara aktaralım.
          </p>
        </div>
        <span className="rounded-full border border-[#e3262e]/20 bg-[#e3262e]/[0.07] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#c91f28]">
          Akıllı bul
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <label className="sr-only" htmlFor="vehicle-match-query">
          Araç tarifi
        </label>
        <input
          id="vehicle-match-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={200}
          placeholder="Örn. 2019 Passat variant veya 19 model Egea"
          className="min-h-12 flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#111214] placeholder:text-black/35 focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="btn-press min-h-12 rounded-xl bg-[#e3262e] px-5 text-sm font-bold text-white hover:bg-[#c91f28] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {loading ? "Eşleştiriliyor…" : "Eşleştir"}
        </button>
      </form>

      {message ? (
        <p
          aria-live="polite"
          className="mt-3 text-xs leading-5 text-black/55"
        >
          {message}
        </p>
      ) : null}

      {candidates.length > 0 ? (
        <div className="mt-3 grid gap-2" aria-label="Araç seçenekleri">
          {candidates.map((candidate) => (
            <button
              key={`${candidate.brand}-${candidate.model}`}
              type="button"
              onClick={() => handleCandidate(candidate)}
              className="btn-press flex min-h-12 items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3 text-left hover:border-black/20"
            >
              <span>
                <span className="block text-sm font-bold text-[#111214]">
                  {candidate.brand} {candidate.displayModel}
                </span>
                <span className="mt-0.5 block text-[11px] text-black/45">
                  {candidate.bodyType}
                  {candidate.year ? ` · ${candidate.year}` : ""}
                </span>
              </span>
              <span className="text-xs font-bold text-[#e3262e]">Seç</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
