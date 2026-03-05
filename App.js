import { useState, useRef, useCallback, useEffect } from "react";

const SAMPLE_PHOTOS = [
  { id: 1, name: "sunset_beach.jpg", date: "2024-07-15", tags: ["风景", "海洋", "夕阳"], album: "旅行", color: "#FF6B35", emoji: "🌅", size: "3.2 MB" },
  { id: 2, name: "family_dinner.jpg", date: "2024-12-25", tags: ["家人", "节日", "室内"], album: "家庭", color: "#E8A87C", emoji: "🍽️", size: "4.1 MB" },
  { id: 3, name: "mountain_hike.jpg", date: "2024-09-03", tags: ["户外", "山地", "冒险"], album: "旅行", color: "#5C8A6E", emoji: "🏔️", size: "5.6 MB" },
  { id: 4, name: "birthday_cake.jpg", date: "2024-03-22", tags: ["生日", "庆祝", "甜点"], album: "活动", color: "#E8C4D9", emoji: "🎂", size: "2.8 MB" },
  { id: 5, name: "city_night.jpg", date: "2024-11-08", tags: ["城市", "夜景", "建筑"], album: "城市", color: "#2C3E7A", emoji: "🌆", size: "6.2 MB" },
  { id: 6, name: "spring_flowers.jpg", date: "2024-04-10", tags: ["花卉", "春天", "自然"], album: "自然", color: "#FF8FAB", emoji: "🌸", size: "3.9 MB" },
  { id: 7, name: "coffee_morning.jpg", date: "2024-08-19", tags: ["日常", "咖啡", "早晨"], album: "日常", color: "#8B5E3C", emoji: "☕", size: "2.1 MB" },
  { id: 8, name: "concert_live.jpg", date: "2024-06-30", tags: ["音乐", "演出", "人群"], album: "活动", color: "#9B59B6", emoji: "🎵", size: "4.7 MB" },
  { id: 9, name: "snow_forest.jpg", date: "2024-01-05", tags: ["冬天", "雪景", "森林"], album: "自然", color: "#AEC6CF", emoji: "❄️", size: "5.0 MB" },
  { id: 10, name: "food_ramen.jpg", date: "2024-10-22", tags: ["美食", "日料", "餐厅"], album: "美食", color: "#E74C3C", emoji: "🍜", size: "3.3 MB" },
  { id: 11, name: "dog_park.jpg", date: "2024-05-17", tags: ["宠物", "公园", "户外"], album: "宠物", color: "#F39C12", emoji: "🐕", size: "2.6 MB" },
  { id: 12, name: "road_trip.jpg", date: "2024-07-28", tags: ["旅行", "公路", "自由"], album: "旅行", color: "#1ABC9C", emoji: "🚗", size: "4.4 MB" },
];

const ALL_TAGS = [...new Set(SAMPLE_PHOTOS.flatMap(p => p.tags))];
const ALL_ALBUMS = [...new Set(SAMPLE_PHOTOS.map(p => p.album))];

export default function PhotoOrganizer() {
  const [photos, setPhotos] = useState(SAMPLE_PHOTOS);
  const [view, setView] = useState("grid"); // grid | timeline | albums
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [sortBy, setSortBy] = useState("date-desc");
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [notification, setNotification] = useState(null);
  const fileInputRef = useRef();

  const showNotif = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const filtered = photos
    .filter(p => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.tags.some(t => t.includes(q)) || p.album.toLowerCase().includes(q);
      const matchTag = !activeTag || p.tags.includes(activeTag);
      const matchAlbum = !activeAlbum || p.album === activeAlbum;
      return matchSearch && matchTag && matchAlbum;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  const groupedByDate = filtered.reduce((acc, p) => {
    const month = p.date.slice(0, 7);
    if (!acc[month]) acc[month] = [];
    acc[month].push(p);
    return acc;
  }, {});

  const groupedByAlbum = filtered.reduce((acc, p) => {
    if (!acc[p.album]) acc[p.album] = [];
    acc[p.album].push(p);
    return acc;
  }, {});

  const toggleSelect = (id) => {
    setSelectedPhotos(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleAI = () => {
    setAiProcessing(true);
    setTimeout(() => {
      setAiProcessing(false);
      setAiDone(true);
      showNotif("✨ AI 已完成标签识别，共处理 " + photos.length + " 张照片");
      setTimeout(() => setAiDone(false), 2000);
    }, 2500);
  };

  const handleDelete = () => {
    setPhotos(prev => prev.filter(p => !selectedPhotos.includes(p.id)));
    showNotif(`🗑️ 已删除 ${selectedPhotos.length} 张照片`);
    setSelectedPhotos([]);
  };

  const formatDate = (d) => {
    const date = new Date(d);
    return date.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
  };

  const formatMonth = (m) => {
    const [y, mo] = m.split("-");
    return `${y}年${parseInt(mo)}月`;
  };

  return (
    <div style={{
      fontFamily: "'Noto Sans SC', 'PingFang SC', sans-serif",
      background: "#0D0F14",
      color: "#E8EAF0",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #1A1D26; }
        ::-webkit-scrollbar-thumb { background: #3A3F55; border-radius: 3px; }
        .photo-card { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
        .photo-card:hover { transform: scale(1.03); }
        .tag-pill { transition: all 0.15s ease; cursor: pointer; }
        .tag-pill:hover { transform: translateY(-1px); }
        .nav-btn { transition: all 0.15s ease; cursor: pointer; border: none; background: none; }
        .nav-btn:hover { opacity: 0.8; }
        .sidebar-item { transition: all 0.15s ease; cursor: pointer; border-radius: 8px; padding: 8px 12px; }
        .sidebar-item:hover { background: rgba(255,255,255,0.06); }
        .sidebar-item.active { background: rgba(99, 179, 237, 0.15); color: #63B3ED; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { transform: translateX(-10px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
        .notif { animation: fadeIn 0.3s ease; }
        input[type=checkbox] { accent-color: #63B3ED; width: 16px; height: 16px; }
      `}</style>

      {/* Notification */}
      {notification && (
        <div className="notif" style={{
          position: "fixed", top: 20, right: 20, zIndex: 9999,
          background: notification.type === "success" ? "#1A4731" : "#4A1A1A",
          border: `1px solid ${notification.type === "success" ? "#2D9657" : "#9B4545"}`,
          color: "#E8EAF0", padding: "12px 20px", borderRadius: 10,
          fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.5)"
        }}>
          {notification.msg}
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div onClick={() => setLightboxPhoto(null)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: lightboxPhoto.color + "22",
            border: `1px solid ${lightboxPhoto.color}44`,
            borderRadius: 16, width: 480, height: 340,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 100, position: "relative"
          }}>
            {lightboxPhoto.emoji}
            <div style={{
              position: "absolute", bottom: 16, left: 16, right: 16,
              display: "flex", gap: 6, flexWrap: "wrap"
            }}>
              {lightboxPhoto.tags.map(t => (
                <span key={t} style={{ background: "rgba(0,0,0,0.6)", padding: "3px 10px", borderRadius: 20, fontSize: 12, color: "#ccc" }}>{t}</span>
              ))}
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{lightboxPhoto.name}</div>
            <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>{formatDate(lightboxPhoto.date)} · {lightboxPhoto.album} · {lightboxPhoto.size}</div>
          </div>
          <div style={{ color: "#555", fontSize: 13 }}>点击任意处关闭</div>
        </div>
      )}

      {/* Header */}
      <header style={{
        background: "#13151E", borderBottom: "1px solid #1E2130",
        padding: "0 20px", height: 56, display: "flex", alignItems: "center", gap: 16,
        position: "sticky", top: 0, zIndex: 100
      }}>
        <button className="nav-btn" onClick={() => setSidebarOpen(s => !s)} style={{ color: "#888", fontSize: 18, padding: "6px 8px" }}>☰</button>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#E8EAF0", letterSpacing: "-0.3px" }}>
          📷 <span style={{ color: "#63B3ED" }}>光影</span>库
        </div>

        {/* Search */}
        <div style={{ flex: 1, maxWidth: 400, marginLeft: 8 }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#555", fontSize: 14 }}>🔍</span>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索照片、标签、相册..."
              style={{
                width: "100%", background: "#1E2130", border: "1px solid #2A2F45",
                borderRadius: 8, padding: "7px 12px 7px 36px", color: "#E8EAF0",
                fontSize: 13, outline: "none"
              }}
            />
          </div>
        </div>

        {/* View toggle */}
        <div style={{ display: "flex", gap: 4, background: "#1E2130", borderRadius: 8, padding: 3 }}>
          {[["grid","⊞","网格"],["timeline","≡","时间线"],["albums","⊟","相册"]].map(([v,icon,label]) => (
            <button key={v} className="nav-btn" onClick={() => setView(v)} style={{
              padding: "5px 12px", borderRadius: 6, fontSize: 13,
              background: view === v ? "#2A3050" : "none",
              color: view === v ? "#63B3ED" : "#666"
            }}>{icon} {label}</button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy} onChange={e => setSortBy(e.target.value)}
          style={{
            background: "#1E2130", border: "1px solid #2A2F45", color: "#AAB", borderRadius: 8,
            padding: "6px 10px", fontSize: 12, outline: "none", cursor: "pointer"
          }}
        >
          <option value="date-desc">最新优先</option>
          <option value="date-asc">最早优先</option>
          <option value="name">按名称</option>
        </select>

        {/* AI Button */}
        <button onClick={handleAI} disabled={aiProcessing} style={{
          background: aiDone ? "#1A4731" : "linear-gradient(135deg, #4A6CF7, #7B52F7)",
          border: "none", borderRadius: 8, color: "#fff", padding: "7px 14px",
          fontSize: 12, fontWeight: 600, cursor: aiProcessing ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", gap: 6, opacity: aiProcessing ? 0.7 : 1
        }}>
          {aiProcessing
            ? <><span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid #fff3", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> 处理中...</>
            : aiDone ? "✓ 完成" : "✨ AI 识别"}
        </button>

        <button onClick={() => fileInputRef.current.click()} style={{
          background: "#1E2130", border: "1px solid #2A2F45", borderRadius: 8,
          color: "#AAB", padding: "7px 14px", fontSize: 12, cursor: "pointer"
        }}>
          + 导入
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }}
          onChange={e => {
            const count = e.target.files.length;
            if (count > 0) showNotif(`📥 已导入 ${count} 张照片`);
          }}
        />
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="fade-in" style={{
            width: 220, background: "#13151E", borderRight: "1px solid #1E2130",
            padding: "16px 12px", overflowY: "auto", flexShrink: 0,
            display: "flex", flexDirection: "column", gap: 24
          }}>
            {/* Stats */}
            <div style={{ background: "#1A1D26", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>统计</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[["总照片", photos.length + " 张"], ["相册数", ALL_ALBUMS.length + " 个"], ["标签数", ALL_TAGS.length + " 个"], ["总大小", "45.2 GB"]].map(([label, val]) => (
                  <div key={label} style={{ background: "#13151E", borderRadius: 8, padding: "8px 10px" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#63B3ED", fontFamily: "Space Mono" }}>{val}</div>
                    <div style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Albums */}
            <div>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1, padding: "0 4px" }}>相册</div>
              <div
                className={`sidebar-item ${!activeAlbum ? "active" : ""}`}
                onClick={() => { setActiveAlbum(null); setActiveTag(null); }}
                style={{ fontSize: 13 }}
              >
                📂 全部照片 <span style={{ float: "right", fontSize: 11, color: "#555" }}>{photos.length}</span>
              </div>
              {ALL_ALBUMS.map(album => (
                <div
                  key={album}
                  className={`sidebar-item ${activeAlbum === album ? "active" : ""}`}
                  onClick={() => { setActiveAlbum(album); setActiveTag(null); }}
                  style={{ fontSize: 13 }}
                >
                  {album}
                  <span style={{ float: "right", fontSize: 11, color: "#555" }}>
                    {photos.filter(p => p.album === album).length}
                  </span>
                </div>
              ))}
            </div>

            {/* Tags */}
            <div>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1, padding: "0 4px" }}>标签</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "0 4px" }}>
                {ALL_TAGS.map(tag => (
                  <span
                    key={tag}
                    className="tag-pill"
                    onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                    style={{
                      background: activeTag === tag ? "#4A6CF722" : "#1E2130",
                      border: `1px solid ${activeTag === tag ? "#4A6CF7" : "#2A2F45"}`,
                      color: activeTag === tag ? "#63B3ED" : "#888",
                      padding: "3px 9px", borderRadius: 20, fontSize: 11
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Main */}
        <main style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {/* Selection bar */}
          {selectedPhotos.length > 0 && (
            <div className="fade-in" style={{
              background: "#1E2A3A", border: "1px solid #2A4060", borderRadius: 10,
              padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12
            }}>
              <span style={{ fontSize: 13, color: "#63B3ED" }}>已选 {selectedPhotos.length} 张</span>
              <button onClick={handleDelete} style={{
                background: "#4A1A1A", border: "1px solid #9B4545", borderRadius: 6,
                color: "#F87171", padding: "5px 12px", fontSize: 12, cursor: "pointer"
              }}>🗑️ 删除</button>
              <button onClick={() => setSelectedPhotos([])} style={{
                background: "#1A1D26", border: "1px solid #2A2F45", borderRadius: 6,
                color: "#888", padding: "5px 12px", fontSize: 12, cursor: "pointer"
              }}>取消</button>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "#555" }}>{filtered.length} 张可见</span>
            </div>
          )}

          {/* Grid View */}
          {view === "grid" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
              {filtered.map(photo => (
                <div key={photo.id} className="photo-card fade-in" style={{ position: "relative" }}>
                  <div onClick={() => setLightboxPhoto(photo)} style={{
                    background: photo.color + "22",
                    border: `1px solid ${selectedPhotos.includes(photo.id) ? "#63B3ED" : photo.color + "44"}`,
                    borderRadius: 12, aspectRatio: "4/3",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 48, overflow: "hidden", position: "relative",
                    boxShadow: selectedPhotos.includes(photo.id) ? `0 0 0 2px #63B3ED` : "none"
                  }}>
                    {photo.emoji}
                    <div style={{
                      position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)",
                      opacity: 0, transition: "opacity 0.2s"
                    }} className="photo-overlay" />
                  </div>
                  <div style={{
                    position: "absolute", top: 8, left: 8,
                    opacity: selectedPhotos.includes(photo.id) ? 1 : 0,
                    transition: "opacity 0.15s"
                  }} className="select-check">
                    <input type="checkbox" checked={selectedPhotos.includes(photo.id)}
                      onChange={() => toggleSelect(photo.id)} onClick={e => e.stopPropagation()} />
                  </div>
                  <div onClick={() => toggleSelect(photo.id)} style={{
                    position: "absolute", top: 8, left: 8, width: 24, height: 24,
                    borderRadius: 6, cursor: "pointer", zIndex: 2
                  }} />
                  <div style={{ padding: "8px 4px 4px" }}>
                    <div style={{ fontSize: 11, color: "#999", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{photo.name}</div>
                    <div style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{photo.date.slice(0, 7)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Timeline View */}
          {view === "timeline" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
              {Object.entries(groupedByDate).sort((a,b) => b[0].localeCompare(a[0])).map(([month, monthPhotos]) => (
                <div key={month} className="fade-in">
                  <div style={{
                    display: "flex", alignItems: "center", gap: 12, marginBottom: 14
                  }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#63B3ED", flexShrink: 0 }} />
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#C8D0E8" }}>{formatMonth(month)}</div>
                    <div style={{ flex: 1, height: 1, background: "#1E2130" }} />
                    <div style={{ fontSize: 12, color: "#555" }}>{monthPhotos.length} 张</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10, marginLeft: 22 }}>
                    {monthPhotos.map(photo => (
                      <div key={photo.id} className="photo-card" onClick={() => setLightboxPhoto(photo)} style={{
                        background: photo.color + "22",
                        border: `1px solid ${photo.color}33`,
                        borderRadius: 10, aspectRatio: "1",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40
                      }}>
                        {photo.emoji}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Albums View */}
          {view === "albums" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
              {Object.entries(groupedByAlbum).map(([album, albumPhotos]) => (
                <div key={album} className="photo-card fade-in"
                  onClick={() => { setActiveAlbum(album); setView("grid"); }}
                  style={{
                    background: "#1A1D26", border: "1px solid #2A2F45",
                    borderRadius: 14, overflow: "hidden", cursor: "pointer"
                  }}>
                  <div style={{
                    height: 130, display: "grid",
                    gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 2,
                    overflow: "hidden"
                  }}>
                    {albumPhotos.slice(0, 4).map((p, i) => (
                      <div key={p.id} style={{
                        background: p.color + "33",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 28,
                        ...(i === 0 && albumPhotos.length === 1 ? { gridColumn: "1/-1", gridRow: "1/-1" } : {})
                      }}>{p.emoji}</div>
                    ))}
                  </div>
                  <div style={{ padding: "12px 14px" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{album}</div>
                    <div style={{ fontSize: 12, color: "#555", marginTop: 3 }}>{albumPhotos.length} 张照片</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#444" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <div style={{ fontSize: 16 }}>没有找到匹配的照片</div>
              <div style={{ fontSize: 13, marginTop: 8 }}>尝试清除筛选条件</div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer style={{
        background: "#13151E", borderTop: "1px solid #1E2130",
        padding: "8px 20px", display: "flex", alignItems: "center", gap: 16,
        fontSize: 12, color: "#444"
      }}>
        <span>共 {filtered.length} / {photos.length} 张</span>
        {activeTag && <span style={{ color: "#63B3ED" }}>· 标签: {activeTag}</span>}
        {activeAlbum && <span style={{ color: "#63B3ED" }}>· 相册: {activeAlbum}</span>}
        {searchQuery && <span style={{ color: "#63B3ED" }}>· 搜索: "{searchQuery}"</span>}
        <span style={{ marginLeft: "auto" }}>光影库 v1.0 · 本地存储，安全私密</span>
      </footer>
    </div>
  );
}
