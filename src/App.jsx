// ... existing code ...
      // Settings & Team Editor State
      const [logoUrlDraft, setLogoUrlDraft] = useState('');
      const [selectedEditTeamId, setSelectedEditTeamId] = useState('A');
      const [confirmResetModal, setConfirmResetModal] = useState(false);
      const [teamDrafts, setTeamDrafts] = useState(() => cloneOfficialTeams());
      const [hasUnsavedTeamChanges, setHasUnsavedTeamChanges] = useState(false);
      const [teamSavedBanner, setTeamSavedBanner] = useState('');

      const showToast = (msg, type = 'info') => {
// ... existing code ...
      // Keep latest payload ref updated for PeerJS broadcasts
      useEffect(() => {
        latestPayloadRef.current = { teams, match, history, playerAwards, customLogoUrl };
      }, [teams, match, history, playerAwards, customLogoUrl]);

      // Sync local team editor drafts when saved teams change
      useEffect(() => {
        setTeamDrafts(teams.map((t) => ({ ...t, players: t.players.map((p) => ({ ...p })) })));
      }, [teams]);

      // Persist full tournament state + PIN to localStorage whenever anything changes
// ... existing code ...
      const handleUpdateTeamName = (teamId, newName) => {
        setTeamDrafts((prev) => prev.map((t) => (t.id === teamId ? { ...t, name: newName } : t)));
        setHasUnsavedTeamChanges(true);
        setTeamSavedBanner('');
      };

      const handleUpdatePlayerSlot = (teamId, idx, field, value) => {
        setTeamDrafts((prev) =>
          prev.map((t) => {
            if (t.id !== teamId) return t;
            const nextPlayers = t.players.map((p, i) => (i === idx ? { ...p, [field]: value } : p));
            return { ...t, players: nextPlayers };
          })
        );
        setHasUnsavedTeamChanges(true);
        setTeamSavedBanner('');
      };

      const handleAddPlayerSlot = (teamId) => {
        setTeamDrafts((prev) =>
          prev.map((t) =>
            t.id === teamId
              ? { ...t, players: [...t.players, { name: `PLAYER ${t.players.length + 1}`, stream: 'CSE' }] }
              : t
          )
        );
        setHasUnsavedTeamChanges(true);
        setTeamSavedBanner('');
      };

      const handleRemovePlayerSlot = (teamId, idx) => {
        setTeamDrafts((prev) =>
          prev.map((t) =>
            t.id === teamId && t.players.length > 1
              ? { ...t, players: t.players.filter((_, i) => i !== idx) }
              : t
          )
        );
        setHasUnsavedTeamChanges(true);
        setTeamSavedBanner('');
      };

      const handleMovePlayerSlot = (teamId, idx, direction) => {
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        setTeamDrafts((prev) =>
          prev.map((t) => {
            if (t.id !== teamId) return t;
            if (targetIdx < 0 || targetIdx >= t.players.length) return t;
            const nextPlayers = [...t.players];
            const temp = nextPlayers[idx];
            nextPlayers[idx] = nextPlayers[targetIdx];
            nextPlayers[targetIdx] = temp;
            return { ...t, players: nextPlayers };
          })
        );
        setHasUnsavedTeamChanges(true);
        setTeamSavedBanner('');
      };

      const handleSaveTeamChanges = () => {
        const cleanedTeams = teamDrafts.map((t) => ({
          ...t,
          name: (t.name || '').trim() || `Team ${t.id}`,
          players: t.players.map((p, idx) => ({
            ...p,
            name: (p.name || '').trim() || `PLAYER ${idx + 1}`,
            stream: p.stream || t.streamLabel || 'CSE'
          }))
        }));

        setTeams(cleanedTeams);
        setHasUnsavedTeamChanges(false);
        const msg = 'Squad changes saved and reflected live across the website!';
        setTeamSavedBanner(msg);
        showToast(msg, 'success');

        try {
          localStorage.setItem(
            STATE_STORAGE_KEY,
            JSON.stringify({
              teams: cleanedTeams,
              match,
              history,
              playerAwards,
              adminPin,
              customLogoUrl
            })
          );
        } catch (err) {
          console.error('Failed saving teams to storage:', err);
        }

        if (viewerConnectionsRef.current.length > 0) {
          const payload = {
            type: 'GCETTS_STATE_SYNC',
            data: { teams: cleanedTeams, match, history, playerAwards, customLogoUrl }
          };
          viewerConnectionsRef.current.forEach((conn) => {
            if (conn && conn.open) {
              try {
                conn.send(payload);
              } catch (e) {}
            }
          });
        }
      };

      const handleLogoFileUpload = (e) => {
// ... existing code ...
        const editTeam = teamDrafts.find((t) => t.id === selectedEditTeamId) || teamDrafts[0];
        const battingSquadNames = battingTeam.players.map((p) => p.name).filter(Boolean);
        const bowlingSquadNames = bowlingTeam.players.map((p) => p.name).filter(Boolean);

        return (
          <div className="space-y-4">
// ... existing code ...
                <form onSubmit={handleApplyCreasePlayers} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400">
                      On-The-Fly Active Players (Select from Dropdown)
                    </h3>
                    <button
                      type="button"
                      onClick={handleSwapStrike}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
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
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-emerald-400"
                      >
                        <option value="">-- Select Striker --</option>
                        {strikerInput && !battingSquadNames.includes(strikerInput) && (
                          <option value={strikerInput}>{strikerInput} (Custom)</option>
                        )}
                        {battingSquadNames.map((pName, idx) => (
                          <option key={`${pName}-${idx}`} value={pName}>
                            {idx + 1}. {pName}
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
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-emerald-400"
                      >
                        <option value="">-- Select Non-Striker --</option>
                        {nonStrikerInput && !battingSquadNames.includes(nonStrikerInput) && (
                          <option value={nonStrikerInput}>{nonStrikerInput} (Custom)</option>
                        )}
                        {battingSquadNames.map((pName, idx) => (
                          <option key={`${pName}-${idx}`} value={pName}>
                            {idx + 1}. {pName}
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
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-sky-400"
                      >
                        <option value="">-- Select Bowler --</option>
                        {bowlerInput && !bowlingSquadNames.includes(bowlerInput) && (
                          <option value={bowlerInput}>{bowlerInput} (Custom)</option>
                        )}
                        {bowlingSquadNames.map((pName, idx) => (
                          <option key={`${pName}-${idx}`} value={pName}>
                            {idx + 1}. {pName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-emerald-400 sm:w-auto"
                  >
                    Update Players on Ground
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
// ... existing code ...
            {adminSubTab === 'teams' && (
              <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {teamDrafts.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedEditTeamId(t.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-black ${
                          selectedEditTeamId === t.id
                            ? 'bg-emerald-500 text-slate-950'
                            : 'border border-slate-700 bg-slate-950 text-slate-300'
                        }`}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const freshOfficial = cloneOfficialTeams();
                      setTeamDrafts(freshOfficial);
                      setTeams(freshOfficial);
                      setHasUnsavedTeamChanges(false);
                      setTeamSavedBanner('Official GCETTS Teams A-E lists loaded and live!');
                      showToast('Official GCETTS Teams A-E lists restored!', 'success');
                    }}
                    className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
                  >
                    Load Official List
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-slate-950/75 p-3">
                  <div className="text-xs">
                    {hasUnsavedTeamChanges ? (
                      <span className="font-bold text-amber-300">
                        ● You have unsaved changes in naming sequence, players, or squad list.
                      </span>
                    ) : (
                      <span className="font-semibold text-slate-400">
                        All squad names, sequence & additions are synced live.
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveTeamChanges}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                      hasUnsavedTeamChanges
                        ? 'bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    <CheckIcon className="h-3.5 w-3.5" /> Save Changes (Go Live)
                  </button>
                </div>

                {teamSavedBanner && (
                  <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-2.5 text-xs font-black text-emerald-200">
                    ✅ {teamSavedBanner}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-400">Team Display Name</label>
                  <input
                    value={editTeam.name}
                    onChange={(e) => handleUpdateTeamName(editTeam.id, e.target.value)}
                    className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  {editTeam.players.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 sm:gap-2">
                      <span className="w-6 text-right font-mono text-xs text-slate-500">{idx + 1}.</span>
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMovePlayerSlot(editTeam.id, idx, 'up')}
                          className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                          title="Move up in sequence"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          disabled={idx === editTeam.players.length - 1}
                          onClick={() => handleMovePlayerSlot(editTeam.id, idx, 'down')}
                          className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                          title="Move down in sequence"
                        >
                          ▼
                        </button>
                      </div>
                      <input
                        value={p.name}
                        onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'name', e.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-400"
                      />
                      <select
                        value={p.stream}
                        onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'stream', e.target.value)}
                        className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-xs font-bold text-slate-200 outline-none"
                      >
                        <option value="CSE">CSE</option>
                        <option value="IT">IT</option>
                        <option value="TT">TT</option>
                        <option value="APM">APM</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemovePlayerSlot(editTeam.id, idx)}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20"
                        title="Remove player"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddPlayerSlot(editTeam.id)}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    + Add Player Slot
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveTeamChanges}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
                  >
                    <CheckIcon className="h-4 w-4" /> Save Changes & Reflect Live
                  </button>
                </div>
              </div>
            )}

            {adminSubTab === 'links' && (
// ... existing code ...
              <div>
                <label className="mb-1 block font-bold text-slate-400">New Batter Coming In</label>
                <select
                  value={nextBatterInput}
                  onChange={(e) => setNextBatterInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-bold text-white outline-none"
                >
                  <option value="">-- Select Next Batter --</option>
                  {battingTeam.players.map((p, idx) => (
                    <option key={`${p.name}-${idx}`} value={p.name}>
                      {idx + 1}. {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
// ... existing code ...
