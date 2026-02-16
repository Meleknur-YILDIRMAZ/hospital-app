import { useEffect, useState } from "react";
import "./app.css";

const API_BASE = "http://localhost:3000";

export default function App() {
  const [name, setName] = useState("");
  const [tc, setTc] = useState("");
  const [phone, setPhone] = useState("");

  const [health, setHealth] = useState(null);
  const [toast, setToast] = useState({ type: "info", text: "Hazır" });

  const canSubmit = name.trim().length >= 2;

  const checkBackend = async () => {
    setToast({ type: "loading", text: "Backend kontrol ediliyor..." });
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      setHealth(data);
      setToast({ type: "success", text: "Backend bağlantısı başarılı ✅" });
    } catch {
      setHealth(null);
      setToast({ type: "error", text: "Backend'e ulaşılamadı (3000) ❌" });
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  const onDemoSave = () => {
    setToast({
      type: "info",
      text: "UI hazır ✅ Şimdi /patients endpointi ekleyince gerçek kayıt yapacağız.",
    });
  };

  return (
    <div className="page">
      <div className="glow glowTop" />
      <div className="glow glowBottom" />

      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">Hastane Kayıt Sistemi</h1>
            <p className="subtitle">Jenkins + Docker + Backend + Frontend</p>
          </div>

          <div className="badges">
            <span className={`badge ${health ? "ok" : "warn"}`}>
              Backend: {health ? "OK" : "?"}
            </span>
            <span className="badge neutral">API: {API_BASE}</span>
          </div>
        </header>

        <section className="statusCard">
          <div className="statusLeft">
            <span className={`dot ${toast.type}`} />
            <div>
              <div className="statusTitle">Durum</div>
              <div className="statusText">{toast.text}</div>
            </div>
          </div>

          <button className="btn ghost" onClick={checkBackend}>
            Backend Test
          </button>
        </section>

        <main className="grid">
          {/* FORM */}
          <section className="card">
            <div className="cardHead">
              <div>
                <h2>Yeni Hasta Kaydı</h2>
                <p>Oval input + profesyonel dark tema</p>
              </div>
              <span className="badge info">Demo</span>
            </div>

            <div className="form">
              <label className="field">
                <span>Ad Soyad</span>
                <input
                  className="input"
                  placeholder="Örn: Meleknur Yıldırmaz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <small>min 2 karakter</small>
              </label>

              <div className="row">
                <label className="field">
                  <span>TC (opsiyonel)</span>
                  <input
                    className="input"
                    placeholder="11 hane"
                    value={tc}
                    maxLength={11}
                    onChange={(e) => setTc(e.target.value.replace(/\D/g, ""))}
                  />
                </label>

                <label className="field">
                  <span>Telefon (opsiyonel)</span>
                  <input
                    className="input"
                    placeholder="05xx..."
                    value={phone}
                    maxLength={11}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  />
                </label>
              </div>

              <div className="actions">
                <button className="btn primary" disabled={!canSubmit} onClick={onDemoSave}>
                  Kaydı Hazırla
                </button>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setName("");
                    setTc("");
                    setPhone("");
                    setToast({ type: "info", text: "Temizlendi" });
                  }}
                >
                  Temizle
                </button>
              </div>

              {!canSubmit && <div className="hint">* “Ad Soyad” en az 2 karakter olmalı.</div>}
            </div>
          </section>

          {/* PREVIEW */}
          <section className="card">
            <div className="cardHead">
              <div>
                <h2>Önizleme</h2>
                <p>Girilen veriyi modern kartta gösterir</p>
              </div>
              <span className="badge neutral">UI</span>
            </div>

            <div className="preview">
              <div className="previewTop">
                <div className="mini">Hasta</div>
                <div className="big">{name.trim() || "—"}</div>
              </div>

              <div className="miniGrid">
                <div className="miniCard">
                  <div className="miniLabel">TC</div>
                  <div className="miniValue">{tc || "—"}</div>
                </div>
                <div className="miniCard">
                  <div className="miniLabel">Telefon</div>
                  <div className="miniValue">{phone || "—"}</div>
                </div>
              </div>

              <div className="badges">
                <span className={`badge ${health?.db === 1 ? "ok" : "warn"}`}>
                  DB: {health?.db === 1 ? "Bağlı" : "?"}
                </span>
                <span className={`badge ${health?.app === "ok" ? "ok" : "warn"}`}>
                  APP: {health?.app ?? "?"}
                </span>
              </div>
            </div>

            <div className="note">
              Sonraki adım: Backend’e <b>/patients</b> ekleyip butonu gerçek kayıt yapacağız.
            </div>
          </section>
        </main>

        <footer className="footer">
          hospital-app • dark UI • oval inputs • Jenkins/Docker
        </footer>
      </div>
    </div>
  );
}
