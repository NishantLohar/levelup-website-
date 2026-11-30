import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import UpriseNavbar from './uprise_components/UpriseNavbar';
import UpriseLoginModal from './uprise_components/UpriseLoginModal';
import PreHackathonTasks from './uprise_components/PreHackathonTasks';
import ProblemStatementRegistrationModal from './uprise_components/ProblemStatementRegistrationModal';
import './Uprise.css'; // Reuse the same CSS for consistent animations

const PreHackathonPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const isRegisteredParam = new URLSearchParams(location.search).get('registered') === 'true';

    useEffect(() => {
        // Automatically register status in localStorage & cookie
        localStorage.setItem('prehackathon_registered', 'true');
        try {
            document.cookie = "prehackathon_registered=true; path=/; max-age=10368000";
            if (window.location.hostname.includes('levelupevents.in')) {
                document.cookie = "prehackathon_registered=true; path=/; max-age=10368000; domain=.levelupevents.in";
            }
        } catch (e) {}
        // --- Hover effect for interactive elements ---
        const addHover = () => document.body.classList.add('cursor-hover');
        const removeHover = () => document.body.classList.remove('cursor-hover');
        
        document.querySelectorAll('a, button, .cursor-pointer').forEach(el => {
            el.addEventListener('mouseenter', addHover);
            el.addEventListener('mouseleave', removeHover);
        });

        // --- Mouse Spotlight Logic ---
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        
        const onMouseMove = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            document.documentElement.style.setProperty('--mouse-x', mouseX + 'px');
            document.documentElement.style.setProperty('--mouse-y', mouseY + 'px');
        };

        document.addEventListener('mousemove', onMouseMove);

        return () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.querySelectorAll('a, button, .cursor-pointer').forEach(el => {
                el.removeEventListener('mouseenter', addHover);
                el.removeEventListener('mouseleave', removeHover);
            });
        };
    }, []);

    const defaultActivities = [
        {
            id: 'weekly_chat_1',
            date: '01/12/26',
            day: 'Tuesday',
            title: 'Weekly Chat 1',
            type: 'Medium',
            description: 'Weekly community catchup & strategy chat on Google Meet',
            platform: 'Gmeet',
            completion: 500,
            win: 0,
            is_registered: false,
            is_claimed: false
        },
        {
            id: 'linkedin_post',
            date: '02/12/26',
            day: 'Wednesday',
            title: 'LinkedIn Post',
            type: 'Small',
            description: "Posting event template on LinkedIn titled 'Hey i am attending Uprise hackathon 2027'",
            platform: 'LinkedIn',
            completion: 100,
            win: 200,
            is_registered: false,
            is_claimed: false
        },
        {
            id: 'workshop_1',
            date: '05/12/26',
            day: 'Saturday',
            title: 'Workshop 1',
            type: 'Big',
            description: 'Hands-on tech workshop streamed live via Streamyard',
            platform: 'Streamyard',
            completion: 800,
            win: 1500,
            is_registered: false,
            is_claimed: false
        },
        {
            id: 'quiz_1',
            date: '07/12/26',
            day: 'Monday',
            title: 'Quiz 1',
            type: 'Small',
            description: 'Interactive technical and general quiz on the Student Dashboard',
            platform: 'Student Dashboard',
            completion: 100,
            win: 200,
            is_registered: false,
            is_claimed: false
        },
        {
            id: 'meme_war',
            date: '11/12/26',
            day: 'Friday',
            title: 'Meme war',
            type: 'Medium',
            description: 'Create memes on trending topics, one with most laugh emoji wins',
            platform: 'Discord',
            completion: 500,
            win: 800,
            is_registered: false,
            is_claimed: false
        }
    ];

    // User Authentication & XP Claim State
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const saved = localStorage.getItem('uprise_user') || sessionStorage.getItem('uprise_user');
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    });
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRevealingSoonOpen, setIsRevealingSoonOpen] = useState(false);
    const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
    const [toastMsg, setToastMsg] = useState(null);

    // Pre-Hackathon Activities State
    const [activitiesList, setActivitiesList] = useState(defaultActivities);
    const [codeInputs, setCodeInputs] = useState({});
    const [loadingRegister, setLoadingRegister] = useState({});
    const [loadingCode, setLoadingCode] = useState({});
    const [codeError, setCodeError] = useState({});

    // Active User Problem Statement Claim
    const [userClaim, setUserClaim] = useState(null);

    // Sync activities and user status
    useEffect(() => {
        const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://account.levelupevents.in';
        const emailParam = currentUser?.email ? `?email=${encodeURIComponent(currentUser.email)}` : '';
        fetch(`${API_BASE_URL}/api/v1/uprise/prehackathon-activities${emailParam}`)
            .then(res => res.json())
            .then(data => {
                if (data.success && data.activities && data.activities.length > 0) {
                    setActivitiesList(data.activities.map(a => ({
                        id: a.id,
                        date: a.date,
                        day: a.day,
                        title: a.title,
                        type: a.type,
                        description: a.description,
                        platform: a.platform,
                        completion: a.completion_xp,
                        win: a.winning_xp,
                        is_registered: a.is_registered,
                        is_claimed: a.is_claimed
                    })));
                }
            })
            .catch(err => console.log('Error fetching prehackathon activities:', err));
    }, [currentUser?.email]);

    const handleRegisterActivity = async (activity) => {
        if (!currentUser?.email) {
            setIsLoginModalOpen(true);
            return;
        }
        setLoadingRegister(prev => ({ ...prev, [activity.id]: true }));
        const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://account.levelupevents.in';
        try {
            const res = await fetch(`${API_BASE_URL}/api/v1/uprise/register-activity`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: currentUser.email,
                    activity_id: activity.id,
                    name: currentUser.full_name || currentUser.name || '',
                    contact: currentUser.contact || currentUser.phone_number || '',
                    organization: currentUser.organization || currentUser.college || ''
                })
            });
            const data = await res.json();
            if (data.success) {
                setActivitiesList(prev => prev.map(a => a.id === activity.id ? { ...a, is_registered: true } : a));
                setToastMsg(data.message || `Registered for ${activity.title}! Check your email.`);
                setTimeout(() => setToastMsg(null), 5000);
            } else {
                setToastMsg(data.error || 'Failed to register for activity');
                setTimeout(() => setToastMsg(null), 4000);
            }
        } catch (err) {
            console.error('Registration error:', err);
            setToastMsg('Network error while registering');
            setTimeout(() => setToastMsg(null), 4000);
        } finally {
            setLoadingRegister(prev => ({ ...prev, [activity.id]: false }));
        }
    };

    const handleSubmitCode = async (activity) => {
        if (!currentUser?.email) {
            setIsLoginModalOpen(true);
            return;
        }
        const code = (codeInputs[activity.id] || '').trim();
        if (!code || code.length < 4) {
            setCodeError(prev => ({ ...prev, [activity.id]: 'Please enter 4-digit code' }));
            return;
        }
        setCodeError(prev => ({ ...prev, [activity.id]: null }));
        setLoadingCode(prev => ({ ...prev, [activity.id]: true }));

        const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://account.levelupevents.in';
        try {
            const res = await fetch(`${API_BASE_URL}/api/v1/uprise/submit-activity-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: currentUser.email,
                    activity_id: activity.id,
                    code: code
                })
            });
            const data = await res.json();
            if (data.success) {
                setActivitiesList(prev => prev.map(a => a.id === activity.id ? { ...a, is_claimed: true, is_registered: true } : a));
                if (data.total_xp !== undefined) {
                    setCurrentUser(prev => {
                        const updated = { ...prev, total_xp: data.total_xp };
                        try {
                            if (localStorage.getItem('uprise_user') || localStorage.getItem('uprise_remember_me') !== 'false') {
                                localStorage.setItem('uprise_user', JSON.stringify(updated));
                            } else {
                                sessionStorage.setItem('uprise_user', JSON.stringify(updated));
                            }
                        } catch(e) {}
                        return updated;
                    });
                }
                setToastMsg(data.message || `+${activity.completion} XP Claimed!`);
                setTimeout(() => setToastMsg(null), 5000);
            } else {
                setCodeError(prev => ({ ...prev, [activity.id]: data.error || 'Invalid code' }));
            }
        } catch (err) {
            console.error('Code submit error:', err);
            setCodeError(prev => ({ ...prev, [activity.id]: 'Network error submitting code' }));
        } finally {
            setLoadingCode(prev => ({ ...prev, [activity.id]: false }));
        }
    };

    // Sync status & active problem statement claim from SaaS API on mount
    useEffect(() => {
        if (currentUser?.email) {
            const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://account.levelupevents.in';
            fetch(`${API_BASE_URL}/api/v1/uprise/user-status?email=${encodeURIComponent(currentUser.email)}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.user) {
                        setCurrentUser(prev => {
                            const updated = { ...prev, ...data.user };
                            if (localStorage.getItem('uprise_user') || localStorage.getItem('uprise_remember_me') !== 'false') {
                                localStorage.setItem('uprise_user', JSON.stringify(updated));
                            } else {
                                sessionStorage.setItem('uprise_user', JSON.stringify(updated));
                            }
                            return updated;
                        });
                    }
                })
                .catch(err => console.log('Sync user status error:', err));

            // Fetch live claim status for current user
            fetch(`${API_BASE_URL}/api/v1/uprise/user-claim?email=${encodeURIComponent(currentUser.email)}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.hasActiveClaim && data.claim) {
                        setUserClaim(data.claim);
                    } else {
                        setUserClaim(null);
                    }
                })
                .catch(err => console.log('Sync user claim error:', err));
        } else {
            setUserClaim(null);
        }
    }, [currentUser?.email]);

    const handleLogout = () => {
        localStorage.removeItem('uprise_user');
        sessionStorage.removeItem('uprise_user');
        localStorage.removeItem('uprise_remember_me');
        localStorage.removeItem('uprise_remembered_email');
        setCurrentUser(null);
    };

    return (
        <div className="bg-obsidian min-h-screen text-white font-grotesk overflow-x-hidden relative selection:bg-gold/30 selection:text-gold">
            {/* Glowing background spotlight */}
            <div className="fixed inset-0 pointer-events-none z-0" style={{
                background: `radial-gradient(circle 600px at var(--mouse-x) var(--mouse-y), rgba(212, 175, 55, 0.05), transparent 80%)`
            }}></div>

            {/* Uprise Navigation Bar */}
            <UpriseNavbar 
                user={currentUser} 
                onOpenLogin={() => setIsLoginModalOpen(true)} 
                onLogout={handleLogout} 
            />

            {/* Celebratory Notification Toast */}
            <AnimatePresence>
                {toastMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[99999] px-6 py-3 bg-pitchblack border-2 border-gold text-gold font-heading font-black tracking-widest text-xs uppercase gold-glow shadow-2xl flex items-center gap-3 sharp"
                    >
                        <span>⚡</span>
                        <span>{toastMsg}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <section className="pt-32 pb-20 px-6 relative">
                <div className="max-w-6xl mx-auto">
                    {/* Header Section */}
                    <div className="text-center mb-24">
                        {isRegisteredParam && (
                            <motion.div 
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="mb-10 p-5 bg-gold/10 border-2 border-gold text-gold font-heading tracking-widest text-sm uppercase sharp gold-glow inline-flex items-center gap-3"
                            >
                                <span className="text-xl font-bold">✓</span>
                                <span>REGISTRATION CONFIRMED — YOU ARE OFFICIALLY IN THE PRE-HACKATHON</span>
                            </motion.div>
                        )}
                        <motion.div 
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1 }}
                        >
                            <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase leading-tight text-white">
                                DIRECT <span className="text-gold bright drop-shadow-[0_0_15px_rgba(212,175,55,0.6)]">QUALIFICATION</span>
                            </h1>
                            <p className="text-xl md:text-3xl text-lightgrey tracking-[0.2em] font-heading mb-12">
                                SOLVE THE PROBLEM STATEMENT AND GET A CHANCE TO SECURE YOUR SPOT IN TOP 1200
                            </p>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className="glass-card border border-gold p-12 lg:p-16 relative overflow-hidden sharp group gold-glow bg-gold/5 max-w-5xl mx-auto"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-gold/10 to-transparent opacity-50 pointer-events-none"></div>
                            
                            <h2 className="text-3xl md:text-5xl font-heading font-bold text-white mb-8 leading-snug">
                                COMPLETE THE <span className="text-gold">PROBLEM STATEMENT</span><br/> IN <span className="text-[#E63946]">45 DAYS</span>
                            </h2>
                            <p className="text-lg md:text-xl text-lightgrey leading-relaxed max-w-4xl mx-auto mb-10">
                                As part of the Pre-Hackathon, all registered teams will receive an exclusive problem statement. The stakes are massive: The team that successfully completes and submits the most innovative solution within exactly 45 days will bypass the entire gauntlet and 
                                <strong className="text-white block mt-4 text-2xl tracking-wide uppercase border-b border-gold/30 pb-2 inline-block">Directly Qualify for the Final Hackathon.</strong>
                            </p>

                            {/* Don't Just Compete. Cash Out Callout */}
                            <div className="mb-10 p-6 sm:p-8 bg-pitchblack/90 border border-gold/40 relative sharp max-w-3xl mx-auto text-center shadow-[0_0_25px_rgba(212,175,55,0.18)]">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"></div>
                                <h3 className="text-2xl sm:text-3xl font-black font-heading tracking-wider uppercase text-gold bright mb-3">
                                    DON'T JUST COMPETE. CASH OUT.
                                </h3>
                                <p className="text-sm sm:text-base text-white/90 leading-relaxed font-grotesk max-w-2xl mx-auto">
                                    No participation trophies. No waiting for the finale. Deliver production-grade solutions during the online Gauntlet, and if our corporate partners acquire your code, you get money.
                                </p>
                            </div>
                            
                            {/* Action Buttons: Register & More About Pre Hackathon */}
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 flex-wrap">
                                {userClaim ? (
                                    <button 
                                        type="button"
                                        onClick={() => navigate('/pre-hackathon/problem-statement')}
                                        className="magnetic-btn sharp bg-gold bright hover:bg-white text-pitchblack font-heading font-black py-5 px-10 transition-all duration-300 text-center tracking-widest text-sm hover:shadow-[0_0_25px_#FFFFFF] shimmer-btn animate-pulse-gold cursor-pointer inline-flex items-center justify-center gap-2.5"
                                    >
                                        <span>VIEW YOUR STATEMENT</span>
                                        <span className="text-xs font-mono bg-pitchblack text-gold px-2.5 py-1 border border-gold/40 sharp font-bold">
                                            {userClaim.problemId || 'ACTIVE'}
                                        </span>
                                        <span className="text-base">&rarr;</span>
                                    </button>
                                ) : (
                                    <button 
                                        type="button"
                                        onClick={() => navigate('/pre-hackathon/problem-statement')}
                                        className="magnetic-btn sharp bg-gold bright hover:bg-white text-pitchblack font-heading font-bold py-5 px-10 transition-all duration-300 text-center tracking-widest text-sm hover:shadow-[0_0_20px_#FFFFFF] shimmer-btn animate-pulse-gold cursor-pointer inline-flex items-center justify-center"
                                    >
                                        REGISTER TO RECEIVE THE PROBLEM
                                    </button>
                                )}
                                
                                <a 
                                    href={`${process.env.PUBLIC_URL || ''}/Pre Hackathon detail.pdf`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="sharp bg-pitchblack hover:bg-gold/15 text-gold hover:text-white border border-gold/60 hover:border-gold font-heading font-bold py-5 px-10 transition-all duration-300 text-center tracking-widest text-sm shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_25px_rgba(212,175,55,0.5)] cursor-pointer inline-flex items-center justify-center gap-2 no-underline"
                                    title="View Pre-Hackathon Details PDF"
                                >
                                    <span>MORE ABOUT PRE HACKATHON</span>
                                    <span className="text-base leading-none">↗</span>
                                </a>
                            </div>
                        </motion.div>
                    </div>

                    {/* Pre-Hackathon Schedule & Tasks */}
                    <div className="mt-32">
                        <PreHackathonTasks 
                            currentUser={currentUser} 
                            setCurrentUser={setCurrentUser} 
                            onOpenLogin={() => setIsLoginModalOpen(true)} 
                            isStandalone={false} 
                        />

                        {/* Activities Table */}
                        <div className="text-center mb-12">
                            <div className="inline-block px-4 py-1 border border-gold text-gold font-heading text-xs tracking-[0.2em] mb-4 uppercase">
                                DECEMBER 2026 CALENDAR
                            </div>
                            <h3 className="text-4xl md:text-5xl text-white font-black mb-4 tracking-tighter uppercase">
                                PRE-HACKATHON <span className="text-gold">ACTIVITIES</span>
                            </h3>
                            <p className="text-lightgrey tracking-[0.2em] font-heading uppercase text-sm">
                                REGISTER &bull; ATTEND &bull; ENTER 4-DIGIT CODE &bull; EARN XP
                            </p>
                        </div>

                        <div className="glass-card border border-gold/30 p-2 sm:p-4 relative sharp overflow-hidden gold-glow mb-12">
                            <div className="overflow-x-auto custom-scrollbar relative">
                                <table className="w-full text-left border-collapse whitespace-nowrap text-sm lg:text-base">
                                    <thead className="sticky top-0 bg-pitchblack/95 z-20 shadow-md">
                                        <tr className="border-b border-gold/30 text-gold font-heading tracking-widest uppercase text-xs sm:text-sm">
                                            <th className="p-4 sm:p-5 font-bold">Date & Day</th>
                                            <th className="p-4 sm:p-5 font-bold">Activity</th>
                                            <th className="p-4 sm:p-5 font-bold text-center">Type</th>
                                            <th className="p-4 sm:p-5 font-bold text-center">Platform</th>
                                            <th className="p-4 sm:p-5 font-bold text-center">XP Reward</th>
                                            <th className="p-4 sm:p-5 font-bold text-center">Registration</th>
                                            <th className="p-4 sm:p-5 font-bold text-center">Code & Claim XP</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-lightgrey/10 font-grotesk text-lightgrey bg-obsidian">
                                        {activitiesList.map((act) => (
                                            <tr key={act.id} className="hover:bg-gold/5 transition-colors duration-200">
                                                {/* Date & Day */}
                                                <td className="p-4 sm:p-5 font-bold text-white whitespace-nowrap">
                                                    <span className="text-gold font-mono">{act.date}</span>
                                                    <span className="block text-xs text-lightgrey/70 font-normal">{act.day}</span>
                                                </td>

                                                {/* Title & Description */}
                                                <td className="p-4 sm:p-5 max-w-[280px] lg:max-w-[360px]">
                                                    <div className="font-bold text-white text-base leading-snug">{act.title}</div>
                                                    {act.description && (
                                                        <div className="text-xs text-lightgrey/80 truncate mt-1" title={act.description}>
                                                            {act.description}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Type */}
                                                <td className="p-4 sm:p-5 text-center">
                                                    <span className={`px-2.5 py-1 text-xs tracking-wider uppercase font-bold border sharp ${
                                                        act.type === 'Big' ? 'border-[#E63946] text-[#E63946] bg-[#E63946]/10' :
                                                        act.type === 'Medium' ? 'border-gold text-gold bg-gold/10' :
                                                        'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                                                    }`}>
                                                        {act.type}
                                                    </span>
                                                </td>

                                                {/* Platform */}
                                                <td className="p-4 sm:p-5 text-center">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-pitchblack border border-lightgrey/30 text-white text-xs font-mono font-medium sharp shadow-sm">
                                                        <span>{act.platform}</span>
                                                    </span>
                                                </td>

                                                {/* XP Reward */}
                                                <td className="p-4 sm:p-5 text-center">
                                                    <div className="text-gold font-heading font-black text-base">+{act.completion.toLocaleString()} XP</div>
                                                    {act.win > 0 && (
                                                        <div className="text-[11px] text-green-400 font-mono tracking-wide">+{act.win.toLocaleString()} XP Bonus</div>
                                                    )}
                                                </td>

                                                {/* Registration Button */}
                                                <td className="p-4 sm:p-5 text-center">
                                                    {act.is_registered ? (
                                                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/50 text-xs font-heading font-bold uppercase tracking-wider sharp">
                                                            <span>✓</span>
                                                            <span>REGISTERED</span>
                                                        </span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRegisterActivity(act)}
                                                            disabled={loadingRegister[act.id]}
                                                            className="px-5 py-2 bg-gold hover:bg-white text-pitchblack font-heading font-black text-xs uppercase tracking-wider sharp transition-all shadow-[0_0_12px_rgba(212,175,55,0.35)] hover:shadow-[0_0_18px_#FFFFFF] cursor-pointer disabled:opacity-50"
                                                        >
                                                            {loadingRegister[act.id] ? 'REGISTERING...' : 'REGISTER'}
                                                        </button>
                                                    )}
                                                </td>

                                                {/* Code Column */}
                                                <td className="p-4 sm:p-5 text-center">
                                                    {act.is_claimed ? (
                                                        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gold/15 text-gold border border-gold/60 text-xs font-heading font-bold uppercase tracking-wider sharp gold-glow">
                                                            <span>⚡</span>
                                                            <span>CLAIMED (+{act.completion} XP)</span>
                                                        </div>
                                                    ) : (
                                                        <div className="inline-flex flex-col items-center">
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    maxLength="4"
                                                                    placeholder="4-DIGIT"
                                                                    value={codeInputs[act.id] || ''}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                                                        setCodeInputs(prev => ({ ...prev, [act.id]: val }));
                                                                        if (codeError[act.id]) setCodeError(prev => ({ ...prev, [act.id]: null }));
                                                                    }}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') handleSubmitCode(act);
                                                                    }}
                                                                    className="w-20 px-2 py-1.5 bg-pitchblack border border-gold/50 text-center text-xs font-mono font-bold text-gold tracking-widest focus:border-gold focus:outline-none sharp uppercase placeholder:text-lightgrey/40 placeholder:font-normal placeholder:tracking-normal"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleSubmitCode(act)}
                                                                    disabled={loadingCode[act.id] || (codeInputs[act.id] || '').length < 4}
                                                                    className="px-3.5 py-1.5 bg-gold/15 hover:bg-gold text-gold hover:text-pitchblack border border-gold/70 font-heading font-black text-xs uppercase tracking-wider sharp transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                                                                >
                                                                    {loadingCode[act.id] ? 'CHECKING...' : 'SUBMIT'}
                                                                </button>
                                                            </div>
                                                            {codeError[act.id] && (
                                                                <div className="text-[11px] text-[#E63946] font-mono mt-1 font-semibold max-w-[170px] text-center leading-tight">
                                                                    {codeError[act.id]}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                    </div>
                </div>
            </section>

            {/* Revealing Soon Modal Popup */}
            <AnimatePresence>
                {isRevealingSoonOpen && (
                    <div className="fixed inset-0 z-[9999999] flex items-center justify-center p-4 pt-24 sm:pt-28 pb-10 overflow-y-auto bg-pitchblack/85 backdrop-blur-md font-grotesk" onClick={(e) => { if (e.target === e.currentTarget) setIsRevealingSoonOpen(false); }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="glass-card border border-gold/40 p-8 sm:p-10 w-full max-w-md relative sharp gold-glow bg-obsidian text-white text-center my-auto"
                        >
                            <button
                                type="button"
                                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-40 w-8 h-8 rounded-full border border-gold/50 hover:border-gold bg-pitchblack/95 text-gold hover:text-white hover:bg-gold/20 flex items-center justify-center transition-all cursor-pointer font-bold text-sm shadow-[0_0_12px_rgba(212,175,55,0.4)]"
                                onClick={() => setIsRevealingSoonOpen(false)}
                                title="Close"
                                aria-label="Close"
                            >
                                ✕
                            </button>

                            <div className="w-16 h-16 border-2 border-gold flex items-center justify-center mx-auto mb-6 text-gold sharp shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>

                            <h3 className="text-gold font-heading font-bold text-2xl mb-3 tracking-wide uppercase">
                                REVEALING SOON
                            </h3>

                            <p className="text-lightgrey text-sm mb-6 font-grotesk leading-relaxed">
                                The exclusive Pre-Hackathon problem statement is currently locked. It will be officially revealed to all registered hackers soon!
                            </p>

                            <button
                                type="button"
                                onClick={() => setIsRevealingSoonOpen(false)}
                                className="bg-transparent border border-gold text-gold font-heading font-bold py-3 px-8 tracking-widest hover:bg-gold hover:text-pitchblack transition-colors sharp text-xs uppercase cursor-pointer shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                            >
                                ACKNOWLEDGE
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <ProblemStatementRegistrationModal
                isOpen={isProblemModalOpen}
                onClose={() => setIsProblemModalOpen(false)}
                currentUser={currentUser}
                onOpenLogin={() => setIsLoginModalOpen(true)}
                onClaimUpdated={(claim) => setUserClaim(claim)}
            />

            <UpriseLoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                onLoginSuccess={(user) => {
                    setCurrentUser(user);
                    setToastMsg(`Welcome back, ${user.full_name || 'Hacker'}!`);
                    setTimeout(() => setToastMsg(null), 4000);
                }}
            />
        </div>
    );
};

export default PreHackathonPage;
