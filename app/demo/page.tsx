import Link from "next/link";

export const metadata = { title: "Creative Director AI Demo" };

export default function DemoPage() {
  return (
    <main id="main" className="login-page">
      <section className="login-card">
        <div className="eyebrow">CREATIVE DIRECTOR AI</div>
        <h1>From brief to video</h1>
        <p>See how a short brief for MyHotelLine becomes a 15-second video with a script, scene images, and narration.</p>
        <video controls playsInline preload="none" aria-label="MyHotelLine sample video" style={{ width: "100%", maxHeight: "60vh", background: "#151515", borderRadius: 12 }}>
          <source src="/portfolio-sample.mp4" type="video/mp4" />
        </video>
        <p><Link href="/portfolio-sample.mp4" download>Download the sample</Link></p>
        <Link href="/login">Sign in to the studio</Link>
      </section>
    </main>
  );
}
