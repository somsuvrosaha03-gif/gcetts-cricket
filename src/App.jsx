// ... existing code ...
      const [wicketType, setWicketType] = useState('Caught');
      const [wicketFielder, setWicketFielder] = useState('');
      const [wicketOutPlayer, setWicketOutPlayer] = useState('striker');
      const [nextBatterInput, setNextBatterInput] = useState('');

      // Settings & Team Editor State
      const [logoUrlDraft, setLogoUrlDraft] = useState('');
      const [selectedEditTeamId, setSelectedEditTeamId] = useState('A');
      const [confirmResetModal, setConfirmResetModal] = useState(false);
      const [confirmMatchResetModal, setConfirmMatchResetModal] = useState(false);
      const [squadSavedBanner, setSquadSavedBanner] = useState('');
      const [newGameBanner, setNewGameBanner] = useState('');

      const showToast = (msg, type = 'info') => {
// ... existing code ...
        setActivePopup(null);
        setConfirmMatchResetModal(false);
        showToast('Match, Scorecard & Points Table reset to 0/0!', 'success');
      };

      const handleStartNewMatch = (e) => {
        e.preventDefault();
        if (setupTeam1 === setupTeam2) {
          showToast('Please select two different teams!', 'error');
          return;
        }
        const firstBat =
          setupTossDecision === 'bat'
            ? setupTossWinner
            : setupTossWinner === setupTeam1
            ? setupTeam2
            : setupTeam1;
        const firstBowl = firstBat === setupTeam1 ? setupTeam2 : setupTeam1;

        const fresh = createInitialMatch(firstBat, firstBowl, Number(setupOvers) || 8);
        fresh.title = setupTitle.trim() || `GCETTS ${setupOvers}-Over Match`;
        fresh.team1Id = setupTeam1;
        fresh.team2Id = setupTeam2;
        fresh.tossWinnerId = setupTossWinner;
        fresh.tossDecision = setupTossDecision;
        fresh.status = 'live';
        fresh.lastEvent = {
          id: Date.now(),
          type: 'NEW_GAME',
          title: 'NEW GAME LIVE!',
          subtitle: `${teams.find((t) => t.id === setupTeam1)?.name || setupTeam1} vs ${
            teams.find((t) => t.id === setupTeam2)?.name || setupTeam2
          } • ${setupOvers} Overs`
        };

        // Archive previous completed match in history if not already saved
        if (match.status === 'completed') {
          setHistory((prev) => (prev.some((m) => m.id === match.id) ? prev : [match, ...prev]));
        }

        setMatch(fresh);
        setScorecardInningsIdx(0);
        setStrikerInput('');
        setNonStrikerInput('');
        setBowlerInput('');
        setNewGameBanner(
          `New Game "${fresh.title}" is now LIVE across the Live Section, Scorecard & Stadium Mode!`
        );
        showToast('New Game is LIVE! Select opening batters & bowler or preview Live Stadium.', 'success');
      };

      const triggerDemoDeliveryPopup = (type) => {
        const sampleMap = {
          SIX: { id: Date.now(), type: 'SIX', title: 'SIX! 6', subtitle: 'Maximum! Launched into the GCETTS stands!' },
          FOUR: { id: Date.now(), type: 'FOUR', title: 'FOUR! 4', subtitle: 'Cracked through the covers for FOUR!' },
          WICKET: { id: Date.now(), type: 'WICKET', title: 'WICKET! OUT', subtitle: 'Clean bowled! Stumps shattered!' },
          DOT: { id: Date.now(), type: 'DOT', title: 'DOT BALL • 0', subtitle: 'Tight dot ball delivery!' },
          '1': { id: Date.now(), type: '1', title: '1 RUN', subtitle: 'Quick single taken!' },
          WIDE: { id: Date.now(), type: 'WIDE', title: 'WIDE (+1)', subtitle: 'Extra delivery signaled!' }
        };
        const evt = sampleMap[type] || sampleMap.SIX;
        setActivePopup(evt);
        showToast(`Previewing ${evt.title} pop-up on Live Stadium!`, 'info');
      };

      const handleUpdateTeamName = (teamId, newName) => {
// ... existing code ...
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-2.5">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'new_game', label: 'New Game', icon: PlayIcon },
                  { id: 'scorer', label: 'Live Scorer', icon: ZapIcon },
                  { id: 'teams', label: 'Teams A-E', icon: UsersIcon },
                  { id: 'links', label: 'Public & Admin Links', icon: LinkIcon },
                  { id: 'settings', label: 'PIN Settings', icon: SettingsIcon }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdminSubTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                        adminSubTab === tab.id
                          ? 'bg-[#fb8500] text-slate-950 shadow'
                          : 'bg-[#1a121d]/70 text-slate-300 hover:bg-[#3b2a3f] hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsAdminUnlocked(false);
                  showToast('Admin Panel Locked.', 'info');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
              >
                <UnlockIcon className="h-3.5 w-3.5" /> Lock
              </button>
            </div>

            {adminSubTab === 'new_game' && (
              <div className="space-y-4">
                <form
                  onSubmit={handleStartNewMatch}
                  className="space-y-4 rounded-2xl border border-[#fb8500]/35 bg-[#241928] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-black text-white">Start a New Game</h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Configure teams, toss & overs. Launching immediately updates the Live Section, Scorecard, and Stadium Full-Screen Mode.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const dec2 = createDec2CompletedMatch();
                          setMatch(dec2);
                          setHistory((prev) => (prev.some((m) => m.id === dec2.id) ? prev : [dec2, ...prev]));
                          setScorecardInningsIdx(1);
                          setNewGameBanner('');
                          showToast('Official Team A vs Team C (2026-12-02) scorecard loaded!', 'success');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3 py-1.5 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                      >
                        Load Dec 2 Scorecard
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmMatchResetModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <RotateCcwIcon className="h-3.5 w-3.5" /> Reset All Data
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-400">New Game Title</label>
                      <input
                        value={setupTitle}
                        onChange={(e) => setSetupTitle(e.target.value)}
                        placeholder="e.g. Match 2 • Team B vs Team D"
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-400">Team 1</label>
                      <select
                        value={setupTeam1}
                        onChange={(e) => {
                          setSetupTeam1(e.target.value);
                          setSetupTossWinner(e.target.value);
                        }}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.streamLabel})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-400">Team 2</label>
                      <select
                        value={setupTeam2}
                        onChange={(e) => setSetupTeam2(e.target.value)}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.streamLabel})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-400">Toss Winner</label>
                      <select
                        value={setupTossWinner}
                        onChange={(e) => setSetupTossWinner(e.target.value)}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                      >
                        {[setupTeam1, setupTeam2].map((id) => {
                          const t = teams.find((item) => item.id === id);
                          return (
                            <option key={id} value={id}>
                              {t?.name || id}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-400">Decision & Overs</label>
                      <div className="flex gap-2">
                        <select
                          value={setupTossDecision}
                          onChange={(e) => setSetupTossDecision(e.target.value)}
                          className="flex-1 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                        >
                          <option value="bat">Elected to Bat</option>
                          <option value="bowl">Elected to Bowl</option>
                        </select>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={setupOvers}
                          onChange={(e) => setSetupOvers(e.target.value)}
                          className="w-20 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-center text-xs font-black text-[#ffb703] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#fb8500] px-5 py-3 text-xs font-black text-slate-950 shadow-lg hover:bg-[#ffb703]"
                    >
                      <PlayIcon className="h-4 w-4" />
                      Start New Game Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminSubTab('scorer')}
                      className="rounded-xl border border-[#fb8500]/40 bg-[#3b2a3f] px-4 py-3 text-xs font-black text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                    >
                      Go to Live Scorer →
                    </button>
                  </div>

                  {newGameBanner && (
                    <div className="rounded-2xl border border-[#ffb703]/50 bg-[#3b2a3f] p-3.5">
                      <div className="text-xs font-black text-[#ffb703]">✅ {newGameBanner}</div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setActivePage('live')}
                          className="rounded-xl bg-[#fb8500] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                        >
                          Open Live Section
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActivePage('live');
                            setIsStadiumFullScreen(true);
                          }}
                          className="rounded-xl bg-[#ffb703] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-[#fb8500]"
                        >
                          Open Stadium Full-Screen Mode
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScorecardInningsIdx(0);
                            setActivePage('scorecard');
                          }}
                          className="rounded-xl border border-[#ffb703]/40 bg-[#1a121d] px-3.5 py-2 text-xs font-bold text-white"
                        >
                          Open Scorecard
                        </button>
                      </div>
                    </div>
                  )}
                </form>

                {/* LIVE STADIUM POP-UP TESTER & BROADCAST PREVIEW */}
                <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                        Stadium Live Pop-Up Alerts Preview (Sixes, Fours, Wickets & Runs)
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Every delivery scored in Live Scorer automatically triggers these animated pop-ups on both the Live Section and Stadium Full-Screen Mode. Tap any button below to test them live:
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage('live');
                        setIsStadiumFullScreen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#fb8500] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                    >
                      <MaximizeIcon className="h-3.5 w-3.5" /> Launch Stadium Full Screen
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { type: 'SIX', label: '💥 Test SIX (6)' },
                      { type: 'FOUR', label: '🏏 Test FOUR (4)' },
                      { type: 'WICKET', label: '🎯 Test WICKET!' },
                      { type: 'DOT', label: '⚪ Test DOT (0)' },
                      { type: '1', label: '🏃 Test 1 RUN' },
                      { type: 'WIDE', label: '📣 Test WIDE (+1)' }
                    ].map((btn) => (
                      <button
                        key={btn.type}
                        type="button"
                        onClick={() => {
                          setActivePage('live');
                          triggerDemoDeliveryPopup(btn.type);
                        }}
                        className="rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3.5 py-2 text-xs font-black text-[#ffb703] transition hover:bg-[#fb8500] hover:text-slate-950"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminSubTab === 'scorer' && (
// ... existing code ...
            {adminSubTab === 'teams' && (
              <div className="space-y-4 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
// ... existing code ...
