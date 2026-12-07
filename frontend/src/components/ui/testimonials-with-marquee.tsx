import { cn } from "@/lib/utils";
import { TestimonialCard, type TestimonialAuthor } from "@/components/ui/testimonial-card";

interface TestimonialsSectionProps {
  title: string;
  description: string;
  testimonials: Array<{
    author: TestimonialAuthor;
    text: string;
    href?: string;
  }>;
  className?: string;
}

export function TestimonialsSection({
  title,
  description,
  testimonials,
  className,
}: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials"
      className={cn(
        "border-t border-white/10 bg-[#060a0e] px-0 py-16 text-white sm:py-24",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-8 text-center sm:gap-14">
        <div className="flex w-full flex-col items-center gap-4 px-5">
          <h2
            className="max-w-full text-[clamp(18px,5.5vw,56px)] uppercase leading-[0.95] tracking-tight text-white"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            {title}
          </h2>
          {description && (
            <p className="w-full max-w-[600px] text-sm font-medium text-neutral-400 sm:text-base">
              {description}
            </p>
          )}
        </div>

        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
          <div className="group flex flex-row overflow-hidden p-2 [--duration:40s] [--gap:1rem] [gap:var(--gap)]">
            <div className="flex shrink-0 animate-marquee flex-row justify-around [gap:var(--gap)] group-hover:[animation-play-state:paused]">
              {[...Array(2)].map((_, setIndex) =>
                testimonials.map((testimonial, i) => (
                  <TestimonialCard key={`a-${setIndex}-${i}`} {...testimonial} />
                )),
              )}
            </div>
            <div
              aria-hidden="true"
              className="flex shrink-0 animate-marquee flex-row justify-around [gap:var(--gap)] group-hover:[animation-play-state:paused]"
            >
              {[...Array(2)].map((_, setIndex) =>
                testimonials.map((testimonial, i) => (
                  <TestimonialCard key={`b-${setIndex}-${i}`} {...testimonial} />
                )),
              )}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/5 bg-gradient-to-r from-black to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/5 bg-gradient-to-l from-black to-transparent sm:block" />
        </div>
      </div>
    </section>
  );
}
