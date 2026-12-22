import React from "react";

type Props = { children: React.ReactNode };
type State = { failed: boolean; message: string };

export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { failed: false, message: "" };

  static getDerivedStateFromError(error: unknown): State {
    return {
      failed: true,
      message: error instanceof Error ? error.message : "Erro inesperado ao iniciar o jogo.",
    };
  }

  componentDidCatch(error: unknown) {
    console.error("Life Simulator startup error:", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <main style={{ minHeight: "100dvh", background: "#0b0e13", color: "#eef3e9", display: "grid", placeItems: "center", padding: 24, fontFamily: "system-ui, sans-serif" }}>
          <section style={{ width: "min(100%, 520px)", background: "#151d19", border: "1px solid #35483b", borderRadius: 18, padding: 24 }}>
            <div style={{ color: "#b7d58a", fontSize: 12, letterSpacing: 2, fontWeight: 800 }}>LIFE SIMULATOR ONLINE</div>
            <h1 style={{ fontSize: 25, margin: "12px 0" }}>O mundo encontrou um erro ao iniciar.</h1>
            <p style={{ color: "#b9c6ba", lineHeight: 1.6 }}>A tela não ficará mais vazia. Recarregue o jogo; se o problema continuar, envie esta mensagem ao suporte:</p>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "#f3c58c", background: "#0d1410", padding: 12, borderRadius: 10 }}>{this.state.message}</pre>
            <button onClick={() => window.location.reload()} style={{ minHeight: 46, width: "100%", border: 0, borderRadius: 10, background: "#b7d58a", color: "#172218", fontWeight: 800, fontSize: 15 }}>Recarregar jogo</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
