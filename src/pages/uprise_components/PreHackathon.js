import React from 'react';
import { Link } from 'react-router-dom';

const PreHackathon = () => {
  const activities = [
    { date: '01/12/26', day: 'Tuesday', title: 'Weekly Chat 1', type: 'Medium', platform: 'Gmeet', xp: '500 XP', win: '' },
    { date: '02/12/26', day: 'Wednesday', title: 'LinkedIn Post', type: 'Small', platform: 'LinkedIn', xp: '100 XP', win: '+200 XP' },
    { date: '05/12/26', day: 'Saturday', title: 'Workshop 1', type: 'Big', platform: 'Streamyard', xp: '800 XP', win: '+1500 XP' },
    { date: '07/12/26', day: 'Monday', title: 'Quiz 1', type: 'Small', platform: 'Student Dashboard', xp: '100 XP', win: '+200 XP' },
    { date: '11/12/26', day: 'Friday', title: 'Meme war', type: 'Medium', platform: 'Discord', xp: '500 XP', win: '+800 XP' }
  ];

  return (
    <section id="pre-hackathon" className="py-32 px-6 bg-pitchblack relative border-b border-gold/20 z-10">
      <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
              
              <div className="sticky top-32">
                  <div className="inline-block px-4 py-1 border border-gold text-gold font-heading text-xs tracking-[0.2em] mb-6">MANDATORY GAUNTLET PHASE</div>
                  <h2 className="text-4xl md:text-5xl text-white font-black mb-6 tracking-tighter uppercase leading-tight">
                      THE PRE-HACKATHON <span className="text-gold bright">GRIND.</span>
                  </h2>
                  
                  <p className="text-lightgrey font-grotesk text-lg leading-relaxed mb-6">
                      10,000 hackers enter. <span className="text-white font-bold">Only the Top 1,200 qualify for the final 36-hour Hackathon.</span><br/>
                      <span className="text-gold font-bold mt-3 block border-l-4 border-gold pl-4 py-2 bg-gold/5 text-sm uppercase tracking-wider">The Final 1,200 get an absolute guarantee:<br/>Assured Hiring or Investments.</span>
                  </p>
                  
                  <p className="text-lightgrey/80 font-grotesk text-base leading-relaxed mb-8">
                      To earn your spot in the arena, you must participate in our Pre-Hackathon Activity Calendar. Register for events, attend live sessions, claim your 4-digit code XP, and level up your skills through high-stakes challenges.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6 mb-8">
                      <div className="glass-card border border-gold/20 p-6 sharp relative overflow-hidden group hover:border-gold/50 transition-colors">
                          <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          <div className="text-gold font-heading text-3xl md:text-4xl font-black mb-2 relative z-10">10K</div>
                          <div className="text-lightgrey text-[10px] md:text-xs tracking-widest uppercase relative z-10">Start the Journey</div>
                      </div>
                      <div className="glass-card border border-[#E63946] p-6 sharp bg-[#E63946]/5 relative overflow-hidden">
                          <div className="absolute inset-0 bg-[#E63946]/10 opacity-100 transition-opacity"></div>
                          <div className="text-[#E63946] font-heading text-3xl md:text-4xl font-black mb-2 relative z-10">1.2K</div>
                          <div className="text-lightgrey text-[10px] md:text-xs tracking-widest uppercase relative z-10">Survive to Finals</div>
                      </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                      <Link to="/pre-hackathon" className="sharp bg-gold bright hover:bg-white text-pitchblack font-heading font-bold py-4 px-8 inline-block transition-all duration-300 tracking-widest text-sm hover:shadow-[0_0_20px_#FFFFFF]">
                          REGISTER FOR ACTIVITIES &rarr;
                      </Link>
                      <a href="#arena" className="sharp bg-pitchblack hover:bg-gold/15 text-gold hover:text-white border border-gold/50 font-heading font-bold py-4 px-8 inline-block transition-all duration-300 tracking-widest text-sm">
                          VIEW LEADERBOARD
                      </a>
                  </div>
              </div>
              
              <div className="glass-card border border-gold/30 p-2 relative sharp z-10 gold-glow mt-12 lg:mt-0">
                  <div className="bg-obsidian w-full relative overflow-hidden border border-gold/10">
                      <div className="p-6 border-b border-gold/20 flex justify-between items-center bg-pitchblack/50">
                          <h3 className="text-white font-heading font-bold text-lg tracking-widest">ACTIVITY CALENDAR</h3>
                          <span className="text-gold text-[10px] sm:text-xs font-heading tracking-[0.2em] border border-gold/50 px-2 py-1">DECEMBER 2026</span>
                      </div>
                      
                      <div className="overflow-x-auto overflow-y-auto custom-scrollbar">
                          <table className="w-full text-left border-collapse whitespace-nowrap">
                              <thead className="sticky top-0 bg-pitchblack/95 z-10">
                                  <tr className="border-b border-gold/30 text-gold font-heading text-xs tracking-widest uppercase">
                                      <th className="p-4">Date</th>
                                      <th className="p-4">Activity</th>
                                      <th className="p-4 text-center">Platform</th>
                                      <th className="p-4 text-center">Type</th>
                                      <th className="p-4 text-right">XP Reward</th>
                                  </tr>
                              </thead>
                              <tbody className="font-grotesk text-sm text-white">
                                  {activities.map((item, idx) => (
                                    <tr key={idx} className="border-b border-lightgrey/10 hover:bg-gold/5 transition-colors group">
                                        <td className="p-4 font-mono text-gold text-xs">{item.date}</td>
                                        <td className="p-4 font-bold group-hover:text-gold transition-colors">{item.title}</td>
                                        <td className="p-4 text-center">
                                            <span className="px-2.5 py-0.5 bg-pitchblack border border-lightgrey/20 text-xs font-mono text-lightgrey">
                                                {item.platform}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-0.5 text-[10px] tracking-widest uppercase font-bold border ${
                                                item.type === 'Big' ? 'border-[#E63946] text-[#E63946]' :
                                                item.type === 'Medium' ? 'border-gold text-gold' :
                                                'border-cyan-400 text-cyan-400'
                                            }`}>
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right text-gold font-bold">
                                            {item.xp}
                                            {item.win && <span className="block text-[10px] text-green-400">{item.win}</span>}
                                        </td>
                                    </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                      <div className="p-4 border-t border-gold/20 text-center bg-pitchblack/50">
                          <Link to="/pre-hackathon" className="text-gold text-xs font-heading font-bold tracking-widest uppercase hover:underline">
                              CLICK HERE TO REGISTER &amp; CLAIM XP WITH CODE &rarr;
                          </Link>
                      </div>
                  </div>
              </div>

          </div>
      </div>
    </section>
  );
};

export default PreHackathon;
