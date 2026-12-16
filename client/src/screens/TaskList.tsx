import type { TaskItem, TasksToday } from '../api.ts';
import { taskPartLabel, taskPays, taskWeekday, taskKey, taskSections } from '../tasks-client.ts';
import { t } from '../../../shared/i18n/index.ts';
import { tapPoint, type TapPoint } from '../tick.ts';
import { KitPicture } from '../wall/kit/KitPicture.tsx';
import { TaskPictureMark } from './TaskMarks.tsx';
import '../wall/koin/koin-wall.css';

/** saving: whether that one control's save is out (the guard's `saving`); only it carries `data-saving`, and every
 *  other control stays as it is while it saves (ISC-59). onMark gets where the tap landed (ISC-63). */
export type TaskListActions = {
  saving?:(item:TaskItem,step?:string)=>boolean; onMark:(item:TaskItem,step?:string,at?:TapPoint)=>void;
  onHear:(item:TaskItem)=>void;
};
/** The in-flight cue's attribute for one control (tick.css dims it); absent when that control is not saving. */
function savingMark(actions:TaskListActions,item:TaskItem,step?:string):''|undefined {
  return actions.saving?.(item,step)?'':undefined;
}
/** `drawn`: on the kitchen wall, whose typeface has no flame, the streak is the word "streak" in a drawn chip, as the board says it. */
export function TaskStreak({item,drawn=false}:{item:TaskItem;drawn?:boolean}) {
  return item.habit&&item.streak!==null&&item.streak>0 ? <span className="tasks-streak" aria-label={`${item.streak} day streak`}>{drawn?<span className="tasks-flame" aria-hidden="true">streak</span>:'🔥'} <b>{item.streak}</b><span>{item.streak===1?'day':'days'}</span></span> : null;
}
export function TaskPicture({item,enabled,onHear}:{item:TaskItem;enabled:boolean;onHear:TaskListActions['onHear']}) {
  return enabled ? <button className="btn btn-quiet tasks-picture" aria-label={`Hear ${item.name} in Daddy’s voice`} onClick={()=>onHear(item)}><TaskPictureMark picture={item.picture} name={item.name} size={64} fill/></button>
    : <span className="tasks-picture" aria-hidden="true"><TaskPictureMark picture={item.picture} name={item.name} size={64} fill/></span>;
}
function TaskSteps({item,actions}:{item:TaskItem;actions:TaskListActions}) {
  if(!item.steps.length)return null;
  return <details className="tasks-steps"><summary>Steps</summary>{item.steps.map(step=><button key={step.id} className={`btn btn-quiet tasks-step${step.done?' is-done':''}`} aria-pressed={step.done} data-saving={savingMark(actions,item,step.id)} onClick={event=>actions.onMark(item,step.id,tapPoint(event))}>
    <span className="tasks-box" data-tick={step.done?'':undefined} aria-hidden="true"/><span>{step.name}</span><span className="tasks-sr">{step.done?'Done':'To do'}</span>
  </button>)}</details>;
}
/** The box of a habit another module keeps (the Remembrall task): it ticks itself, so its box opens that module
 *  (`links`) or, on the kitchen wall, only shows the state (Remembrall ISA, ISC-77 and ISC-94). Its state is in words too. */
function KeptBox({item,links}:{item:TaskItem&{href:string};links:boolean}) {
  const label=`${item.name} · ${item.done?'done':'not done yet'} · ticks itself`;
  const box=<span className="tasks-box" data-tick={item.done?'':undefined} aria-hidden="true"/>;
  return links?<a className="btn btn-quiet tasks-check" href={item.href} aria-label={`Open ${label}`}>{box}</a>:<span className="tasks-check" role="img" aria-label={label}>{box}</span>;
}
/** Named apart from kept.ts's `kept()`: the reader sweep (ISC-26, rule S4) treats every `kept(…)` call as a seed. */
const ticksItself=(item:TaskItem):item is TaskItem&{href:string}=>typeof item.href==='string';
export function TaskRow({item,readAloud,actions,links=true}:{item:TaskItem;readAloud:boolean;actions:TaskListActions;links?:boolean}) {
  return <div className={`tasks-entry${item.done?' is-done':''}`}>
    <div className="tasks-row">
      {ticksItself(item)?<KeptBox item={item} links={links}/>:<button className="btn btn-quiet tasks-check" aria-label={`${item.done?'Untick':'Tick'} ${item.name} · ${taskPartLabel(item.part)}`} aria-pressed={item.done} data-saving={savingMark(actions,item)} onClick={event=>actions.onMark(item,undefined,tapPoint(event))}><span className="tasks-box" data-tick={item.done?'':undefined} aria-hidden="true"/></button>}
      <TaskPicture item={item} enabled={readAloud&&!ticksItself(item)} onHear={actions.onHear}/>
      <div className="tasks-text"><span className="tasks-name">{item.name}</span><span className="tasks-meta">{item.done?`${t('common.done')} · `:''}{taskPartLabel(item.part)}{item.your_turn?` · ${t('portal.tasks.yourTurn')}`:''}{links&&taskPays(item)!==null?` · ${item.done?'earned':'pays'} ${taskPays(item)} Koin`:''}</span></div>
      <TaskStreak item={item} drawn={!links}/>
      {/* At the wall (no links) what it pays stands beside the box, large, as the approved mockup draws it (beats-6). */}
      {!links&&taskPays(item)!==null?<span className="tasks-pays" aria-label={`${item.done?'earned':'pays'} ${taskPays(item)} Burrow Koin`}><small>{item.done?'earned':'pays'}</small><span className="tasks-pays-mark" data-picture="koin" aria-hidden="true"><KitPicture place="root" name="koin" on="card" size={40}/></span><b>{taskPays(item)}</b></span>:null}
    </div>
    {item.state==='sent_back'?<p className="tasks-note">{links?'↩ ':''}Have another look{item.note?`: ${item.note}`:'.'}</p>:null}
    <TaskSteps item={item} actions={actions}/>
  </div>;
}
export function TasksListView({today,actions,title,phoneTitle,deskHead=false}:{today:TasksToday;actions:TaskListActions;title?:string;phoneTitle?:string;deskHead?:boolean}) {
  const listTitle = title ?? t('portal.tasks.yoursToday');
  const {next,todo,done}=taskSections(today);
  // deskHead: the page's shared masthead carries this title at desk width, and the
  // phone title is the page's h1. Embedded (Today's right column) the list is a
  // section under the page's own h1, so its title is an h2: same .page-title look
  // at every width (the class sets margin, font, tracking and case), one h1 per page.
  const Title = deskHead ? 'h1' : 'h2';
  // phoneTitle: the phone shows a different word for this list than the desk (Today's block says "Tasks" under the
  // page's own "Yours today" section; the desk keeps "Yours today" over its right column, phone pass 2026-11-01).
  // Each width sees one word, through the shell's own desk-only/touch-only classes; the section is named by its heading.
  const twoWords = phoneTitle !== undefined && phoneTitle !== listTitle;
  const left = today.items.filter(item => !item.done).length;
  return <section className="tasks-list" aria-label={twoWords ? undefined : listTitle} aria-labelledby={twoWords ? 'tasks-list-title' : undefined}>
    <header className="tasks-bar"><Title id={twoWords ? 'tasks-list-title' : undefined} className={deskHead?'page-title touch-only':'page-title'}>{twoWords ? <><span className="desk-only">{listTitle}</span><span className="touch-only">{phoneTitle}</span></> : listTitle}</Title><span className="tasks-sub">{t('portal.tasks.nLeftToday', { weekday: taskWeekday(today.day), n: left })}</span></header>
    {next?<section className="card tasks-next" aria-label={t('portal.tasks.upNext')}>
      <p className="label">{next.part === today.current_part ? t('portal.tasks.upNextPartNow', { part: taskPartLabel(next.part) }) : t('portal.tasks.upNextPart', { part: taskPartLabel(next.part) })}</p>
      <TaskPicture item={next} enabled={today.read_aloud&&!ticksItself(next)} onHear={actions.onHear}/>
      <h2 className="page-title">{next.name}</h2><TaskStreak item={next}/>
      {next.your_turn?<span className="chip">{t('portal.tasks.yourTurn')}</span>:null}
      {next.state==='sent_back'?<p className="tasks-note">↩ Have another look{next.note?`: ${next.note}`:'.'}</p>:null}
      <TaskSteps item={next} actions={actions}/>
      {ticksItself(next)?<a className="btn tasks-main" href={next.href}>{next.href === '/remembrall' ? t('portal.plan.openRemembrall') : `${t('portal.tasks.openLabel')} ${next.name}`}</a>:<button className="btn tasks-main" data-saving={savingMark(actions,next)} onClick={event=>actions.onMark(next,undefined,tapPoint(event))}>{t('portal.tasks.doneCheck')}</button>}
    </section>:<section className="card tasks-next tasks-all-done"><h2 className="page-title">{t('portal.tasks.allDoneToday')}</h2><span aria-hidden="true">✓</span></section>}
    <section className="card"><h2 className="label">{t('portal.tasks.stillToDo')}</h2>{todo.length?todo.map(item=><TaskRow key={taskKey(item)} item={item} readAloud={today.read_aloud} actions={actions}/>):<p className="tasks-meta">{t('portal.tasks.nothingElse')}</p>}</section>
    <details className="card tasks-done"><summary className="label">{t('portal.tasks.doneToday')}</summary>{done.length?done.map(item=><TaskRow key={taskKey(item)} item={item} readAloud={today.read_aloud} actions={actions}/>):<p className="tasks-meta">{t('portal.tasks.finishedHere')}</p>}</details>
  </section>;
}
