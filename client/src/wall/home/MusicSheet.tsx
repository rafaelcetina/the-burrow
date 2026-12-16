import { useEffect, useRef, useState } from 'react';
import { api, type WallMusicList, type WallMusicState } from '../../api.ts';
import { useWallHold } from '../hold.ts';
import { WALL_IDLE_MS } from '../views/auto-view.ts';
import {
  WALL_MUSIC_LIST_PAGE, wallToggleRoom, wallVolumeStep, wallVolumeWords, type WallNowPlaying,
} from './music-live.ts';
import type { WallMusic, WallMusicQuestion } from './useWallMusic.ts';
import { t } from '../../../../shared/i18n/index.ts';
import { wallSpeakerName } from './speaker-name.ts';

/**
 * The Rooms sheet over the home board (run ISA burrow-wall-command-center F5:
 * ISC-64 to ISC-67): every speaker in the house with its state in words, a tap
 * to choose it, its volume down and up with no ceiling, and every list anyone
 * in the family has hearted, paged so nothing scrolls. A speaker the house
 * cannot reach says so and cannot be chosen (ISC-66). It closes by itself
 * after the wall's idle wait, and holds the wall from reloading while open.
 */
export function MusicSheet({
  state,
  live,
  nowPlaying,
  chosen,
  onChosen,
  onPlay,
  onClose,
}: {
  state: WallMusicState;
  live: WallMusic;
  nowPlaying: WallNowPlaying | null;
  chosen: string[];
  onChosen: (next: string[]) => void;
  onPlay: (list: WallMusicList) => void;
  onClose: () => void;
}) {
  const [page, setPage] = useState(0);
  const [touched, setTouched] = useState(0);
  useWallHold(true, 'music rooms', touched);
  // The card re-renders on every read; only a touch starts the idle wait again.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const id = setTimeout(() => close.current(), WALL_IDLE_MS);
    return () => clearTimeout(id);
  }, [touched]);
  const pages = Math.max(1, Math.ceil(state.lists.length / WALL_MUSIC_LIST_PAGE));
  const shownPage = Math.min(page, pages - 1);
  const lists = state.lists.slice(shownPage * WALL_MUSIC_LIST_PAGE, (shownPage + 1) * WALL_MUSIC_LIST_PAGE);
  const reachable = chosen.filter((id) => state.rooms.find((r) => r.id === id)?.playable);
  const join = nowPlaying ? reachable.filter((id) => !nowPlaying.members.includes(id)) : [];
  return (
    <div className="wall-music-sheet" data-music="sheet" role="dialog" aria-modal="true" aria-label={t('wallUi.musicSheet.aria')}>
      <button type="button" className="wall-music-backdrop" data-no-press="" aria-label={t('wallUi.musicSheet.close')} onClick={onClose} />
      <div className="wall-music-sheet-card" onPointerDown={() => setTouched((n) => n + 1)}>
        <div className="wall-music-sheet-head">
          <span className="wall-music-sheet-title">{t('wallUi.music.title')}</span>
          <button type="button" className="wall-music-button" data-music="close" onClick={onClose}>{t('common.done')}</button>
        </div>
        <div className="wall-music-sheet-body">
          <div className="wall-music-col" aria-label={t('wallUi.music.rooms')}>
            <h3 className="wall-music-col-head">{t('wallUi.music.rooms')} <em>{reachable.length ? t('wallUi.musicSheet.nChosen', { n: reachable.length }) : t('wallUi.musicSheet.noneChosen')}</em></h3>
            <ul className="wall-music-rooms">
              {state.rooms.map((room) => {
                const label = wallSpeakerName(room.name);
                const picked = chosen.includes(room.id) && room.playable;
                const words = !room.playable
                  ? room.reason ?? t('wallUi.musicSheet.notAnswering')
                  : room.state === 'Playing' || room.state === 'Paused'
                    ? `${room.state === 'Playing' ? t('wall.musicPlaying') : t('wall.musicPaused')}${room.title ? ` · ${room.title}` : ''}`
                    : room.state;
                return (
                  <li key={room.id} className="wall-music-room" data-music="room" data-room={room.id} data-unavailable={room.playable ? 'false' : 'true'}>
                    <button
                      type="button"
                      className="wall-music-room-pick"
                      aria-pressed={picked}
                      disabled={!room.playable}
                      onClick={() => onChosen(wallToggleRoom(state, chosen, room.id))}
                    >
                      <span className="wall-music-mark" aria-hidden="true">{picked ? '✓' : room.playable ? '' : '⊘'}</span>
                      <span className="wall-music-room-words">
                        <b>{label}</b>
                        <em>{words}</em>
                      </span>
                      <span className="wall-music-room-chosen">{picked ? t('wallUi.musicSheet.chosen') : room.playable ? t('wallUi.musicSheet.choose') : t('wallUi.musicSheet.unavailable')}</span>
                    </button>
                    {room.playable ? (
                      <span className="wall-music-volume">
                        <button type="button" className="wall-music-vol" aria-label={t('wallUi.musicSheet.quieter', { name: label })} data-music="quieter" disabled={live.busy || room.volume <= 0}
                          onClick={() => live.run(() => api.panelMusicControl(room.id, 'volume', wallVolumeStep(room.volume, -1)))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10.75h14v2.5H5z" /></svg></button>
                        <span className="wall-music-level">{wallVolumeWords(room.volume)}</span>
                        <button type="button" className="wall-music-vol" aria-label={t('wallUi.musicSheet.louder', { name: label })} data-music="louder" disabled={live.busy || room.volume >= 1}
                          onClick={() => live.run(() => api.panelMusicControl(room.id, 'volume', wallVolumeStep(room.volume, 1)))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.75 5h2.5v5.75H19v2.5h-5.75V19h-2.5v-5.75H5v-2.5h5.75z" /></svg></button>
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {nowPlaying && join.length ? (
              <button type="button" className="wall-music-button wall-music-join" data-music="join" disabled={live.busy}
                onClick={() => live.run((confirmation) => api.panelMusicGroup(nowPlaying.room, join, confirmation))}>
                {t('wallUi.musicSheet.playHere', { title: nowPlaying.title })}
              </button>
            ) : null}
          </div>
          <div className="wall-music-col" aria-label={t('wallUi.musicSheet.hearted')}>
            <h3 className="wall-music-col-head">{t('wallUi.musicSheet.hearted')} <em>{pages > 1 ? t('wallUi.musicSheet.pageOf', { n: shownPage + 1, total: pages }) : ''}</em></h3>
            {lists.length ? (
              <ul className="wall-music-lists">
                {lists.map((list) => (
                  <li key={list.id}>
                    <button type="button" className="wall-music-list" data-music="sheet-list" disabled={live.busy} onClick={() => onPlay(list)}>
                      <b>{list.title}</b>
                      <em>{list.type === 'album' ? t('wallUi.musicSheet.album') : t('wallUi.musicSheet.playlist')}{list.subtitle ? ` · ${list.subtitle}` : ''}</em>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="wall-music-empty">{t('wallUi.musicSheet.noneHearted')}</p>}
            {pages > 1 ? (
              <div className="wall-music-pager">
                <button type="button" className="wall-music-button" data-music="page-back" disabled={shownPage === 0} onClick={() => setPage(shownPage - 1)}>{t('wallUi.music.back')}</button>
                <button type="button" className="wall-music-button" data-music="page-next" disabled={shownPage === pages - 1} onClick={() => setPage(shownPage + 1)}>{t('wallUi.music.next')}</button>
              </div>
            ) : null}
          </div>
        </div>
        {live.problem ? <p className="wall-music-line" role="alert">{live.problem}</p> : null}
      </div>
    </div>
  );
}

/** The question before the wall replaces a family member's music (ISC-215): her name, then Replace or Keep it. */
export function MusicAsk({ question }: { question: WallMusicQuestion }) {
  useWallHold(true, 'music question');
  useEffect(() => {
    const id = setTimeout(question.keep, WALL_IDLE_MS);
    return () => clearTimeout(id);
  }, [question]);
  return (
    <div className="wall-music-sheet wall-music-ask" data-music="ask" role="alertdialog" aria-modal="true" aria-label={t('wallUi.musicSheet.askAria')}>
      <button type="button" className="wall-music-backdrop" data-no-press="" aria-label={t('wallUi.musicSheet.keepAria')} onClick={question.keep} />
      <div className="wall-music-ask-card">
        <p>{question.words}</p>
        <div className="wall-music-ask-buttons">
          <button type="button" className="wall-music-button" data-music="keep" onClick={question.keep}>{t('wallUi.musicSheet.keepIt')}</button>
          <button type="button" className="wall-music-button wall-music-button-go" data-music="replace" onClick={question.replace}>{t('wallUi.musicSheet.replace')}</button>
        </div>
      </div>
    </div>
  );
}
