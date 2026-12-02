import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { trackContactFormSubmission } from "@/lib/tracking";
import { SmartLink } from "@/site2027/components/ui";
import { LINKS } from "@/site2027/links";

// Contactformulier, verhuisd uit client/src/pages/Contact.tsx zodat www en de nieuwe site
// hetzelfde formulier delen. Velden, de aanroep van /api/contact, de tracking en de meldingen
// staan hier een keer. Variant "www" (standaard) geeft precies de markup van de oude pagina,
// variant "b" dezelfde velden en teksten in de stijl van ontwerp B (zoals het posterformulier
// op /bmai).

// Klassen voor variant "b", overgenomen van client/src/site2027/pages/bmai/PosterForm.tsx.
const B_VELD = "flex min-w-0 flex-col gap-1.5";
const B_LABEL = "text-[15px] font-extrabold";
const B_INPUT =
  "w-full min-w-0 rounded-[10px] border-2 border-ec-navy bg-white p-3.5 font-[inherit] text-base text-ec-navy placeholder:text-ec-body-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-navy";

export default function ContactForm({ variant = "www" }: { variant?: "www" | "b" }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    consent: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.consent) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          company: formData.company,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }

      toast.success("Message sent successfully! We'll get back to you soon.");
      trackContactFormSubmission();
      setFormData({
        firstName: "",
        lastName: "",
        company: "",
        email: "",
        phone: "",
        message: "",
        consent: false,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (variant === "b") {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className={B_VELD}>
            <label htmlFor="firstName" className={B_LABEL}>
              First Name*
            </label>
            <input
              type="text"
              id="firstName"
              autoComplete="given-name"
              placeholder="John"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
              className={B_INPUT}
            />
          </div>
          <div className={B_VELD}>
            <label htmlFor="lastName" className={B_LABEL}>
              Last Name*
            </label>
            <input
              type="text"
              id="lastName"
              autoComplete="family-name"
              placeholder="Doe"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
              className={B_INPUT}
            />
          </div>
        </div>

        <div className={B_VELD}>
          <label htmlFor="company" className={B_LABEL}>
            Company Name*
          </label>
          <input
            type="text"
            id="company"
            autoComplete="organization"
            placeholder="Your Company Ltd."
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            required
            className={B_INPUT}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className={B_VELD}>
            <label htmlFor="email" className={B_LABEL}>
              Email Address*
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="john@company.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className={B_INPUT}
            />
          </div>
          <div className={B_VELD}>
            <label htmlFor="phone" className={B_LABEL}>
              Mobile Phone
            </label>
            <input
              type="tel"
              id="phone"
              autoComplete="tel"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className={B_INPUT}
            />
          </div>
        </div>

        <div className={B_VELD}>
          <label htmlFor="message" className={B_LABEL}>
            Message
          </label>
          <textarea
            id="message"
            rows={4}
            placeholder="How can we help you accelerate your AI transformation?"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className={`${B_INPUT} resize-none`}
          />
        </div>

        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="consent"
            checked={formData.consent}
            onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
            className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-ec-navy"
          />
          <label htmlFor="consent" className="text-[15px] leading-[1.45] text-ec-body">
            I agree to receiving news from Eclectik and consent to Eclectik storing and processing my submitted information to provide said news.*
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <p className="m-0 max-w-xs text-sm leading-[1.45] text-ec-body">
            We handle your details as described in our{" "}
            <SmartLink href={LINKS.privacy} className="font-bold text-ec-navy hover:text-ec-red">
              Privacy Policy
            </SmartLink>
            .
          </p>
          {/* Pilknop in het cyaan van de oude knop; de pijl als teken, zoals op de andere B-pagina's */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-ec-sky px-7 py-4 font-[inherit] text-base font-bold text-ec-navy transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-navy disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? "Sending..." : "Send Message"} →
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 mb-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label htmlFor="firstName" className="text-sm font-medium text-muted-foreground">
            First Name*
          </label>
          <Input 
            type="text" 
            id="firstName" 
            placeholder="John" 
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            required
            className="bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40 transition-colors"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="lastName" className="text-sm font-medium text-muted-foreground">
            Last Name*
          </label>
          <Input 
            type="text" 
            id="lastName" 
            placeholder="Doe" 
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            required
            className="bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40 transition-colors"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="company" className="text-sm font-medium text-muted-foreground">
          Company Name*
        </label>
        <Input 
          type="text" 
          id="company" 
          placeholder="Your Company Ltd." 
          value={formData.company}
          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
          required
          className="bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40 transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-muted-foreground">
            Email Address*
          </label>
          <Input 
            type="email" 
            id="email" 
            placeholder="john@company.com" 
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40 transition-colors"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium text-muted-foreground">
            Mobile Phone
          </label>
          <Input 
            type="tel" 
            id="phone" 
            placeholder="+1 (555) 000-0000" 
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40 transition-colors"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium text-muted-foreground">
          Message
        </label>
        <textarea 
          id="message" 
          rows={4}
          placeholder="How can we help you accelerate your AI transformation?" 
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full bg-white border-0 border-b border-ec-line-3 rounded-none px-0 py-4 text-lg text-ec-navy placeholder:text-ec-body-faint transition-colors resize-none focus:outline-none focus-visible:border-ec-sky focus-visible:ring-2 focus-visible:ring-ec-sky/40"
        />
      </div>

      <div className="flex items-start gap-3 pt-4">
        <Checkbox 
          id="consent" 
          checked={formData.consent}
          onCheckedChange={(checked) => setFormData({ ...formData, consent: checked as boolean })}
          className="mt-1 border-ec-line-3 data-[state=checked]:bg-ec-sky data-[state=checked]:border-ec-sky data-[state=checked]:text-ec-navy"
        />
        <div className="grid gap-1.5 leading-none">
          <label
            htmlFor="consent"
            className="text-sm text-muted-foreground leading-relaxed peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I agree to receiving news from Eclectik and consent to Eclectik storing and processing my submitted information to provide said news.*
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <p className="text-xs text-ec-body-faint leading-relaxed max-w-xs">
          We handle your details as described in our <Link href="/privacy-policy" className="underline hover:text-ec-red">Privacy Policy</Link>.
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="bg-ec-sky hover:bg-[#54b4cb] text-ec-navy font-bold px-8 rounded-full"
        >
          {isSubmitting ? "Sending..." : "Send Message"} <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </form>
  );
}
