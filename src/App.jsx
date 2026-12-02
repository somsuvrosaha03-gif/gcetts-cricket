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
      const [autoLaunchFullScreenOnNewGame, setAutoLaunchFullScreenOnNewGame] = useState(false);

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
        setActivePopup(fresh.lastEvent);
        setNewGameBanner(
          `New Game "${fresh.title}" is now LIVE across the Live Section, Scorecard & Stadium Full-Screen Mode!`
        );

        if (autoLaunchFullScreenOnNewGame) {
          setActivePage('live');
          setIsStadiumFullScreen(true);
          showToast('New Game is LIVE in Stadium Full-Screen Mode!', 'success');
        } else {
          showToast('New Game is LIVE! Select opening batters & bowler or launch Live Stadium.', 'success');
        }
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
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3.5 py-2.5 text-xs font-bold text-slate-200">
                      <input
                        type="checkbox"
                        checked={autoLaunchFullScreenOnNewGame}
                        onChange={(e) => setAutoLaunchFullScreenOnNewGame(e.target.checked)}
                        className="h-4 w-4 accent-[#fb8500]"
                      />
                      <span>Auto-open Stadium Full-Screen Mode on start</span>
                    </label>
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
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fb8500]/35 bg-[#241928] p-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#ffb703]">
                      {battingTeam.name} Batting • {match.currentInningsIndex === 0 ? '1st Innings' : '2nd Innings'}
                    </div>
                    <div className="mt-0.5 text-2xl font-black text-white">
                      {currentInnings.runs}/{currentInnings.wickets}{' '}
                      <span className="text-sm font-bold text-slate-400">
                        ({formatOvers(currentInnings.legalBalls)} / {match.oversLimit} ov)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {match.status === 'innings_break' && (
                      <button
                        type="button"
                        onClick={handleStartSecondInnings}
                        className="rounded-xl bg-[#ffb703] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#fb8500]"
                      >
                        Start 2nd Innings →
                      </button>
                    )}
                    {match.currentInningsIndex === 0 && match.status === 'live' && (
                      <button
                        type="button"
                        onClick={handleStartSecondInnings}
                        className="rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3.5 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                      >
                        End 1st Innings
                      </button>
                    )}
                    {match.currentInningsIndex === 1 && (
                      <button
                        type="button"
                        onClick={handleFinishAndArchiveMatch}
                        className="rounded-xl bg-[#fb8500] px-4 py-2 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                      >
                        Finish & Save to Points Table
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmMatchResetModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                    >
                      <RotateCcwIcon className="h-3.5 w-3.5" /> Reset Whole Match
                    </button>
                  </div>
                </div>

                <form onSubmit={handleApplyCreasePlayers} className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                      On-The-Fly Active Players (Select from Dropdown)
                    </h3>
                    <button
                      type="button"
                      onClick={handleSwapStrike}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/35 bg-[#3b2a3f] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-[#fb8500] hover:text-slate-950"
                    >
                      <SwapIcon className="h-3.5 w-3.5" /> Swap Strike
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-400">
                        Striker ({battingTeam.name}) *
                      </label>
                      <select
                        value={strikerInput}
                        onChange={(e) => setStrikerInput(e.target.value)}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                      >
                        <option value="">-- Select Striker --</option>
                        {strikerOptions.map((opt) => (
                          <option key={opt.name} value={opt.name}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-400">
                        Non-Striker ({battingTeam.name})
                      </label>
                      <select
                        value={nonStrikerInput}
                        onChange={(e) => setNonStrikerInput(e.target.value)}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                      >
                        <option value="">-- Select Non-Striker --</option>
                        {nonStrikerOptions.map((opt) => (
                          <option key={opt.name} value={opt.name}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-400">
                        Current Bowler ({bowlingTeam.name}) *
                      </label>
                      <select
                        value={bowlerInput}
                        onChange={(e) => setBowlerInput(e.target.value)}
                        className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#ffb703]"
                      >
                        <option value="">-- Select Bowler --</option>
                        {bowlerOptions.map((opt) => (
                          <option key={opt.name} value={opt.name}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-3 w-full rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-[#ffb703] sm:w-auto"
                  >
                    Update Players on Ground
                  </button>
                </form>

                <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                      Ball-by-Ball Scoring Controls
                    </h3>
                    <button
                      type="button"
                      onClick={handleUndoLastBall}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/35 bg-[#3b2a3f] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-[#fb8500] hover:text-slate-950"
                    >
                      <UndoIcon className="h-3.5 w-3.5" /> Undo Ball
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {[0, 1, 2, 3, 4, 6].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => recordBall({ runs: r })}
                        className={`min-h-[54px] rounded-2xl text-lg font-black transition active:scale-95 ${
                          r === 6
                            ? 'bg-[#ffb703] text-slate-950 shadow-lg shadow-[#ffb703]/20 hover:bg-[#fb8500]'
                            : r === 4
                            ? 'bg-[#fb8500] text-slate-950 shadow-lg shadow-[#fb8500]/20 hover:bg-[#ffb703]'
                            : 'border border-[#fb8500]/30 bg-[#1a121d] text-white hover:bg-[#3b2a3f]'
                        }`}
                      >
                        {r === 0 ? 'DOT' : r}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    <button
                      type="button"
                      onClick={() => recordBall({ runs: 0, extraType: 'wd' })}
                      className="min-h-[46px] rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] text-xs font-black text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                    >
                      WIDE (+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => recordBall({ runs: 0, extraType: 'nb' })}
                      className="min-h-[46px] rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] text-xs font-black text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                    >
                      NO BALL (+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => recordBall({ runs: 1, extraType: 'b' })}
                      className="min-h-[46px] rounded-xl border border-[#fb8500]/30 bg-[#1a121d] text-xs font-black text-slate-200 hover:bg-[#3b2a3f]"
                    >
                      BYE (+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => recordBall({ runs: 1, extraType: 'lb' })}
                      className="min-h-[46px] rounded-xl border border-[#fb8500]/30 bg-[#1a121d] text-xs font-black text-slate-200 hover:bg-[#3b2a3f]"
                    >
                      LEG BYE (+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWicketModalOpen(true)}
                      className="col-span-2 min-h-[48px] rounded-xl bg-rose-600 text-sm font-black text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500 sm:col-span-1"
                    >
                      WICKET!
                    </button>
                  </div>
                </div>
              </div>
            )}

            {adminSubTab === 'teams' && (
              <div className="space-y-4 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
// ... existing code ...