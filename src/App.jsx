import { useEffect, useState } from "react";

const WS_URL = "ws://localhost:8080";

const initialCookieStats = {
  1: { true: 0, false: 0 },
  2: { true: 0, false: 0 },
  3: { true: 0, false: 0 },
};

export default function App() {
  const [cookieStats, setCookieStats] = useState(initialCookieStats);
  const [total, setTotal] = useState({ true: 0, false: 0 });
  const [connected, setConnected] = useState(false);
  const [logs, setLogs] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const { cookie, success } = msg;

        if (![1, 2, 3].includes(cookie)) return;
        if (typeof success !== "boolean") return;

        setCookieStats(prev => ({
          ...prev,
          [cookie]: {
            ...prev[cookie],
            [success]: prev[cookie][success] + 1,
          },
        }));

        setTotal(prev => ({
          ...prev,
          [success]: prev[success] + 1,
        }));

        setLogs(prev => [{
          time: new Date(),
          msg: msg
        }, ...prev].slice(0, 50));

        if (msg.success === false) {
          setErrors(prev => [{
            time: new Date(),
            cookie: msg.cookie,
            msg: msg
          }, ...prev].slice(0, 50));
        }
      } catch { }
    };

    return () => ws.close();
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        padding: "32px",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        color: "#111827",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            padding: "24px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            border: "1px solid #e5e7eb",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" , gap: "6px", justifyContent: "center", textAlign: "center" }}>
            <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>
              MQTT Live Statistics
            </h2>

          <div
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              fontSize: "14px",
              fontWeight: 600,
              background: connected ? "#ecfdf5" : "#fef2f2",
              color: connected ? "#065f46" : "#991b1b",
              border: `1px solid ${connected ? "#a7f3d0" : "#fecaca"
                }`,
            }}
          >
            {connected ? "Connected" : "Disconnected"}
          </div>
          </div>
        {/* Totals */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "32px",
              border: "1px solid #e5e7eb",
            }}
          >
            <div style={{ color: "#6b7280", fontSize: "14px" }}>
              Total Success
            </div>
            <div
              style={{
                fontSize: "48px",
                fontWeight: 800,
                color: "#10b981",
                marginTop: "8px",
              }}
            >
              {total.true}
            </div>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "32px",
              border: "1px solid #e5e7eb",
            }}
          >
            <div style={{ color: "#6b7280", fontSize: "14px" }}>
              Total Failure
            </div>
            <div
              style={{
                fontSize: "48px",
                fontWeight: 800,
                color: "#ef4444",
                marginTop: "8px",
              }}
            >
              {total.false}
            </div>
          </div>


        </div>
        </div>


        {/* Cookie Stats */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            padding: "32px",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3
            style={{
              margin: "0 0 24px",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            Cookie Statistics
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "16px",
            }}
          >
            {Object.entries(cookieStats).map(([cookie, stats]) => (
              <div
                key={cookie}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  padding: "20px",
                  background: "#fafafa",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "12px",
                  }}
                >
                  Cookie {cookie}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "14px",
                  }}
                >
                  <div>
                    <div style={{ color: "#6b7280" }}>Success</div>
                    <div
                      style={{
                        fontSize: "24px",
                        fontWeight: 700,
                        color: "#10b981",
                      }}
                    >
                      {stats.true}
                    </div>
                  </div>

                  <div>
                    <div style={{ color: "#6b7280" }}>Failure</div>
                    <div
                      style={{
                        fontSize: "24px",
                        fontWeight: 700,
                        color: "#ef4444",
                      }}
                    >
                      {stats.false}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Console */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            padding: "32px",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "24px"
            }}
          >
            <h3 style={{ margin: 0, fontSize: "22px", fontWeight: 700 }}>
              Live Console <span style={{ color: "#6b7280", fontSize: "14px" }}>( total {logs.length} messages)</span>
            </h3>
            <button
              onClick={() => setLogs([])}
              style={{
                background: "#ef4444",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Clear
            </button>
          </div>

          <div
            style={{
              background: "#1e1e1e",
              color: "#d4d4d4",
              padding: "20px",
              borderRadius: "8px",
              height: "300px",
              overflowY: "auto",
              fontFamily: "Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace",
              fontSize: "13px",
            }}
          >
            {logs.length === 0 ? (
              <div style={{ color: "#6b7280", fontStyle: "italic" }}>
                Waiting for messages...
              </div>
            ) : (
              logs.map((log, i) => (
                <div
                  key={i}
                  style={{
                    borderBottom: "1px solid #333",
                    paddingBottom: "4px",
                    marginBottom: "4px",
                    display: "flex",
                    gap: "10px",
                    alignItems: "center"
                  }}
                >
                  <span style={{ color: "#569cd6", flexShrink: 0 }}>
                    [{log.time.toLocaleTimeString()}]
                  </span>
                  <span style={{
                    color: "#d4d4d4",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    fontFamily: "Consolas, Monaco, monospace"
                  }}>
                    {JSON.stringify(log.msg)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Error Log */}
        <div
          style={{
            background: "#fff1f2",
            borderRadius: "12px",
            padding: "32px",
            border: "1px solid #fecaca",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "24px"
            }}
          >
            <h3 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#991b1b" }}>
              Error Log <span style={{ color: "#6b7280", fontSize: "14px" }}>( total {errors.length} errors)</span>
            </h3>
            <button
              onClick={() => setErrors([])}
              style={{
                background: "#dc2626",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Clear Errors
            </button>
          </div>

          <div
            style={{
              background: "#450a0a",
              color: "#fecaca",
              padding: "20px",
              borderRadius: "8px",
              height: "200px",
              overflowY: "auto",
              fontFamily: "Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace",
              fontSize: "13px",
            }}
          >
            {errors.length === 0 ? (
              <div style={{ color: "#fca5a5", fontStyle: "italic" }}>
                No errors recorded yet.
              </div>
            ) : (
              errors.map((err, i) => (
                <div
                  key={i}
                  style={{
                    borderBottom: "1px solid #7f1d1d",
                    paddingBottom: "8px",
                    marginBottom: "8px"
                  }}
                >
                  <div style={{ marginBottom: "4px", fontWeight: "bold" }}>
                    [{err.time.toLocaleTimeString()}] Failure on Cookie {err.cookie}
                  </div>
                  <div style={{ opacity: 0.8 }}>
                    {JSON.stringify(err.msg)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div >
  );

}
