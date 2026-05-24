import { useState, useRef, useCallback } from "react";

const Y = "#F5C518";
const W = "#FFFFFF";
const BG = "#0A0A0A";

const SLIDES = [
  {
    id: 1, type: "cover",
    tag: "DEHB × BRUKSİZM",
    title: "Sabah çenen\nağrıyorsa\nbu DEHB ile\nilgili olabilir.",
    hl: ["DEHB"],
    footer: "Souto-Souza meta-analizi + güncel literatür",
  },
  {
    id: 2, type: "stat",
    tag: "VERİ",
    title: "%57",
    sub: "DEHB tanılı bireylerde\ndiş gıcırdatma oranı %57.6.",
    body: "Genel nüfusta %8-13.\nÇocuklarda risk 3 kat (OR 2.94).\n\n◆ Uyanık bruksizmde risk 10 kat (OR 10.64).",
  },
  {
    id: 3, type: "text",
    tag: "PARADOKS",
    title: "Sadece çocuk\nsorunu sanıyorsun.\nDeğil.",
    hl: ["Değil."],
    body: "Çocuk DEHB'liler büyür.\nBruksizm büyür.\n\nÇoğu yetişkin dişlerini\ngün boyu sıktığını fark\nbile etmez.\n\n◆ Eşi söyleyene veya diş hekimi söyleyene kadar.",
  },
  {
    id: 4, type: "text",
    tag: "NEDEN",
    title: "Beyin yüksek\nuyarılmada\nçalışıyor.",
    hl: ["yüksek"],
    body: "DEHB sinir sistemi\nbazal düzeyde gergin.\n\nGerginlik kas tonusuna\ndönüşüyor.\n\n◆ Çene kasları (masseter, temporal) bu gerilimi orantısız emiyor.",
  },
  {
    id: 5, type: "text",
    tag: "DOPAMİN",
    title: "Asıl suçlu\nmezokortikal\nyolak.",
    hl: ["mezokortikal"],
    body: "Dopamin ve norepinefrin\neksikliği.\n\n◆ Motor inhibisyon zayıf.\n\nÇene kasları kontrol\ndışı kasılıyor.\n\nAynı yolak DEHB'nin\nde merkez devresi.",
  },
  {
    id: 6, type: "text",
    tag: "FARKINDA DEĞİL",
    title: "İnteroseptif\nfarkındalık eksik.",
    hl: ["İnteroseptif"],
    body: "DEHB beyni vücut içi\nsinyalleri zor algılıyor.\n\n◆ Kas gerginliği, ağrı, yorgunluk — bilince geç ulaşıyor.\n\nHasar olduğunda\nfark ediliyor.",
  },
  {
    id: 7, type: "text",
    tag: "İLAÇ",
    title: "Stimülan ilaçlar\nbruksizmi\nartırabilir.",
    hl: ["artırabilir."],
    body: "Metilfenidat ve amfetamin:\nDA/NE artışı motor\ntonusu da artırır.\n\n◆ Atomoksetin için EMA güvenlik bildirimi var.\n\nAma ilacı kesmek çözüm değil.\nDoz veya zamanlama ayarlanır.",
  },
  {
    id: 8, type: "text",
    tag: "SONUÇLAR",
    title: "Sessizce diş\nsistemini\nyıkıyor.",
    hl: ["yıkıyor."],
    body: "Mine aşınması.\nDiş kırılmaları.\nÇene eklemi sorunu.\nSabah baş ağrısı.\nKulak ağrısı.\nMasseter hipertrofisi.\n\n◆ Yıllar içinde binlerce TL tedavi.",
  },
  {
    id: 9, type: "text",
    tag: "ÇÖZÜM",
    title: "Diş hekimi +\npsikiyatr +\ngece plaği.",
    hl: ["gece plaği."],
    body: "Gece plaği hasarı önler —\nbruksizmi durdurmaz.\n\n◆ DEHB doğru yönetilirse bruksizm hafifler.\n\nKlonidin/guanfasin hem DEHB'ye\nhem bruksizme iyi geliyor.",
  },
  {
    id: 10, type: "cta",
    tag: "SONUÇ",
    title: "Kötü alışkanlık\ndeğil.\nNörolojik bir\ndavranış.",
    hl: ["değil.", "Nörolojik"],
    body: "Kaynak:\nSouto-Souza et al. (2020)\nSleep Medicine Reviews\nEMA güvenlik bildirimi\n+ Sahin (2024) Türkiye",
    footer: "Kaydet. Paylaş.",
  },
];

// Başlıkta belirtilen kelimeleri sarıya boyar, \n'ye göre satır satır işler
function renderTitle(title, hl, fontSize) {
  const baseStyle = {
    fontSize,
    fontWeight: 900,
    color: W,
    lineHeight: 1.05,
    margin: 0,
    marginBottom: 12,
    letterSpacing: -1,
  };

  if (!hl || hl.length === 0) {
    return <h1 style={{ ...baseStyle, whiteSpace: "pre-line" }}>{title}</h1>;
  }

  const lines = title.split("\n");
  return (
    <h1 style={baseStyle}>
      {lines.map((line, li) => {
        let parts = [{ text: line, yellow: false }];
        hl.forEach((word) => {
          parts = parts.flatMap((part) => {
            if (part.yellow) return [part];
            const idx = part.text.indexOf(word);
            if (idx === -1) return [part];
            return [
              { text: part.text.slice(0, idx), yellow: false },
              { text: word, yellow: true },
              { text: part.text.slice(idx + word.length), yellow: false },
            ].filter((p) => p.text !== "");
          });
        });
        return (
          <span key={li} style={{ display: "block" }}>
            {parts.map((p, pi) => (
              <span key={pi} style={p.yellow ? { color: Y } : {}}>
                {p.text}
              </span>
            ))}
          </span>
        );
      })}
    </h1>
  );
}

// Body metnini ◆ ile başlayan satırlar için highlight box'a dönüştürür
function renderBody(body) {
  return body.split("\n").map((line, i) => {
    if (line.startsWith("◆")) {
      return (
        <div
          key={i}
          style={{
            borderLeft: `3px solid ${Y}`,
            background: `${W}08`,
            padding: "5px 10px",
            marginTop: 5,
            marginBottom: 5,
          }}
        >
          <span style={{ color: W, fontWeight: 700 }}>{line.slice(1).trim()}</span>
        </div>
      );
    }
    if (line === "") return <div key={i} style={{ height: 6 }} />;
    return <span key={i} style={{ display: "block" }}>{line}</span>;
  });
}

export default function Carousel() {
  const [cur, setCur] = useState(0);
  const tx = useRef(0);
  const go = useCallback((i) => { if (i >= 0 && i < SLIDES.length) setCur(i); }, []);
  const s = SLIDES[cur];
  const isCover = s.type === "cover" || s.type === "cta";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#000", padding: 16, fontFamily: "'Helvetica Neue', 'Arial', sans-serif" }}>
      <div
        onTouchStart={(e) => { tx.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = tx.current - e.changedTouches[0].clientX; if (Math.abs(d) > 40) d > 0 ? go(cur + 1) : go(cur - 1); }}
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.clientX - r.left > r.width / 2 ? go(cur + 1) : go(cur - 1); }}
        style={{ width: 420, height: 420, maxWidth: "100%", aspectRatio: "1/1", background: BG, position: "relative", overflow: "hidden", cursor: "pointer", userSelect: "none", border: `2px solid ${Y}22` }}
      >
        {/* Köşe L-braketleri */}
        <div style={{ position: "absolute", top: 0, left: 0, width: 28, height: 2, background: Y }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 2, height: 28, background: Y }} />
        <div style={{ position: "absolute", bottom: 0, right: 0, width: 28, height: 2, background: Y }} />
        <div style={{ position: "absolute", bottom: 0, right: 0, width: 2, height: 28, background: Y }} />

        {/* Kapak/CTA köşegen sarı element */}
        {isCover && (
          <div style={{ position: "absolute", inset: 0, background: Y, opacity: 0.04, clipPath: "polygon(0 65%, 100% 82%, 100% 100%, 0 100%)", pointerEvents: "none" }} />
        )}

        {/* Progress bar */}
        <div style={{ position: "absolute", top: 14, left: 24, right: 24, display: "flex", gap: 4, zIndex: 10 }}>
          {SLIDES.map((_, i) => (
            <div key={i} onClick={(e) => { e.stopPropagation(); go(i); }}
              style={{ flex: 1, height: 3, background: i <= cur ? Y : `${W}15`, transition: "all 0.3s", cursor: "pointer" }} />
          ))}
        </div>

        {/* Slayt sayacı */}
        <div style={{ position: "absolute", bottom: 24, right: 28, fontSize: 11, color: `${W}55`, fontWeight: 800, fontVariantNumeric: "tabular-nums", zIndex: 4 }}>
          {cur + 1}/{SLIDES.length}
        </div>

        {/* İçerik */}
        <div style={{ position: "relative", zIndex: 3, height: "100%", display: "flex", flexDirection: "column", padding: "38px 28px 24px" }}>

          {/* Tag badge — cover/cta: sarı dolgu | içerik: sarı kenarlık */}
          <div style={{ marginBottom: isCover ? 16 : 10 }}>
            <span style={{
              fontSize: 11, fontWeight: 900, letterSpacing: 3, textTransform: "uppercase",
              ...(isCover
                ? { color: BG, background: Y, padding: "4px 12px" }
                : { color: Y, border: `1.5px solid ${Y}`, padding: "3px 11px", background: "transparent" }
              ),
            }}>{s.tag}</span>
          </div>

          {/* Stat slaytı: arkada ghost rakam + önde büyük rakam */}
          {s.type === "stat" && (
            <div style={{ position: "relative" }}>
              <div style={{
                position: "absolute", top: "50%", left: -10,
                transform: "translateY(-55%)",
                fontSize: 210, fontWeight: 900, color: Y, opacity: 0.05,
                lineHeight: 1, letterSpacing: -8,
                userSelect: "none", pointerEvents: "none",
              }}>{s.title}</div>
              <div style={{ fontSize: 80, fontWeight: 900, color: Y, lineHeight: 0.85, marginBottom: 8, letterSpacing: -4, position: "relative", zIndex: 1 }}>{s.title}</div>
            </div>
          )}
          {s.type === "stat" && s.sub && (
            <p style={{ fontSize: 18, color: W, lineHeight: 1.25, margin: "0 0 10px 0", fontWeight: 700, whiteSpace: "pre-line" }}>{s.sub}</p>
          )}

          {/* Normal başlık */}
          {s.type !== "stat" && renderTitle(s.title, s.hl, isCover ? 34 : 28)}

          {/* CTA ayırıcı çizgi */}
          {s.type === "cta" && (
            <div style={{ width: 40, height: 2, background: Y, marginBottom: 12 }} />
          )}

          {/* Body */}
          {s.body && (
            <div style={{ flex: s.type === "cover" ? 0 : 1, overflow: "hidden" }}>
              <p style={{ fontSize: 14, color: `${W}bb`, lineHeight: 1.45, margin: 0, fontWeight: 500 }}>
                {renderBody(s.body)}
              </p>
            </div>
          )}

          {/* Footer */}
          {s.footer && (
            <div style={{ marginTop: "auto", paddingTop: 8, borderTop: s.type !== "cta" ? `1px solid ${Y}33` : "none" }}>
              {s.type === "cta"
                ? <span style={{ display: "inline-block", fontSize: 12, color: BG, background: Y, padding: "5px 14px", fontWeight: 900, letterSpacing: 1 }}>{s.footer}</span>
                : <p style={{ fontSize: 12, color: "#666", margin: 0, fontWeight: 600 }}>{s.footer}</p>
              }
            </div>
          )}
        </div>
      </div>

      {/* Nav butonları */}
      <div style={{ display: "flex", gap: 14, marginTop: 16, alignItems: "center" }}>
        <button onClick={() => go(cur - 1)} disabled={cur === 0}
          style={{ width: 34, height: 34, border: `1px solid ${cur === 0 ? "#333" : Y}`, background: "transparent", color: cur === 0 ? "#333" : Y, fontSize: 16, cursor: cur === 0 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>‹</button>
        <span style={{ color: "#555", fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums", minWidth: 44, textAlign: "center" }}>{cur + 1} / {SLIDES.length}</span>
        <button onClick={() => go(cur + 1)} disabled={cur === SLIDES.length - 1}
          style={{ width: 34, height: 34, border: `1px solid ${cur === SLIDES.length - 1 ? "#333" : Y}`, background: "transparent", color: cur === SLIDES.length - 1 ? "#333" : Y, fontSize: 16, cursor: cur === SLIDES.length - 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>›</button>
      </div>
    </div>
  );
}
