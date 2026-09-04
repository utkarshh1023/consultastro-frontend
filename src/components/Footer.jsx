function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#070b14] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(242,199,109,0.10),_transparent_40%)]" />

      <div className="relative mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#f3d27a]/60 bg-gradient-to-br from-[#f6d98d] via-[#e7b95c] to-[#7c5b1a] text-2xl text-[#110d09] shadow-[0_15px_35px_rgba(243,210,122,0.35)]">
            ✦
          </div>

          <h2 className="font-serif text-3xl font-semibold tracking-wide text-[#f6d98d] sm:text-4xl">
            ConsultASTRO
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Professional Jyotish consultation platform for clarity, confidence, and life decisions.
          </p>

          <div className="mt-8 flex w-full max-w-2xl flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.18em] text-slate-400">
            <span>Guidance</span>
            <span className="text-[#f3d27a]">•</span>
            <span>Insight</span>
            <span className="text-[#f3d27a]">•</span>
            <span>Wellbeing</span>
          </div>

          <div className="mt-6 w-full border-t border-white/10 pt-5 text-sm text-slate-400">
            © {new Date().getFullYear()} ConsultASTRO. All Rights Reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;