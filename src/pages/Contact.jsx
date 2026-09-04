import MainLayout from "../layouts/MainLayout";

function Contact() {
  return (
    <MainLayout>
      <section className="bg-[#0b1325] py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="rounded-[30px] border border-[#f0d992]/20 bg-[#101827]/90 p-8 shadow-[0_30px_80px_rgba(8,12,24,0.45)] md:p-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#f3d27a]">
              Contact us
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-white md:text-5xl">
              Talk to an astrologer.
            </h1>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <div className="rounded-[22px] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#f3d27a]">Email</p>
                <a href="mailto:hello@consultastro.com" className="mt-3 block text-base text-white hover:text-[#f3d27a]">
                  hello@consultastro.com
                </a>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#f3d27a]">Phone</p>
                <a href="tel:+919876543210" className="mt-3 block text-base text-white hover:text-[#f3d27a]">
                  +91 98765 43210
                </a>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#f3d27a]">Availability</p>
                <p className="mt-3 text-base text-white">Mon - Sat, 9:00 AM to 8:00 PM</p>
              </div>
            </div>

            <div className="mt-10 rounded-[24px] border border-[#f0d992]/20 bg-[#0d1629] p-6 text-sm leading-7 text-slate-300">
              Have a question about a consultation, guide, or booking? We would be happy to help. Reach out and our team will guide you to the right service based on your needs.
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default Contact;
