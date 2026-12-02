import Layout from "@/components/Layout";
import ContactForm from "@/components/contact/ContactForm";
import IsoCertModal from "@/components/contact/IsoCertModal";
import { Linkedin, Instagram, Youtube, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Contact() {
  const [showIsoCert, setShowIsoCert] = useState(false);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <Layout>
      <title>Contact | Eclectik</title>
      <meta name="description" content="Get in touch with Eclectik. Subscribe to our newsletter for insights that matter or contact us directly to start your AI transformation." />

      <section className="relative py-16 lg:py-24 overflow-hidden">
        {/* Flat light canvas — the old beacon rings only read on the dark theme. */}
        <div className="absolute inset-0 z-0 bg-white" />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Column: Content & Form */}
            <motion.div 
              initial="initial"
              animate="animate"
              variants={fadeIn}
              className="max-w-xl"
            >
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6 text-ec-navy">
                The information to <br />
                <span className="text-ec-red">accelerate transformation.</span>
              </h1>

              <p className="text-xl text-ec-body mb-12">
                Leave your contact details and a message behind and we will contact you soon.
              </p>

              <ContactForm />

              <div className="space-y-6">
                <h2 className="text-3xl font-bold text-ec-navy">Get in touch.</h2>

                <div className="flex flex-col gap-4">
                  <a href="mailto:info@eclectik.co" className="text-xl font-semibold text-ec-red hover:text-ec-red-hover transition-colors inline-flex items-center gap-2 border-b border-ec-red/30 pb-1 w-fit">
                    <Mail className="w-5 h-5" /> info@eclectik.co
                  </a>

                  <div className="flex gap-6 mt-4">
                    <a href="#" className="p-3 rounded-full bg-ec-surface text-ec-navy hover:bg-ec-line hover:text-ec-sky-ink transition-all">
                      <Linkedin className="w-6 h-6" />
                    </a>
                    <a href="#" className="p-3 rounded-full bg-ec-surface text-ec-navy hover:bg-ec-line hover:text-ec-red transition-all">
                      <Instagram className="w-6 h-6" />
                    </a>
                    <a href="#" className="p-3 rounded-full bg-ec-surface text-ec-navy hover:bg-ec-line hover:text-ec-teal-ink transition-all">
                      <Youtube className="w-6 h-6" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Certifications & Partners (Visual Balance).
                Navy panel on purpose: every partner and certification logo here is
                white artwork, so it needs a dark surface to stay visible. */}
            <div className="hidden lg:flex flex-col justify-start h-full min-h-[600px] rounded-2xl bg-ec-navy px-12 py-14">
              <div className="space-y-12">
                <div className="space-y-4">
                  <h3 className="text-sm uppercase tracking-widest text-ec-on-dark-caption">Certifications</h3>
                  <div className="flex gap-8 items-center flex-wrap">
                    <button onClick={() => setShowIsoCert(true)} className="flex flex-col items-center gap-2 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-sky" title="Bekijk ISO 27001 certificaat">
                       <img src="/images/brand-compliance-logo-final.png" alt="Brand Compliance Certified" className="h-12 w-auto opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer" />
                       <span className="text-xs text-ec-on-dark-caption group-hover:text-ec-sky transition-colors tracking-wide">Click to see certificate</span>
                     </button>
                    <img src="/images/white-microsoft-startups-logo-final.png" alt="Microsoft for Startups Founders Hub" className="h-24 w-auto opacity-90 hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-sm uppercase tracking-widest text-ec-on-dark-caption">Partners</h3>
                  <div className="flex gap-6 items-center flex-wrap">
                    <img src="/images/microsoft-certified-white.png" alt="Microsoft Certified Partner" className="h-20 w-auto opacity-90 hover:opacity-100 transition-opacity" />

                    <img src="/images/ipsos-grey.png" alt="Ipsos" className="h-12 w-auto opacity-90 hover:opacity-100 transition-opacity" />
                    <img src="/images/brand-compliance-logo-final.png" alt="Brand Compliance" className="h-8 w-auto opacity-90 hover:opacity-100 transition-opacity" />
                    <img src="/images/partners/seer-by-workvivo.svg" alt="Seer by Workvivo" className="h-10 w-auto opacity-90 hover:opacity-100 transition-opacity" />
                    <img src="/images/partners/workvivo-by-zoom-white.png" alt="Workvivo by Zoom" className="h-10 w-auto opacity-90 hover:opacity-100 transition-opacity" />


                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <h3 className="text-sm uppercase tracking-widest text-ec-on-dark-caption">Software/Platforms</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-6">
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/copilot.png" alt="Copilot" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Copilot</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/fabric.png" alt="Fabric" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Fabric</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/viva-insights.svg" alt="Viva Insights" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Viva Insights</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/viva-engage.svg" alt="Viva Engage" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Viva Engage</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/glint.svg" alt="Viva Glint" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Viva Glint</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/pulse.png" alt="Viva Pulse" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Viva Pulse</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/onelake.png" alt="OneLake" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">OneLake</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/data-factory.png" alt="Data Factory" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Data Factory</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 group">
                      <img src="/images/databases.png" alt="Databases" className="h-12 w-12 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-ec-on-dark-caption text-center">Databases</span>
                    </div>
                  </div>
                </div>
                
              </div>
            </div>

          </div>
        </div>
      </section>
      {showIsoCert && <IsoCertModal onClose={() => setShowIsoCert(false)} />}
    </Layout>
  );
}
