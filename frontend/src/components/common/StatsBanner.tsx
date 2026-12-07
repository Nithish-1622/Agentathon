import React, { useRef } from 'react';
import { TimelineContent } from '@/components/ui/timeline-animation';
import { Users, Trophy, Layers, Sparkles, Clock, Award } from '@/components/ui/google-material-icons';

export const StatsBanner: React.FC = () => {
  const statsRef = useRef<HTMLDivElement>(null);

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      transition: {
        delay: i * 0.14,
        duration: 0.45,
      },
    }),
    hidden: {
      filter: 'blur(10px)',
      y: -16,
      opacity: 0,
    },
  };

  return (
    <section className="w-full bg-white">
      <div
        className="relative h-full container text-slate-900 mx-auto rounded-lg py-14 bg-white"
        ref={statsRef}
      >
        <article className="max-w-screen-md mx-auto text-center space-y-2 px-4">
          <TimelineContent
            as="h2"
            className="xl:text-4xl text-3xl font-bold tracking-tight"
            animationNum={0}
            customVariants={revealVariants}
            timelineRef={statsRef}
          >
            Vyugam AI by the Numbers
          </TimelineContent>
          <TimelineContent
            as="p"
            className="mx-auto text-slate-500 text-sm sm:text-base"
            animationNum={1}
            customVariants={revealVariants}
            timelineRef={statsRef}
          >
            Live scale, tracks, and rewards powering Sri Eshwar&apos;s flagship AI hackathon
          </TimelineContent>
        </article>

        <div className="lg:grid lg:grid-cols-3 gap-2.5 flex flex-col w-full lg:py-10 pt-10 pb-4 lg:px-10 px-4">
          {/* Column 1 */}
          <div className="md:flex lg:flex-col lg:space-y-2.5 h-full lg:gap-0 gap-2.5">
            <TimelineContent
              animationNum={0}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card lg:flex-[7] flex-[6] flex flex-col justify-between relative bg-gold-50/70 overflow-hidden rounded-xl border border-gold-200/80 p-6"
            >
              <div className="stat-hover-icon relative z-10 w-10 h-10 rounded-xl bg-gold-600 text-white flex items-center justify-center mb-6">
                <Users className="w-5 h-5" />
              </div>
              <article className="relative z-10 mt-auto">
                <div className="text-4xl sm:text-5xl font-extrabold text-[#b9921c] tracking-tight">
                  500+
                </div>
                <h3 className="font-semibold text-lg text-slate-900 mt-1">
                  Student Innovators
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Cross-disciplinary builders collaborating across AI, software, and hardware.
                </p>
              </article>
            </TimelineContent>

            <TimelineContent
              animationNum={1}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card lg:flex-[3] flex-[4] lg:h-fit lg:shrink-0 flex flex-col justify-between relative bg-[#d9ad28] text-white overflow-hidden rounded-xl border border-gold-500 p-6"
            >
              <article className="mt-auto">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-extrabold">24 Hrs</div>
                    <p className="text-gold-100 text-sm mt-0.5">Non-Stop Build Sprint</p>
                  </div>
                  <div className="stat-hover-icon w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                </div>
              </article>
            </TimelineContent>
          </div>

          {/* Column 2 */}
          <div className="lg:h-full md:flex lg:flex-col h-fit lg:space-y-2.5 lg:gap-0 gap-2.5">
            <TimelineContent
              animationNum={2}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card flex flex-col justify-between relative bg-[#04090f] text-white overflow-hidden rounded-xl border border-slate-800 p-6"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="text-3xl font-extrabold text-white">6 Tracks</div>
                  <p className="text-slate-400 text-sm mt-1">
                    Healthcare, FinTech, AgriTech, EdTech, Sustainability &amp; Smart Campus
                  </p>
                </div>
                <div className="stat-hover-icon w-11 h-11 rounded-xl bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
              </div>
            </TimelineContent>

            <TimelineContent
              animationNum={3}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card flex flex-col justify-between relative bg-[#04090f] text-white overflow-hidden rounded-xl border border-slate-800 p-6"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="text-3xl font-extrabold text-white">30+ Mentors</div>
                  <p className="text-slate-400 text-sm mt-1">
                    Direct guidance from industry engineers and AI &amp; DS faculty
                  </p>
                </div>
                <div className="stat-hover-icon w-11 h-11 rounded-xl bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>
            </TimelineContent>

            <TimelineContent
              animationNum={4}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card flex flex-col justify-between relative bg-[#04090f] text-white overflow-hidden rounded-xl border border-slate-800 p-6"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="text-3xl font-extrabold text-white">100% Live</div>
                  <p className="text-slate-400 text-sm mt-1">
                    Working prototypes pitched before the Grand Finale jury
                  </p>
                </div>
                <div className="stat-hover-icon w-11 h-11 rounded-xl bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
              </div>
            </TimelineContent>
          </div>

          {/* Column 3 */}
          <div className="h-full md:flex lg:flex-col lg:space-y-2.5 lg:gap-0 gap-2.5">
            <TimelineContent
              animationNum={5}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card lg:flex-[3] flex-[4] flex flex-col justify-between relative bg-[#d9ad28] text-white overflow-hidden rounded-xl border border-gold-500 p-6"
            >
              <article className="mt-auto">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-extrabold">₹1,00,000+</div>
                    <p className="text-gold-100 text-sm mt-0.5">Total Prize Pool &amp; Incubation</p>
                  </div>
                  <div className="stat-hover-icon w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                </div>
              </article>
            </TimelineContent>

            <TimelineContent
              animationNum={6}
              customVariants={revealVariants}
              timelineRef={statsRef}
              hoverScale={1.035}
              className="stat-hover-card lg:flex-[7] flex-[6] flex flex-col justify-between relative bg-gold-50/70 overflow-hidden rounded-xl border border-gold-200/80 p-6"
            >
              <article className="relative z-10 mt-auto">
                <div className="text-4xl sm:text-5xl font-extrabold text-[#b9921c] tracking-tight">
                  3 Stages
                </div>
                <h3 className="font-semibold text-lg text-slate-900 mt-1">
                  Ideate → Prototype → Finale
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Structured evaluation from problem selection to production-grade AI demos.
                </p>
              </article>
            </TimelineContent>
          </div>
        </div>

        <div className="absolute border-b-2 border-[#e6e6e6] bottom-4 h-16 z-[2] md:w-full w-[90%] md:left-0 left-[5%] pointer-events-none">
          <div className="container mx-auto w-full h-full relative before:absolute before:-left-2 before:-bottom-2 before:w-4 before:h-4 before:bg-white before:shadow-sm before:border border-gray-200 before:border-gray-300 after:absolute after:-right-2 after:-bottom-2 after:w-4 after:h-4 after:bg-white after:shadow-sm after:border after:border-gray-300" />
        </div>
      </div>
    </section>
  );
};

export default StatsBanner;
